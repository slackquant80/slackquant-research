# SlackQuant Research — Platform Application

## Status

**Public application source — current**

Next.js App Router + React + TypeScript static export.

## Canonical public routes

The research and system registries and the generated sitemap are the route authorities. The current investment-system routes are:

| Research | System | Dashboard |
| --- | --- | --- |
| `/research/adaa/` | `/systems/adaa/` | `/systems/adaa/dashboard/` |
| — | `/systems/pds/` | `/systems/pds/dashboard/` |
| `/research/tfaa/` | `/systems/tfaa/` | `/systems/tfaa/dashboard/` |
| `/research/mvar/` | `/systems/mvar/` | `/systems/mvar/dashboard/` |
| `/research/equity-alpha/` | `/systems/equity-alpha/` | `/dashboards/equity-alpha/` |
| Technical white paper linked from system | `/systems/scenario-stress-lab/` | Standalone Streamlit service linked from system |

The platform also includes `/research/`, `/systems/`, `/methods/`, `/quantum/` and `/about/`. Older route aliases remain for durable links; legacy storage identifiers are not public strategy names.

## PDS publication boundary

PDS publication has two current reader-facing outputs. The validated PDS dashboard is transformed into a public-safe dashboard artifact, and `scripts/bind-pds-canonical-summary.py` extracts the current reader-safe operating summary used by the PDS System page and Systems index. SlackQuant publishes validated outputs from the source-owned PDS system; it does not recalculate the strategy inside the platform repository.

`src/data/pdsPublicSnapshot.ts` is retained only as a legacy compatibility binding for older delayed-output consumers. Reader-facing code under `src/app` and `src/components` must not import or depend on that module; source and built-output audits enforce this boundary.

After a governed PDS sync has updated this repository, use the canonical release gate below. Do not replace the release gate with a hand-picked subset of validators.

## MVAR and TFAA public dashboards

MVAR uses the first-party static reader at `/systems/mvar/dashboard/`, backed by the approved source-owned snapshot `public/data/systems/f2r/public_state.json` and its completed-performance evidence. TFAA uses `/systems/tfaa/dashboard/`, backed by the approved derived-only artifact `public/assets/systems/rama/index.html`. The legacy storage identifiers are preserved for compatibility. Neither viewer reruns the investment models or fetches market prices.

Source-owned calculation, qualification and artifact admission precede the existing `scripts/one-click-four-system-release.py` coordinator and canonical Pages validation. Use the existing scoped review/import paths; do not bypass approval, rights, clock or accounting checks or overwrite shared presentation source from a strategy runtime. A routine refresh can reuse qualified unchanged artifacts. The ADAA/PDS architecture is determined by admitted portfolio lineage, not a page label. Scenario Stress Lab retains its separate hosted deployment.

## Important boundaries

- GitHub remains the public code destination.
- Public system pages document operational products, but private/operator runtimes remain separate unless a governed public output is explicitly released.
- No database, CMS, authentication, or public calculation API is included.
- No placeholder public link is rendered as a real artifact.

## Development

```powershell
npm install
npm run typecheck
npm run build
```

The production build creates the static export in `out/`. On Windows, use the repository's native Node dependencies; do not copy a platform-specific `node_modules` directory between operating systems.

## Canonical release validation — single source of truth

There is exactly one release gate for this repository. Local pre-push validation and GitHub Actions both execute the same orchestrator: `scripts/validate-release.mjs`.

On the Windows operator machine, run:

```powershell
.\00_VALIDATE_RELEASE.cmd
```

or equivalently:

```powershell
npm.cmd run validate:release
```

GitHub Actions runs the same gate as:

```bash
npm run validate:release
```

Do **not** reconstruct the release checklist manually from individual validator commands. The canonical gate performs source publication-boundary, PDS, Methods, MVAR documentation, Stress Lab and platform checks; typechecking and static production build; then the built-output, links, Methods and system-surface audits. The Pages workflow additionally runs scoped offline release regressions and actual hosted byte/data and desktop/mobile browser checks after deployment. The source code of the orchestrator defines the exact sequence.

The orchestrator also verifies that the GitHub Pages workflow delegates to `npm run validate:release` rather than maintaining a second, drifting copy of the validation sequence. A failure means **do not push/deploy** until the owning contract is reconciled.

### Validator ownership rule

System-specific mutable publication contracts belong in the corresponding system validator (for example, PDS reader-facing publication semantics in `scripts/validate-pds-publication.py`). Broad platform validators should enforce cross-system structure and safety, not become a second manually maintained release checklist. When a validator is added to the canonical release process, add it to `scripts/validate-release.mjs`; do not add a separate CI-only step.

## Build output

`npm run build` creates a static export in `out/`. That directory is reconstructible deployment output and is not canonical source.

## Automatic push guard

The canonical release gate is not dependent on an operator or assistant remembering to run it manually.

This repository installs a managed Git `pre-push` hook. Every normal `git push` automatically runs the same canonical release validation used by GitHub Actions. The hook requires a clean working tree before and after validation so the checked files exactly match the commit being pushed.

Installation is automatic through the package `prepare` script whenever `npm install` or `npm ci` runs. To install or repair it explicitly:

```powershell
npm.cmd run install:hooks
```

`00_VALIDATE_RELEASE.cmd` remains available as a manual preflight tool, but it is no longer the only local safeguard.

The local hook may be bypassed deliberately with Git's `--no-verify`; that is not an approved SlackQuant release path. Even if the local hook is bypassed or unavailable, GitHub Pages deployment remains fail-closed behind the same `npm run validate:release` CI gate.


## System publication boundary

Routine system/dashboard releases follow the repository ownership contract in `docs/SYSTEM_PUBLICATION_BOUNDARIES.md`. Shared platform source is edited in this repository; strategy projects publish only governed, bounded artifacts.
