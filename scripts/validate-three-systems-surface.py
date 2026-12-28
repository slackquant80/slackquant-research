#!/usr/bin/env python3
from __future__ import annotations

import argparse
import json
import re
import socket
import sys
import time
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
from dataclasses import dataclass, asdict
from html.parser import HTMLParser
from pathlib import Path
from typing import Iterable

ROOT = Path(__file__).resolve().parents[1]
CANONICAL = "https://research.slackquant.com"
SYSTEM_METHODS = {
    "adaa": ["QM007", "QM009", "QM010", "QM011", "QM014", "QM029"],
    "rama": ["QM007", "QM008", "QM009", "QM010", "QM027"],
    "f2r": ["QM001", "QM002", "QM003", "QM007", "QM009", "QM013", "QM019", "QM020", "QM027", "QM024", "QM025"],
    "pds": ["QM007", "QM008", "QM009", "QM011", "QM013", "QM014", "QM028", "QM029"],
    "scenario-stress-lab": ["QM001", "QM003", "QM006", "QM015", "QM016", "QM017", "QM018"],
}
# Registry keys remain stable; public backlinks must use the current canonical routes.
PUBLIC_SYSTEM_SLUGS = {"rama": "tfaa", "f2r": "mvar"}
SYSTEM_ROUTES = {k: f"{CANONICAL}/systems/{PUBLIC_SYSTEM_SLUGS.get(k, k)}/" for k in SYSTEM_METHODS}
SYSTEM_PAGE_FILES = {k: ROOT / f"src/app/systems/{k}/page.tsx" for k in SYSTEM_METHODS}

@dataclass
class Check:
    name: str
    status: str
    detail: str

class HeadParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.canonical: list[str] = []
        self.title = ""
        self.description = ""
        self._in_title = False
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "link" and a.get("rel") == "canonical" and a.get("href"):
            self.canonical.append(a["href"])
        elif tag == "meta" and a.get("name") == "description":
            self.description = a.get("content", "")
        elif tag == "title":
            self._in_title = True
    def handle_endtag(self, tag):
        if tag == "title": self._in_title = False
    def handle_data(self, data):
        if self._in_title: self.title += data


def text(path: Path) -> str:
    if not path.is_file():
        raise FileNotFoundError(path)
    return path.read_text(encoding="utf-8-sig", errors="replace")


def add(checks: list[Check], name: str, ok: bool, detail: str, fail_detail: str | None = None):
    checks.append(Check(name, "PASS" if ok else "FAIL", detail if ok else (fail_detail or detail)))


def parse_methods(ts: str):
    by_id: dict[str, str] = {}
    for m in re.finditer(r'id:\s*"(QM\d{3})"[\s\S]{0,650}?href:\s*"([^"]+)"', ts):
        by_id[m.group(1)] = m.group(2)
    return by_id


def expected_out_file(route: str) -> Path:
    if route == "/": return ROOT / "out/index.html"
    if route.endswith(".html"):
        return ROOT / "out" / route.lstrip("/")
    return ROOT / "out" / route.lstrip("/") / "index.html"


def audit_static(require_build: bool) -> list[Check]:
    c: list[Check] = []
    systems = text(ROOT / "src/data/systems.ts")
    card = text(ROOT / "src/components/SystemCard.tsx")
    policy = text(ROOT / "src/components/ExternalLinkPolicy.tsx")
    methods = text(ROOT / "src/data/methods.ts")
    methods_used = text(ROOT / "src/components/MethodsUsed.tsx")
    sitemap_src = text(ROOT / "src/app/sitemap.ts")
    robots_src = text(ROOT / "src/app/robots.ts")
    layout = text(ROOT / "src/app/layout.tsx")

    identities = {
        "PDS registry identity": ['slug: "pds"', 'systemGroup: "portfolio-decision"', 'prominence: "flagship"', 'status: "Public live"'],
        "ADAA registry identity": ['slug: "adaa"', 'title: "ADAA"', 'systemGroup: "portfolio-architecture"', 'status: "Public live"'],
        "F2R formal identity": ['slug: "f2r"', 'title: "Multi-View Asset Rotation (MVAR)"', 'subtitle: "A Forecast-Based Multi-Asset Investment Strategy"', 'systemGroup: "portfolio-strategy"'],
    }
    def registry_blocks(source: str) -> dict[str, str]:
        return {slug: block for slug, block in re.findall(r'(?ms)^  \{\n    slug: "([^"]+)",\n(.*?)^  \},?$', source)}

    def registry_field(block: str, key: str) -> str:
        match = re.search(r'(?m)^\s*' + re.escape(key) + r':\s*"([^"]+)"', block)
        return match.group(1) if match else ""

    sys_blocks = registry_blocks(systems)
    research_blocks = registry_blocks(text(ROOT / "src/data/research.ts"))
    for name, toks in identities.items():
        slug = re.search(r'slug: "([^"]+)"', toks[0]).group(1)
        block = sys_blocks.get(slug, "")
        add(c, name, bool(block) and all(t in block for t in toks[1:]), "; ".join(toks))
    link_errors = []
    for source, registry in ((systems, sys_blocks), (text(ROOT / "src/data/research.ts"), research_blocks)):
        if len(registry) != len(re.findall(r'(?m)^    slug: "[^"]+",$', source)):
            link_errors.append("registry record parse/count mismatch")
    dashboard_paths = set()
    for slug, block in sys_blocks.items():
        related = registry_field(block, "relatedResearch")
        dashboard = registry_field(block, "publicDashboard")
        if related:
            match = re.fullmatch(r"/research/([^/]+)/", related)
            target_slug = {"tfaa": "rama"}.get(match.group(1), match.group(1)) if match else ""
            target = research_blocks.get(target_slug, "")
            afi_pending = (slug == "afi" and target_slug == "afi" and target and
                           registry_field(target, "status") == "Submitted · under review" and
                           not any(registry_field(x, key) for x in (block,target) for key in ("ssrnId","ssrn")))
            if not afi_pending and (not target or not registry_field(block, "ssrnId") or registry_field(block, "ssrnId") != registry_field(target, "ssrnId") or registry_field(block, "ssrn") != registry_field(target, "ssrn")):
                link_errors.append(f"{slug}:primary research identity")
            if target and registry_field(target, "operationalDashboard") and registry_field(target, "operationalDashboard") != dashboard:
                link_errors.append(f"{slug}:research dashboard path mismatch")
        if dashboard:
            if not re.fullmatch(r"/(?!/)[^?#]+/", dashboard) or not ((ROOT / "src/app" / dashboard.strip("/") / "page.tsx").is_file() or (ROOT / "public" / dashboard.strip("/") / "index.html").is_file()):
                link_errors.append(f"{slug}:dashboard route missing or invalid")
            dashboard_paths.add(dashboard)
    for registry in (sys_blocks, research_blocks):
        for slug, block in registry.items():
            paper_id = registry_field(block, "ssrnId")
            paper_url = registry_field(block, "ssrn")
            if paper_id and not re.search(r"[?&]abstract_id=" + re.escape(paper_id) + r"(?:&|$)", paper_url):
                link_errors.append(f"{slug}:SSRN URL/id mismatch")
    add(c, "Registry paper and dashboard identities", bool(sys_blocks and research_blocks) and not link_errors, f"{len(sys_blocks)} systems / {len(research_blocks)} research records / {len(dashboard_paths)} first-party dashboards", "; ".join(link_errors))
    add(c, "Unified operating-state labels", systems.count('status: "Public live"') >= 5 and systems.count('dateLabel: "Monthly decision cycle"') >= 2 and 'dateLabel: "Operational dashboard"' in systems and 'dateLabel: "Validated baseline v1 · On-demand analysis"' in systems and "Updated August 2026" not in systems and "Updated August 30, 2026" not in systems, "system cards separate common public status from system-specific operating state")
    add(c, "ADAA repository semantics", "replicationRepository:" in systems and not re.search(r'slug:\s*"adaa"[\s\S]{0,1500}?deploymentRepository:', systems), "ADAA replication repo separated from deployment semantics")

    for slug, p in SYSTEM_PAGE_FILES.items(): add(c, f"{slug.upper()} system route source", p.is_file(), str(p.relative_to(ROOT)))
    add(c, "PDS dashboard route source", (ROOT / "src/app/systems/pds/dashboard/page.tsx").is_file(), "src/app/systems/pds/dashboard/page.tsx")
    add(c, "ADAA first-party dashboard route source", (ROOT / "src/app/systems/adaa/dashboard/page.tsx").is_file(), "src/app/systems/adaa/dashboard/page.tsx")
    add(c, "ADAA canonical operating registry", 'publicDashboard: "/systems/adaa/dashboard/"' in systems and 'liveDashboard: "https://slackquant.shinyapps.io/adaa_strategy_main/"' not in systems, "registry routes current ADAA operating dashboard to SlackQuant Pages")
    adaa_system_page = text(SYSTEM_PAGE_FILES["adaa"])
    add(c, "ADAA dashboard CTA consistency",
        adaa_system_page.count("href={dashboardHref}") == 3
        and adaa_system_page.count('data-sq-dashboard-app={dashboardIsFirstPartyApp ? "true" : undefined}') == 3
        and "const dashboardHref = item.links.publicDashboard ?? item.links.liveDashboard" in adaa_system_page,
        "all 3 ADAA System page dashboard links share registry-owned first-party path and secure new-tab marker")

    add(c, "Three-system card CTA wording", "Open Dashboard ↗" in card and "Open Live Dashboard" not in card and "Public Dashboard →" not in card, "SystemCard uses Open Dashboard ↗")
    for slug in ("pds", "adaa", "f2r", "scenario-stress-lab"):
        s = text(SYSTEM_PAGE_FILES[slug])
        add(c, f"{slug.upper()} page CTA wording", "Open Dashboard ↗" in s, "Open Dashboard ↗")
    pds = text(SYSTEM_PAGE_FILES["pds"])
    add(c, "PDS approved same-origin new-tab marker", 'href="/systems/pds/dashboard/"' in pds and 'target="_blank"' in pds and 'rel="noopener noreferrer"' in pds and 'data-sq-dashboard-app="true"' in pds, "PDS dashboard opens securely in new tab")
    add(c, "ExternalLinkPolicy approved first-party exceptions", all(x in policy for x in ["FIRST_PARTY_NEW_TAB_APP_PATHS", "getFirstPartyDashboardPaths()", "isFirstPartyPdf", ".pdf", "anchor.dataset.sqDashboardApp", "noopener", "noreferrer", "normalizeFirstPartyAnchor"]) and {"/systems/pds/dashboard/", "/systems/adaa/dashboard/", "/systems/mvar/dashboard/", "/dashboards/equity-alpha/"}.issubset(dashboard_paths), "PDF documents plus explicitly marked, registry-owned dashboard paths are eligible")

    unauthorized = []
    for p in (ROOT / "src").rglob("*.tsx"):
        s = text(p)
        for m in re.finditer(r'<(?:a|Link)\b[^>]{0,900}>', s, re.S):
            tag = m.group(0)
            if 'target="_blank"' not in tag: continue
            href_m = re.search(r'href="(/[^"]+)"', tag)
            if not href_m: continue
            href = href_m.group(1)
            if href in dashboard_paths and 'data-sq-dashboard-app="true"' in tag: continue
            if href.lower().endswith(".pdf"): continue
            unauthorized.append(f"{p.relative_to(ROOT)} -> {href}")
    add(c, "No unauthorized same-origin new-tab", not unauthorized, "none", "; ".join(unauthorized[:8]))

    expected_map_literals = {
        "adaa-system": '["QM007", "QM009", "QM010", "QM011", "QM014", "QM029"]',
        "f2r-system": '["QM001", "QM002", "QM003", "QM007", "QM009", "QM013", "QM019", "QM020", "QM027", "QM024", "QM025"]',
        "pds-system": '["QM007", "QM008", "QM009", "QM011", "QM013", "QM014", "QM028", "QM029"]',
    }
    for key, arr in expected_map_literals.items(): add(c, f"Method mapping {key}", f'"{key}": {arr}' in methods, arr)
    add(c, "Explicit system method context", "systemMethodContext" in methods and "getMethodContextForArtifact" in methods and 'replace("this research"' not in methods_used, "artifact-specific context function used")
    sys_context_block = methods.split("export const quantitativeMethods",1)[0]
    add(c, "No paper-only wording in system contexts", not re.search(r"(?i)\bpaper\b|this research|used in the paper", sys_context_block), "systemMethodContext is system-native")

    hrefs = parse_methods(methods)
    expected_method_ids = {*(f"QM{i:03d}" for i in range(1,21)), "QM024", "QM025", "QM026", "QM027", "QM028", "QM029"}
    add(c, "Method registry completeness", len(hrefs) == 26 and set(hrefs) == expected_method_ids, f"{len(hrefs)} method hrefs")
    missing_dest = []
    reverse_missing = []
    canonical_missing = []
    meta_missing = []
    for mid, href in hrefs.items():
        dest = ROOT / "public" / href.lstrip("/")
        if not dest.is_file():
            missing_dest.append(f"{mid}:{href}")
            continue
        hp = HeadParser(); hp.feed(text(dest))
        if not hp.canonical: canonical_missing.append(mid)
        if not hp.title.strip() or not hp.description.strip(): meta_missing.append(mid)
    add(c, "Method physical destinations", not missing_dest, f"{len(hrefs)} article destinations exist", "; ".join(missing_dest))
    add(c, "Rendered Method canonical tags", not canonical_missing, "all Method articles carry canonical", ", ".join(canonical_missing))
    add(c, "Rendered Method title/description", not meta_missing, "all Method articles have title + description", ", ".join(meta_missing))
    for slug, mids in SYSTEM_METHODS.items():
        route = SYSTEM_ROUTES[slug]
        for mid in mids:
            href = hrefs.get(mid)
            if not href: reverse_missing.append(f"{mid}->{slug}:no registry href"); continue
            dest = ROOT / "public" / href.lstrip("/")
            if not dest.is_file() or route not in text(dest): reverse_missing.append(f"{mid}->{slug}")
    add(c, "Method reverse system usage", not reverse_missing, "all mapped Methods backlink to Systems", ", ".join(reverse_missing))

    add(c, "Sitemap dashboard registry binding", "...getFirstPartyDashboardPaths()" in sitemap_src, "first-party dashboard routes derive from system registry")
    add(c, "Sitemap automatic Method discovery", all(x in sitemap_src for x in ["collectMethodArticleRoutes", 'entry.name === "article.html"', "...collectMethodArticleRoutes()"]), "future rendered QM articles auto-discovered")
    add(c, "Canonical sitemap fallback", 'https://research.slackquant.com' in sitemap_src and 'http://localhost:3000' not in sitemap_src, "production canonical fallback")
    add(c, "Robots sitemap contract", 'https://research.slackquant.com' in robots_src and 'sitemap: `${siteUrl}/sitemap.xml`' in robots_src, "robots always points to root sitemap")
    add(c, "Metadata base canonical fallback", 'https://research.slackquant.com' in layout and "metadataBase" in layout, "layout metadataBase uses production fallback")

    page_sources = list((ROOT / "src/app").rglob("page.tsx"))
    missing_source_canon = []
    for p in page_sources:
        s = text(p)
        if "export const metadata" in s and "alternates" not in s:
            missing_source_canon.append(str(p.relative_to(ROOT)))
    add(c, "Next page canonical metadata", not missing_source_canon, "metadata-bearing pages define alternates.canonical", "; ".join(missing_source_canon))

    globals_css = text(ROOT / "src/app/globals.css")
    responsive_grid = re.search(r"\.detail-layout\s*>\s*\*\s*\{[^}]*min-width\s*:\s*0", globals_css, re.S)
    add(c, "Research detail mobile min-width containment", responsive_grid is not None, "detail-layout children may shrink below intrinsic content width")

    method_css_files = list((ROOT / "public/methods/site_libs/bootstrap").glob("bootstrap-*.min.css"))
    method_css = "\n".join(text(x) for x in method_css_files)
    table_mobile = "table.table{display:block;width:100%;max-width:100%;overflow-x:auto" in method_css
    math_mobile = ".math.display{display:block;max-width:100%;overflow-x:auto" in method_css
    add(c, "Rendered Methods mobile overflow containment", bool(method_css_files) and table_mobile and math_mobile, "wide tables and display math use local horizontal scroll on small viewports")

    adaa = text(SYSTEM_PAGE_FILES["adaa"])
    adaa_required = [
        "Before release, ADAA refreshes its",
        "market and FX inputs",
        "market inputs",
        "The public dashboard then displays that prepared state",
        "it does not rerun the strategy or fetch source",
        "data during a public session",
        "Official Decision",
        "Current MTD",
        "Intramonth Preview",
    ]
    add(c, "ADAA public runtime parity", all(x in adaa for x in adaa_required), "pre-release refresh/check → prepared public state")
    add(c, "ADAA live empirical evidence", all(x in adaa for x in ["Live operational evidence", "Live Completed Performance", "getLiveSystemEvidence", "LivePerformanceChart", "LiveMonthlyReturnsChart", "ADAA Core + Dynamic FX", "Core + Dynamic FX CAGR", "60/40 SPY/IEF", "ADAA Foundation Research page", "Completed Performance · Current Portfolio"]), "Current USD Core evidence is separate from PDS currency management and historical Foundation Research; legacy rendering remains conditional")
    adaa_forbidden = [
        "19-source-series market snapshot", "public Thin-Shiny", "Decision authority:",
        "canonical snapshot validation", "no execution authority"
    ]
    add(c, "No internal ADAA reader wording", not any(x.lower() in adaa.lower() for x in adaa_forbidden), "none")

    f2r = text(SYSTEM_PAGE_FILES["f2r"])
    add(c, "F2R identity on page", "Multi-View Asset Rotation (MVAR)" in systems and "item.title" in f2r and "Multi-View Asset Rotation (MVAR)" in f2r, "registry-driven formal identity")
    add(c, "F2R live empirical evidence", all(x in f2r for x in ["Live operational evidence", "getLiveSystemEvidence", "LivePerformanceChart", "Recent 12 completed months", "Historical research evidence", "f2rPublishedEvidence"]), "live current-model completed evidence is primary while frozen model-adoption research evidence remains preserved")
    evidence = text(ROOT / "src/data/systemEvidence.ts")
    add(c, "F2R research/live clock separation", all(x in evidence for x in ["112 historical signal dates", "Research performance path", "not the current MVAR performance record", "See the MVAR dashboard for current targets and historical model returns."]), "frozen research dates cannot read as the current live performance cutoff")
    add(c, "PDS chart/evidence clock separation", all(x in pds for x in ["Latest 12 completed holding months · {rows[0].holdingMonth} → {rows[rows.length - 1].holdingMonth}", "Adaptive history note:", "Subsequent observations use the same Adaptive risk-control model without retraining.", "Current MTD is excluded throughout"]), "chart support is canonical-data-derived and distinct from the Adaptive evidence cutoff")
    equity = text(ROOT / "src/app/systems/equity-alpha/page.tsx")
    equity_helper = text(ROOT / "src/lib/equityAlphaEvidence.ts")
    add(c, "Equity Alpha canonical evidence binding", all(x in equity for x in ["Live operational evidence", "Live Completed Performance", "LiveMonthlyReturnsChart", "getEquityAlphaEvidence", "Annualized active return vs. ACWI", "Tracking error vs. ACWI", "Information ratio vs. ACWI", "Relative drawdown", "Performance boundary:", "Open Dashboard ↗"]) and all(x in equity_helper for x in ["dashboard_data.js", "globalFinalDaily", "informationRatio", "relativeDrawdown"]), "System page derives completed evidence from public dashboard authority")
    pds_summary = ROOT / "src/data/pdsCanonicalSummary.ts"
    pds_public_dashboard = ROOT / "public/assets/systems/pds/Portfolio_Decision_System_Public.html"
    if pds_summary.is_file() and pds_public_dashboard.is_file():
        st = text(pds_summary); dh = text(pds_public_dashboard)
        ok = all(tok in st for tok in ["PDS_CANONICAL_PLATFORM_SUMMARY_V1", '"officialSignal":', '"adaptiveState":', '"recentMonthlyReturns": [', '"cumulativePath": [', '"performance": [']) and all(tok in dh for tok in ["window.PDS_PUBLIC_SURFACE=true", "Portfolio Decision System", "<h2>Adaptive</h2>", "<h2>Preview</h2>", "<h2>FX</h2>"])
        add(c, "PDS disclosure boundary", ok, "current operational dashboard public / environment-only infrastructure suppressed")
    else: add(c, "PDS disclosure boundary", False, "canonical PDS summary/dashboard missing")

    public_system_text = "\n".join(text(p) for p in SYSTEM_PAGE_FILES.values())
    leak = re.search(r'(?i)\bMFA\b|macro\s+forecast\s+allocation|_LOCAL_PRIVATE_DATA|[A-Z]:\\', public_system_text)
    add(c, "No private/internal identifier leakage", leak is None, "none", leak.group(0) if leak else "")

    contradictions = []
    for p in (ROOT / "scripts").glob("validate-*"):
        s = text(p)
        if p.name in {"validate-three-systems-surface.py"}: continue
        if "Open Live Dashboard" in s and ("f2r" in p.name.lower() or "systems-positioning" in p.name.lower()): contradictions.append(f"{p.name}:Open Live Dashboard")
        if 'method.researchContext.replace("this research", "this system")' in s: contradictions.append(f"{p.name}:legacy Methods replace requirement")
    add(c, "Existing validator contradiction scan", not contradictions, "none", "; ".join(contradictions))

    out = ROOT / "out"
    if require_build and out.is_dir():
        sitemap_file = out / "sitemap.xml"; robots_file = out / "robots.txt"
        add(c, "Built root sitemap exists", sitemap_file.is_file(), "out/sitemap.xml")
        add(c, "Built robots exists", robots_file.is_file(), "out/robots.txt")
        if sitemap_file.is_file():
            sx = text(sitemap_file)
            exp_urls = [f"{CANONICAL}{href}" for href in hrefs.values()]
            dashboard_missing = [CANONICAL + href for href in sorted(dashboard_paths) if CANONICAL + href not in sx]
            add(c, "Built sitemap dashboard inclusion", not dashboard_missing, "all registry-owned first-party dashboard routes present", ", ".join(dashboard_missing))
            miss = [u for u in exp_urls if u not in sx]
            bad = [x for x in ["localhost", "/private/", "/internal/"] if x in sx.lower()]
            add(c, "Built sitemap Method inclusion", not miss, "all Method articles in root sitemap", ", ".join(miss[:8]))
            add(c, "Built sitemap public-only canonical host", not bad and CANONICAL in sx, "canonical host / no private/internal/localhost", ", ".join(bad))
            try:
                urls=[e.text or "" for e in ET.parse(sitemap_file).iter() if e.tag.endswith("loc")]
                missing_routes=[]
                for u in urls:
                    if not u.startswith(CANONICAL): continue
                    r=u[len(CANONICAL):] or "/"
                    if not expected_out_file(r).is_file(): missing_routes.append(r)
                add(c, "Sitemap URL ↔ built route parity", not missing_routes, f"{len(urls)} sitemap routes resolve in out", ", ".join(missing_routes[:12]))
            except Exception as e: add(c, "Sitemap URL ↔ built route parity", False, str(e))
        if robots_file.is_file(): add(c, "Built robots → sitemap", f"Sitemap: {CANONICAL}/sitemap.xml" in text(robots_file), "root sitemap declared")
        built_routes = ["/research/afi/", "/systems/afi/", "/systems/afi/dashboard/", "/systems/balanced-6040/", "/systems/balanced-6040/dashboard/", "/", "/systems/", "/systems/pds/", "/systems/adaa/", "/systems/adaa/dashboard/", "/systems/f2r/", "/systems/f2r/dashboard/", "/systems/mvar/", "/systems/mvar/dashboard/", "/research/tfaa/", "/research/mvar/", "/systems/tfaa/", "/systems/tfaa/dashboard/", "/systems/scenario-stress-lab/", "/systems/pds/dashboard/"] + list(hrefs.values())
        eq_head=HeadParser(); eq_head.feed(text(expected_out_file("/dashboards/equity-alpha/")))
        add(c, "Equity dashboard canonical identity", eq_head.canonical == [CANONICAL+"/dashboards/equity-alpha/"], "canonical URL matches dashboard registry")
        bad_head=[]
        for r in built_routes:
            f=expected_out_file(r)
            if not f.is_file(): bad_head.append(f"{r}:missing"); continue
            hp=HeadParser(); hp.feed(text(f))
            if not hp.canonical: bad_head.append(f"{r}:canonical")
        add(c, "Built representative canonical audit", not bad_head, "Next + Method routes have canonical", ", ".join(bad_head[:12]))
        adaa_live_html = text(expected_out_file("/systems/adaa/"))
        add(c, "Built ADAA System page dashboard link parity",
            adaa_live_html.count('href="/systems/adaa/dashboard/"') >= 3,
            "all three production CTA routes point at the same first-party ADAA dashboard")
    else:
        status_ok = not require_build
        c.append(Check("Production build artifact audit", "SKIP" if status_ok else "FAIL", "out/ not available; run after npm run build"))
    return c


def live_urls() -> list[tuple[str,str]]:
    systems = text(ROOT / "src/data/systems.ts")
    urls = [
        ("SlackQuant systems", f"{CANONICAL}/systems/"),
        ("PDS system", f"{CANONICAL}/systems/pds/"),
        ("PDS dashboard", f"{CANONICAL}/systems/pds/dashboard/"),
        ("ADAA system", f"{CANONICAL}/systems/adaa/"),
        ("F2R system", f"{CANONICAL}/systems/f2r/"),
        ("Methods root", f"{CANONICAL}/methods/"),
    ]
    for label,key in [("ADAA live", "publicDashboard"),("F2R live", "publicDashboard"),("ADAA SSRN", "ssrn"),("ADAA research dashboard","researchDashboard"),("ADAA replication repository","replicationRepository"),("ADAA DOI","archivalRelease"),("F2R deployment repository","deploymentRepository")]:
        # scope sequentially by slug where duplicate keys exist
        slug = "f2r" if label.startswith("F2R") else "adaa"
        blockm=re.search(rf'slug:\s*"{slug}"([\s\S]*?)(?=\n\s*\{{\n\s*slug:|\n\];)',systems)
        if blockm:
            m=re.search(rf'{key}:\s*"([^"]+)"',blockm.group(1))
            if m:
                url=m.group(1)
                urls.append((label,f"{CANONICAL}{url}" if url.startswith("/") else url))
    return urls


def check_url(url: str, retries: int, timeout: float) -> tuple[str,str,str]:
    headers={"User-Agent":"SlackQuantSurfaceAudit/1.0"}
    last=""
    for i in range(retries+1):
        try:
            req=urllib.request.Request(url,headers=headers,method="HEAD")
            with urllib.request.urlopen(req,timeout=timeout) as r:
                code=getattr(r,"status",200); final=r.geturl()
                return ("PASS" if 200 <= code < 400 else "FAIL", str(code), final)
        except urllib.error.HTTPError as e:
            if e.code in (401,403,405,429):
                try:
                    req=urllib.request.Request(url,headers=headers,method="GET")
                    with urllib.request.urlopen(req,timeout=timeout) as r:
                        code=getattr(r,"status",200); return ("PASS" if 200<=code<400 else "REMOTE_TRANSIENT",str(code),r.geturl())
                except Exception as e2: last=f"{type(e2).__name__}: {e2}"
            elif e.code in (404,410): return ("FAIL",str(e.code),url)
            elif 500 <= e.code < 600: last=f"HTTP {e.code}"
            else: return ("REMOTE_TRANSIENT",str(e.code),url)
        except (urllib.error.URLError, TimeoutError, socket.timeout) as e: last=f"{type(e).__name__}: {e}"
        if i < retries: time.sleep(1.0*(i+1))
    return ("REMOTE_TRANSIENT",last,url)


def main() -> int:
    ap=argparse.ArgumentParser()
    ap.add_argument("--require-build",action="store_true")
    ap.add_argument("--live",action="store_true")
    ap.add_argument("--json-out")
    ap.add_argument("--timeout",type=float,default=12.0)
    ap.add_argument("--retries",type=int,default=1)
    args=ap.parse_args()
    checks=audit_static(args.require_build)
    live=[]
    if args.live:
        for label,url in live_urls():
            status,detail,final=check_url(url,args.retries,args.timeout)
            live.append({"label":label,"url":url,"status":status,"detail":detail,"final_url":final})
    for x in checks: print(f"[{x.status}] {x.name}: {x.detail}")
    if live:
        for x in live: print(f"[{x['status']}] LIVE {x['label']}: {x['detail']} -> {x['final_url']}")
    result={"validator":"three-systems-surface","checks":[asdict(x) for x in checks],"live":live}
    if args.json_out: Path(args.json_out).write_text(json.dumps(result,indent=2,ensure_ascii=False),encoding="utf-8",newline="\n")
    failed=[x for x in checks if x.status=="FAIL"]+[Check("live",x["status"],x["label"]) for x in live if x["status"]=="FAIL"]
    if failed:
        print(f"THREE_SYSTEMS_SURFACE_GATE_FAIL ({len(failed)} hard failures)")
        return 1
    print("THREE_SYSTEMS_SURFACE_GATE_PASS")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
