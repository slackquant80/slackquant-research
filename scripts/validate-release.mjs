#!/usr/bin/env node
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { normalizeStaticExportSegments } from "./normalize-static-export-segments.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const IS_WINDOWS = process.platform === "win32";
const PYTHON = process.env.PYTHON || (IS_WINDOWS ? "python" : "python3");
const POWERSHELL = IS_WINDOWS ? "powershell.exe" : "pwsh";
const CMD = process.env.ComSpec || "cmd.exe";

function fail(message) {
  console.error(`\n[RELEASE GATE FAIL] ${message}`);
  process.exit(1);
}

function requireFile(rel) {
  const path = resolve(ROOT, rel);
  if (!existsSync(path)) fail(`Missing required release-gate file: ${rel}`);
  return path;
}

function requireText(rel, tokens) {
  const text = readFileSync(requireFile(rel), "utf8");
  for (const token of tokens) {
    if (!text.includes(token)) fail(`${rel} is missing release contract token: ${token}`);
  }
  return text;
}

function capture(command, args) {
  const result = spawnSync(command, args, {
    cwd: ROOT,
    encoding: "utf8",
    env: process.env,
    shell: false,
  });
  if (result.error || result.status !== 0) return "";
  return (result.stdout || "").trim();
}

function run(label, command, args) {
  console.log(`\n=== ${label} ===`);
  const result = spawnSync(command, args, {
    cwd: ROOT,
    stdio: "inherit",
    env: process.env,
    shell: false,
  });
  if (result.error) fail(`${label}: ${result.error.message}`);
  if (result.status !== 0) process.exit(result.status ?? 1);
}

function runPython(label, script, extra = []) {
  requireFile(script);
  run(label, PYTHON, [script, ...extra]);
}

function runNpm(label, script) {
  if (IS_WINDOWS) {
    run(label, CMD, ["/d", "/s", "/c", `npm.cmd run ${script}`]);
  } else {
    run(label, "npm", ["run", script]);
  }
}

function runPowerShell(label, script, extra = []) {
  requireFile(script);
  const args = IS_WINDOWS
    ? ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", script, ...extra]
    : ["-NoProfile", "-File", script, ...extra];
  run(label, POWERSHELL, args);
}

function assertManagedPrePushHook() {
  const hookPath = capture("git", ["rev-parse", "--git-path", "hooks/pre-push"]);
  if (!hookPath) fail("Git pre-push hook path is unavailable.");
  const absoluteHook = resolve(ROOT, hookPath);
  if (!existsSync(absoluteHook)) {
    fail("Managed pre-push guard is not installed. Run: npm run install:hooks");
  }
  const hook = readFileSync(absoluteHook, "utf8");
  if (!hook.includes("SLACKQUANT_MANAGED_PRE_PUSH_V1")) {
    fail("pre-push hook is not the SlackQuant managed release guard.");
  }
}

function assertCanonicalReleaseContract() {
  const pkg = JSON.parse(readFileSync(requireFile("package.json"), "utf8"));
  if (pkg?.scripts?.["validate:release"] !== "node scripts/validate-release.mjs") {
    fail("package.json must map validate:release to scripts/validate-release.mjs");
  }
  if (pkg?.scripts?.["install:hooks"] !== "node scripts/install-git-hooks.mjs") {
    fail("package.json must map install:hooks to scripts/install-git-hooks.mjs");
  }
  if (pkg?.scripts?.prepare !== "node scripts/install-git-hooks.mjs") {
    fail("package.json prepare must auto-install the managed Git pre-push guard.");
  }

  const workflow = requireText(".github/workflows/deploy-pages.yml", [
    "run: npm run validate:release",
  ]);
  const forbiddenDirectCiSteps = [
    "scripts/validate-platform-full-audit.py",
    "scripts/validate-methods-ui-integrity.py",
    "scripts/validate-f2r-documentation.py",
    "scripts/validate-pds-publication.py",
    "scripts/validate-three-systems-surface",
    "run: npm run typecheck",
    "run: npm run build",
  ];
  for (const token of forbiddenDirectCiSteps) {
    if (workflow.includes(token)) {
      fail(`CI duplicates canonical release logic instead of delegating to validate:release: ${token}`);
    }
  }

  requireText("00_VALIDATE_RELEASE.cmd", ["npm.cmd run validate:release"]);
  requireFile("scripts/install-git-hooks.mjs");
  requireFile("scripts/pre-push-release-gate.mjs");

  for (const rel of [
    "scripts/normalize-methods-navigation.ps1",
    "scripts/validate-pds-publication.py",
    "scripts/validate-methods-ui-integrity.py",
    "scripts/validate-f2r-documentation.py",
    "scripts/validate-stress-live-evidence.py",
    "scripts/validate-platform-full-audit.py",
    "scripts/validate-three-systems-surface.py",
    "scripts/validate-system-publication-boundaries.py",
  ]) {
    requireFile(rel);
  }

  // This turns the local guard into part of the release contract rather than a remembered convention.
  assertManagedPrePushHook();
}

console.log("SLACKQUANT_CANONICAL_RELEASE_GATE_V2");
assertCanonicalReleaseContract();

run("Blog approved-source contract", process.execPath, ["scripts/validate-blog.mjs"]);
runPowerShell("Normalize rendered Methods shell", "scripts/normalize-methods-navigation.ps1", ["-PlatformRoot", "."]);

runPython("System publication boundary audit", "scripts/validate-system-publication-boundaries.py");
runPython("PDS publication source audit", "scripts/validate-pds-publication.py");
runPython("Methods UI source audit", "scripts/validate-methods-ui-integrity.py");
runPython("F2R documentation source audit", "scripts/validate-f2r-documentation.py");
runPython("Stress Lab live-evidence audit", "scripts/validate-stress-live-evidence.py");
runPython("Platform source audit", "scripts/validate-platform-full-audit.py");

runNpm("Typecheck", "typecheck");
runNpm("Build static site", "build");
// Normalize generated route-local RSC paths before auditing or uploading out/.
// Correctly flattened builds are unchanged; original payloads are never replaced.
try {
  console.log("STATIC_EXPORT_SEGMENT_PATHS", JSON.stringify(normalizeStaticExportSegments(resolve(ROOT, "out"))));
} catch (error) {
  fail("Static export segment path normalization: " + error.message);
}
// The platform owns canonical URL metadata; preserve source-owned dashboard intake bytes.
const equityDashboardOutput=resolve(ROOT,"out/dashboards/equity-alpha/index.html");
const equityHtml=readFileSync(equityDashboardOutput,"utf8");
const equityCanonical='<link rel="canonical" href="https://research.slackquant.com/dashboards/equity-alpha/">';
const canonicalTags=[...equityHtml.matchAll(/<link\b[^>]*rel=["']canonical["'][^>]*>/gi)].map(m=>m[0]);
if(canonicalTags.length===0){if(equityHtml.split("</head>").length!==2)fail("Equity dashboard head contract");writeFileSync(equityDashboardOutput,equityHtml.replace("</head>",equityCanonical+"\n</head>"),"utf8");}
else if(canonicalTags.length!==1||canonicalTags[0]!==equityCanonical)fail("Conflicting Equity dashboard canonical metadata");
console.log("EQUITY_DASHBOARD_CANONICAL_PASS");
run("System cumulative daily chart exact source parity", process.execPath, ["scripts/system-daily-chart-contract.mjs"]);

// External destinations are probed once on an editorial release, not on routine
// data-only refreshes or PR builds. Keep the canonical release entrypoint singular.
const linkAuditMode = process.env.SLACKQUANT_LINK_AUDIT_MODE || "off";
const changedPaths = linkAuditMode === "editorial-change"
  ? capture("git", ["diff", "--name-only", "HEAD^", "HEAD"]).split(/\r?\n/).filter(Boolean)
  : [];
const editorialChange = changedPaths.some(p => /^(src\/(app|components)\/|public\/methods\/|public\/resources\/|src\/data\/(research|methods|systems)\.ts$|src\/data\/blog-posts\.json$|src\/content\/blog\/)/.test(p));
const probeExternal = linkAuditMode === "explicit" || (linkAuditMode === "editorial-change" && (editorialChange || changedPaths.length === 0));
run("Blog built-output contract", process.execPath, ["scripts/validate-blog.mjs", "--require-build"]);
runPython("Platform built-output audit", "scripts/validate-platform-full-audit.py", ["--require-build", ...(probeExternal ? ["--probe-external"] : [])]);
runPython("Methods UI built-output audit", "scripts/validate-methods-ui-integrity.py", ["--require-build"]);
runPython("F2R documentation built-output audit", "scripts/validate-f2r-documentation.py", ["--require-build"]);
runPython("Consolidated systems / methods / indexability gate", "scripts/validate-three-systems-surface.py", ["--require-build"]);

console.log("\nRELEASE_VALIDATION_PASS");
