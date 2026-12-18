#!/usr/bin/env python3
from __future__ import annotations

import csv
import hashlib
import json
import re
import sys
import zipfile
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urljoin, urlsplit, unquote

ROOT = Path(__file__).resolve().parents[1]

def need(rel: str, *tokens: str) -> str:
    p = ROOT / rel
    if not p.is_file():
        raise RuntimeError(f"missing required file: {rel}")
    s = p.read_text(encoding="utf-8-sig", errors="replace")
    for token in tokens:
        if token not in s:
            raise RuntimeError(f"{rel}: missing contract token: {token}")
    return s

def audit_built_links(root: Path, *, probe_external: bool = False) -> None:
    """Exhaustive static first-party destination and fragment audit."""
    class Page(HTMLParser):
        def __init__(self):
            super().__init__(convert_charrefs=True)
            self.ids = set()
            self.anchors = []
            self.current = None

        def handle_starttag(self, tag, attrs):
            a = dict(attrs)
            if a.get("id"):
                self.ids.add(a["id"])
            if tag == "a":
                if a.get("name"):
                    self.ids.add(a["name"])
                if a.get("href") is not None:
                    self.current = [a["href"], a.get("class", "").split(), ""]
                    self.anchors.append(self.current)

        def handle_data(self, data):
            if self.current is not None:
                self.current[2] += data

        def handle_endtag(self, tag):
            if tag == "a":
                self.current = None

    origin = "https://research.slackquant.com"
    pages = {}
    for file in root.rglob("*.html"):
        page = Page()
        page.feed(file.read_text(encoding="utf-8-sig"))
        pages[file] = page
    urls, external, failures = set(), set(), []
    for file, page in pages.items():
        route = "/" + file.relative_to(root).as_posix()
        if route.endswith("/index.html"):
            route = route[:-10]
        for href, classes, label in page.anchors:
            if ("ext" in classes and "↗" in label) or "↗ ↗" in label:
                failures.append(f"duplicate arrow: {route} {label.strip()}")
            u = urlsplit(urljoin(origin + route, href.strip()))
            urls.add(u.geturl())
            if u.scheme not in ("http", "https"):
                continue
            if u.netloc != "research.slackquant.com":
                external.add(u.geturl())
                continue
            target = root / unquote(u.path).lstrip("/")
            candidates = [target, target / "index.html"]
            if target.suffix == "":
                candidates.append(target.with_suffix(".html"))
            dest = next((f for f in candidates if f.is_file()), None)
            if dest is None:
                failures.append(f"missing destination: {route} -> {u.geturl()}")
            elif u.fragment and dest in pages and unquote(u.fragment) not in pages[dest].ids:
                failures.append(f"missing fragment: {route} -> {u.geturl()}")
    print(f"STATIC_LINK_AUDIT pages={len(pages)} unique_links={len(urls)} external_inventory={len(external)} failures={len(failures)}")
    if probe_external:
        # One bounded, read-only network sweep of each distinct public destination.
        # Do not treat a publisher's anti-bot response as a broken citation or rewrite URLs.
        from concurrent.futures import ThreadPoolExecutor
        from collections import Counter
        from urllib.request import Request, urlopen
        from urllib.error import HTTPError
        def probe(url):
            def attempt(method):
                req = Request(url, method=method, headers={"User-Agent": "SlackQuant-LinkAudit/1.0", "Range": "bytes=0-1023"})
                try:
                    with urlopen(req, timeout=8) as response:
                        return response.status, response.geturl(), ""
                except HTTPError as exc:
                    return exc.code, exc.geturl(), ""
                except Exception as exc:
                    return None, url, type(exc).__name__
            status, final, error = attempt("HEAD")
            if status in (403, 405, 406, 501):
                status, final, error = attempt("GET")
            if status is not None and 200 <= status < 400:
                result = "HTTP_REACHABLE"
            elif status in (404, 410):
                result = "MISSING_CANDIDATE"
            elif status in (401, 403, 429, 451):
                result = "ACCESS_RESTRICTED"
            else:
                result = "UNVERIFIED"
            return dict(url=url, final_url=final, status=status, disposition=result, error=error)
        with ThreadPoolExecutor(max_workers=6) as pool:
            external_results = list(pool.map(probe, sorted(external)))
        counts = Counter(x["disposition"] for x in external_results)
        for item in external_results:
            print("EXTERNAL_LINK " + json.dumps(item, ensure_ascii=True))
        print("EXTERNAL_LINK_SUMMARY " + json.dumps(dict(total=len(external_results), **counts), sort_keys=True))
        if any(x["disposition"] != "HTTP_REACHABLE" for x in external_results):
            print("EXTERNAL_LINK_REVIEW_OPEN: inspect unavailable destinations before overall link acceptance.")
    else:
        print("External destinations inventoried; HTTP availability requires separate hosted checks.")
    if failures:
        raise RuntimeError("Built link audit:\n" + "\n".join(failures))


def main() -> int:
    require_build = "--require-build" in sys.argv[1:]
    from paired_core_admission import (PUBLIC_MODEL_POLICY, PUBLIC_MODEL_POLICY_V3, POLICY, ADAA_SNAPSHOT,
        KEY, check_public_model_policy, git_blob_id, decode, LINEAGE_V3)
    meta = decode((ROOT / ADAA_SNAPSHOT).read_bytes(), ADAA_SNAPSHOT)
    is_v3 = meta.get(KEY, {}).get('contract') == LINEAGE_V3
    policy_path = PUBLIC_MODEL_POLICY_V3 if is_v3 else PUBLIC_MODEL_POLICY
    if is_v3 and not (ROOT / policy_path).is_file():
        raise RuntimeError('V3_TRUSTED_POLICY_REQUIRED')
    if (ROOT / policy_path).is_file() and not (ROOT / POLICY).exists() and b'"'+KEY.encode()+b'"' in (ROOT / ADAA_SNAPSHOT).read_bytes():
        scope={p.relative_to(ROOT).as_posix() for root in ('public/assets/systems/adaa','public/assets/systems/pds','public/data/systems/adaa','public/data/systems/pds') for p in (ROOT / root).rglob('*') if p.is_file()}
        scope.update((policy_path,'src/data/pdsCanonicalSummary.ts','src/data/pdsPublicSnapshot.ts'))
        pins=json.loads((ROOT / policy_path).read_text(encoding='utf-8'))['initial_blobs']
        blobs={}
        for p in scope:
            raw=(ROOT / p).read_bytes()
            if git_blob_id(raw)!=pins.get(p) and git_blob_id(raw.replace(b'\r\n',b'\n'))==pins.get(p):
                raw=raw.replace(b'\r\n',b'\n')
            blobs[p]=(git_blob_id(raw),raw)
        by_sha={v[0]:v[1] for v in blobs.values()}
        check_public_model_policy({p:v[0] for p,v in blobs.items()},by_sha.__getitem__)
        print("PAIRED_PUBLIC_MODEL_SNAPSHOT_PASS")


    expected_research_slugs = {
        "adaa", "protection-patience", "price-macro-decision", "beyond-average-accuracy",
        "second-opinion-portfolio", "equity-alpha", "momentum-market-regularity", "rama", "mvar", "afi"
    }
    research = need(
        "src/data/research.ts",
        *[f'slug: "{slug}"' for slug in sorted(expected_research_slugs)],
    )
    research_slugs = re.findall(
        r'(?m)^\s*slug:\s*"([^"]+)"\s*,?\s*$',
        research,
    )
    if len(research_slugs) != len(expected_research_slugs) or set(research_slugs) != expected_research_slugs:
        raise RuntimeError(
            "Research registry mismatch: "
            f"expected={sorted(expected_research_slugs)} found={research_slugs}"
        )

    # ADAA current publication pointers share one source; historical archives remain explicitly labeled.
    adaa_pub = need("src/data/site.ts", "export const adaaPublication", "archivalRelease:", "replication:")
    adaa_pub = adaa_pub.split("export const adaaPublication", 1)[1]
    if 'revisedLabel: "Revised 16 December 2026"' not in adaa_pub or "pages: 27," not in adaa_pub:
        raise RuntimeError("ADAA SSRN venue revision metadata mismatch")
    need("src/app/research/adaa/page.tsx", "Defense First allocation sensitivity", "11.47%", "11.71%", "12.44%", "Tables 4D and C2")
    adaa_links = dict(re.findall(r'(replication|archivalRelease):\s*"([^"]+)"', adaa_pub))
    if set(adaa_links) != {"replication", "archivalRelease"} or not adaa_links["archivalRelease"].startswith("https://doi.org/10.5281/zenodo."):
        raise RuntimeError("ADAA current archive pointer invalid")
    version = re.search(r'version:\s*"([^"]+)"', adaa_pub)
    if not version or not adaa_links["replication"].endswith("/releases/tag/" + version.group(1)):
        raise RuntimeError("ADAA companion version and release URL disagree")
    if version.group(1) == "v1.4.0" and adaa_links["archivalRelease"] != "https://doi.org/10.5281/zenodo.25268147":
        raise RuntimeError("ADAA v1.4.0 Zenodo DOI mismatch")
    for rel in ("src/data/research.ts", "src/data/systems.ts"):
        block = need(rel).split('slug: "adaa"', 1)[1].split('slug: "', 1)[0]
        for token in ("replication: adaaPublication.replication", "archivalRelease: adaaPublication.archivalRelease"):
            if token not in block:
                raise RuntimeError(f"ADAA shared publication pointer missing: {rel}")
    need("src/app/research/adaa/page.tsx", "12.61%", "−13.67%", "11.79%", "12.94%", "10 basis points", "318.5%", "8.41%", "−30.87%", "adaaPublication.version")

    # MVAR standalone study has its own confirmed SSRN record, not the model-adoption study.
    mvar = research.split('slug: "mvar"', 1)[1].split('slug: "beyond-average-accuracy"', 1)[0]
    for token in ('investmentTrack: "strategy"', 'ssrnId: "7770281"', 'abstract_id=7770281', 'operationalDashboard: "/systems/mvar/dashboard/"'):
        if token not in mvar: raise RuntimeError("MVAR research identity missing: " + token)
    need("src/app/research/mvar/page.tsx", "ResearchPaperHero", "16.85", "17.79", "14.30", "13.13", "25 bp", "10 bp", "Matched portfolio returns by calendar year", "MethodsUsed", "CitationBox", "independent out-of-sample")
    need("src/app/systems/f2r/page.tsx", "STRATEGY RESEARCH", "Multi-View Asset Rotation (MVAR)", "View Research →", "/research/second-opinion-portfolio/")
    need("src/data/systems.ts", 'relatedResearch: "/research/mvar/"', 'ssrnId: "7770281"')
    mvar_doc = need("src/data/systems.ts", "systemDocumentation: mvarSystemDocumentation.href,").split("export const mvarSystemDocumentation = {", 1)[1].split("} as const;", 1)[0]
    mvar_doc_href = re.search(r'href:\s*"([^"]+)"', mvar_doc).group(1)
    mvar_doc_title = re.search(r'title:\s*"([^"]+)"', mvar_doc).group(1)
    if not mvar_doc_href.endswith("/MVAR_System_Documentation_" + mvar_doc_title.split("(")[-1].rstrip(")") + ".pdf"):
        raise RuntimeError("MVAR documentation title/version identity mismatch")
    need("src/app/research/mvar/page.tsx", "href={mvarSystemDocumentation.href}", "MVAR {mvarSystemDocumentation.title}")
    mvar_dashboard = need("src/components/F2RStaticDashboard.tsx", "mvarSystemDocumentation")
    if mvar_dashboard.count("href={mvarSystemDocumentation.href}") != 2 or re.search(r'href="/resources/systems/f2r/MVAR_System_Documentation_[^"]+\.pdf"', mvar_dashboard):
        raise RuntimeError("MVAR dashboard documentation links must use the current registry binding")
    # RAMA identity and frozen research versus operational model separation.
    rama = research.split('slug: "rama"', 1)[1].split('slug: "beyond-average-accuracy"', 1)[0]
    for token in ('investmentTrack: "strategy"', 'ssrnId: "7757240"', 'title: "Threefold Asset Allocation (TFAA)"'):
        if token not in rama: raise RuntimeError("RAMA research identity missing: " + token)
    need("src/app/research/rama/page.tsx", "ResearchPaperHero", "10.59%", "12.38%", "10 bp", "50 bp", "Net returns by complete holding year", "no independent out-of-sample test", "PeerRiskFigure", "Mature-period matched sizing controls", "MethodsUsed researchSlug={item.slug}")
    need("src/app/systems/rama/page.tsx", "getSystem", "6 of 10", "36 monthly returns", "25% limit per offensive ETF", "constrained minimum-variance optimization", "10 bp", "data-sq-dashboard-app", "getRamaEvidence()", "Completed Model Performance", "LivePerformanceChart", "LiveMonthlyReturnsChart", "Recent Completed Monthly Returns", 'MethodsUsed researchSlug="rama-system"')
    for rel in ("src/app/research/rama/page.tsx", "src/app/systems/rama/page.tsx"):
        need(rel, 'rama-detail-layout', 'repro-links documentation-artifacts', 'TFAA Public Dashboard', 'artifact-kicker', 'artifact-action')
    need("src/app/globals.css", ".rama-detail-layout .body-copy + .documentation-artifacts", ".rama-detail-layout .rama-universe-table")
    need("src/lib/ramaEvidence.ts", "public/assets/systems/rama/index.html", "RAMA_PUBLIC_WORKSPACE_V1", "SLACKQUANT_LIVE_BILATERAL_10BP_PER_SIDE_V1", "calendarPerformance", "cal.monthly.slice(-12)", "holdingCompletedThrough:d.execution", "calendar month native parity")
    need("src/data/systems.ts", 'relatedResearch: "/research/tfaa/"')
    rama_registry = need("src/data/systems.ts").split('slug: "rama"',1)[1].split('slug: "equity-alpha"',1)[0]
    if 'status: "Public live"' not in rama_registry: raise RuntimeError("RAMA hosted service status mismatch")
    need("src/lib/systemPresentation.ts", "rama: () =>", "getRamaEvidence()", "completedAndMarket(e.completedThrough,e.through)")
    need("src/components/SystemCard.tsx", 'item.evidenceLabel === "Working Paper"', 'Working Paper (SSRN)')
    # Momentum Foundation is public working-paper research, not peer-reviewed journal publication.
    momentum_page = need(
        "src/app/research/momentum-market-regularity/page.tsx",
        'getResearch("momentum-market-regularity")',
        "MethodsUsed researchSlug={item.slug}",
        "Selected Evidence",
        "Long-Term Risk Discipline",
    )
    momentum_record = research.split('slug: "momentum-market-regularity"', 1)[1].split('slug: "beyond-average-accuracy"', 1)[0]
    for required in ('ssrnId: "7707479"', 'status: "Public Working Paper"', 'investmentTrack: "foundation"', "momentum-market-regularity-replication"):
        if required not in momentum_record:
            raise RuntimeError(f"Momentum submitted record missing: {required}")
    if "status: \"Public Working Paper\"" not in momentum_record or "ssrnId: \"7707479\"" not in momentum_record:
        raise RuntimeError("Momentum status and SSRN reference must remain in the shared research registry")
    need("src/data/methods.ts", '"momentum-market-regularity": ["QM010", "QM007", "QM008", "QM009", "QM013"]')
    # Investment paper figure-parity contract: use actual author-exhibit assets
    # and the same shared Selected Exhibits component as established paper pages.
    for label in ("Selected Evidence", "Research Design", "EvidenceFigure", "evidence-figure-list", 'className="repro-links"'):
        if label not in momentum_page:
            raise RuntimeError(f"Momentum must use shared paper presentation contract: {label}")
    for asset in ("figure-4-us-momentum.svg", "figure-5-rolling-stability.svg", "figure-6-industry-momentum.svg"):
        asset_path = ROOT / "public" / "research" / "momentum" / asset
        if not asset_path.is_file() or b"<svg" not in asset_path.read_bytes()[:500]:
            raise RuntimeError(f"Missing public source-verified Momentum SVG: {asset}")
    if "selectedEvidence:" not in momentum_record or "zenodo.24268624" not in momentum_record:
        raise RuntimeError("Momentum exhibit metadata or separate software archive link missing")


    # Public paper and system must both reference the published SSRN record.
    equity_paper = need(
        "src/app/research/equity-alpha/page.tsx",
        'getResearch("equity-alpha")',
        "<ResearchPaperHero item={item} />",
        "href={item.links.operationalDashboard}",
        "Published Evidence",
        "31 August 2026",
        "What Each Additional Layer Changes",
        "0.816",
        "0.821",
        "0.819",
        "0.582",
        "5.04%",
        "60-month half-life",
        "Historical results use unweighted regression",
        "MethodsUsed researchSlug={item.slug}",
        'aria-label="Published Equity Alpha component contribution comparison"',
    )
    equity_research = research.split('slug: "equity-alpha"', 1)[1].split('slug: "momentum-market-regularity"', 1)[0]
    for required in ("7622538", "Revised 15 December 2026", 'investmentTrack: "strategy"', 'investmentTrackLabel: "Strategy Research"', 'title: "Global Equity Alpha"', 'subtitle: "A Multi-Engine Approach to ETF Portfolio Construction"', 'status: "Public Working Paper"'):
        if required not in equity_research:
            raise RuntimeError(f"Equity Alpha published paper binding missing: {required}")
    if "github:" in equity_research or "archivalRelease:" in equity_research:
        raise RuntimeError("Equity Alpha must not invent a public replication or archive")
    need("src/data/systems.ts", 'relatedResearch: "/research/equity-alpha/"')
    if 'affiliation: "Graduate School of Computing, Yonsei University"' not in equity_research:
        raise RuntimeError("Equity Alpha author affiliation must match published paper")
    need("src/data/methods.ts", '"equity-alpha": [', '"equity-alpha-system": [')
    equity_system = need(
        "src/app/systems/equity-alpha/page.tsx",
        'href="/research/equity-alpha/"',
        "View Research",
        "SSRN 7622538",
        "Revised 15 December 2026",
        "Working Paper (SSRN)",
        "60-month exponential half-life",
    )
    if "Research and Operational System" not in equity_paper:
        raise RuntimeError("Equity Alpha research/system separation missing")


    expected_system_slugs = {"pds", "adaa", "f2r", "rama", "equity-alpha", "afi", "balanced-6040", "scenario-stress-lab"}
    systems = need(
        "src/data/systems.ts",
        *[f'slug: "{slug}"' for slug in sorted(expected_system_slugs)],
    )
    system_slugs = re.findall(
        r'(?m)^\s*slug:\s*"([^"]+)"\s*,?\s*$',
        systems,
    )
    if len(system_slugs) != len(expected_system_slugs) or set(system_slugs) != expected_system_slugs:
        raise RuntimeError(
            "Systems registry mismatch: "
            f"expected={sorted(expected_system_slugs)} found={system_slugs}"
        )

    methods = need(
        "src/data/methods.ts",
        '"adaa-system"',
        '"f2r-system"',
        '"pds-system"',
        '"scenario-stress-lab"',
        '"equity-alpha-system"',
        'QM026',
        'QM027',
        'QM028',
        'QM029',
    )
    ids = set(re.findall(r'id:\s*"(QM\d{3})"', methods))
    expected_method_ids = {f"QM{i:03d}" for i in range(1, 21)} | {"QM024", "QM025", "QM026", "QM027", "QM028", "QM029"}
    if ids != expected_method_ids:
        raise RuntimeError(f"Methods registry mismatch: {sorted(ids)}")

    # Core UI/link/source contracts.
    home = need(
        "src/app/page.tsx",
        'href="/systems/pds/dashboard/"',
        'target="_blank"',
        'data-sq-dashboard-app="true"',
        "Open Dashboard ↗",
    )
    # Home editorial contract: Equity Alpha alone is Featured Research.
    # Academic Research remains discoverable in Research Streams, releases,
    # the full Research catalog and the existing academic detail page.
    if research.count("featured: true") != 1:
        raise RuntimeError("Exactly one featured research paper is required")
    equity_feature_block = research.split('slug: "equity-alpha"', 1)[1].split('slug: "momentum-market-regularity"', 1)[0]
    if "featured: true" not in equity_feature_block or 'ssrnId: "7622538"' not in equity_feature_block:
        raise RuntimeError("Equity Alpha SSRN paper must be the current featured research")
    for required in (
        'item.stream === "investment" && item.featured',
        "investmentFeatured.ssrnId",
        "investmentFeatured.researchQuestion",
        "Working Paper (SSRN)",
        "getRelatedSystem(investmentFeatured.slug)",
        "relatedFeaturedSystem.slug",
        'Explore Academic Research',
        'href="/research/#academic-research-heading"',
        '{sortResearch(researchItems).map((item) => (',
        '{researchItems.length}',
    ):
        if required not in home:
            raise RuntimeError(f"Home featured/preservation contract missing: {required}")
    if "academicFeatured" in home:
        raise RuntimeError("Academic Research must not be a Featured Research card")
    need(
        "src/app/research/page.tsx",
        'item.stream === "academic"',
        'id="academic-research-heading"',
    )

    stress = need(
        "src/app/systems/scenario-stress-lab/page.tsx",
        "Open Dashboard ↗",
        "Full Manual (KR) ↗",
        "Technical White Paper ↗",
        "Dashboard-specific interpretation is kept within the dashboard and the Full Manual",
    )
    if "Open Live Dashboard" in stress:
        raise RuntimeError("Stress Lab stale primary CTA")
    if "Dashboard Guide" in stress or "/systems/scenario-stress-lab/guide/" in stress:
        raise RuntimeError("Stress Lab standalone Dashboard Guide must not remain on the public system page")

    need(
        "src/app/systems/adaa/page.tsx",
        "Open Dashboard ↗",
        "const dashboardHref = item.links.publicDashboard ?? item.links.liveDashboard",
        'data-sq-dashboard-app={dashboardIsFirstPartyApp ? "true" : undefined}',
    )
    need(
        "src/app/systems/f2r/page.tsx",
        "Open Dashboard ↗",
        "GitHub Repository",
    )
    equity_alpha = need(
        "src/app/systems/equity-alpha/page.tsx",
        "Open Dashboard ↗",
        "Three distinct decision layers, one unified portfolio",
        "Cross-Sectional Return-Rank Prediction",
        "Regional Momentum Allocation",
        "Selective Alpha",
        "One ETF, one final target weight",
        "ACWI anchors the active-risk view",
        "investment-exposure groupings",
        "latest available market closes",
        "Preview",
        'target="_blank"',
        'rel="noopener noreferrer"',
    )
    if '<Link\n                className="btn primary"' in equity_alpha:
        raise RuntimeError("Equity Alpha dashboard CTA must use an explicit external anchor")
    for token in (
        "Open Dashboard ↗",
        "MethodsUsed",
        'researchSlug={item.methodsKey ?? item.slug}',
        "Unified Final Portfolio",
        "Daily valuation",
    ):
        if token not in equity_alpha:
            raise RuntimeError(f"Equity Alpha editorial/method contract missing: {token}")
    if "Open Equity Alpha Dashboard" in equity_alpha:
        raise RuntimeError("Equity Alpha top dashboard CTA wording must match peer systems")
    need(
        "src/data/systems.ts",
        'slug: "equity-alpha"',
        'systemGroup: "equity-alpha"',
        'methodsKey: "equity-alpha-system"',
        'publicDashboard: "/dashboards/equity-alpha/"',
        'title: "Equity Alpha Strategies"',
        'kicker: "Portfolio operating layer"',
        'kicker: "Investment strategy layer"',
        'kicker: "Risk & analytics layer"',
    )
    need(
        "src/app/systems/page.tsx",
        "System architecture",
        "How the investment systems fit together",
        "Multi-Asset Strategies",
        "Equity Alpha Strategies",
        "showIndependent",
    )
    need("src/components/IntegratedPortfolioMap.tsx", "sq-independent-map", "/systems/afi/", "/systems/balanced-6040/", "/systems/equity-alpha/")
    system_card = need(
        "src/components/SystemCard.tsx",
        'target="_blank"',
        'rel="noopener noreferrer"',
        "data-sq-dashboard-app",
        "item.links.ssrn",
        "evidenceLinkLabel",
        '<SystemMeta slug={item.slug} variant="card" />',
    )
    card_meta_block = need("src/components/SystemMeta.tsx", 'data-system-status="true"', 'data-clock-role={c.role}', 'getSystemPresentation(slug)')
    if "ssrnId" in card_meta_block or "evidenceLabel" in card_meta_block:
        raise RuntimeError("System cards must keep publication artifacts out of the status/date metadata row")
    if "item.links.whitePaper && !item.links.ssrn" not in system_card:
        raise RuntimeError("System cards must not show a duplicate direct white-paper PDF when SSRN/evidence is already linked")

    systems_registry = need(
        "src/data/systems.ts",
        'slug: "pds"',
        'slug: "adaa"',
        'publicDashboard: "/systems/adaa/dashboard/"',
        'slug: "f2r"',
        'slug: "equity-alpha"',
        'slug: "scenario-stress-lab"',
        'dateLabel: "Monthly decision cycle"',
        'dateLabel: "Validated baseline v1 · On-demand analysis"',
        'fullManual: "/assets/systems/scenario-stress-lab/Multi_Asset_Scenario_Stress_Lab_Full_Manual_v1.3.pdf"',
    )
    for rel, digest in [("/resources/systems/pds/PDS_System_Documentation_v3.0.pdf", "550e8d4a76cf57349f001e0f0d6981281930eed1f8cca745ba97cddb4a591dd3"), ("/resources/systems/f2r/MVAR_System_Documentation_v3.1.pdf", "b1c68ba7299d95db66de9f214691e11eb0f5095f8f0fd110e2b149bd972450a4"), ("/assets/systems/scenario-stress-lab/Multi_Asset_Scenario_Stress_Lab_Full_Manual_v1.3.pdf", "bd35ffe66227029324f481993bf6dd14d6ce9340f951ac3107ad0e979049300a")]:
        current_doc = ROOT / ("public" + rel)
        if not current_doc.is_file() or current_doc.read_bytes()[:5] != b"%PDF-" or hashlib.sha256(current_doc.read_bytes()).hexdigest() != digest:
            raise RuntimeError(f"Current system documentation missing or mismatched: {rel}")
        if rel not in systems_registry:
            raise RuntimeError(f"Current system documentation registry pointer missing: {rel}")
    if "dashboardGuide" in systems_registry or "/systems/scenario-stress-lab/guide/" in systems_registry:
        raise RuntimeError("Stress Lab standalone Dashboard Guide must be absent from the public registry")
    if systems_registry.count('status: "Public live"') < 5:
        raise RuntimeError("All public system cards must use the same Public live status label")
    # EQUITY_ALPHA_DYNAMIC_CARD_CLOCK_V1
    equity_registry_block = systems_registry.split('slug: "equity-alpha"', 1)[1].split('slug: "scenario-stress-lab"', 1)[0]
    if 'dateLabel: "Monthly decision cycle"' not in equity_registry_block:
        raise RuntimeError("Equity Alpha system card must use a non-dated monthly decision-cycle label")
    if re.search(r'Official signal 20\d{2}-\d{2}|holding 20\d{2}-\d{2}', equity_registry_block):
        raise RuntimeError("Equity Alpha system card must not duplicate live dashboard Official/holding dates")
    equity_css = need(
        "src/app/globals.css",
        ".equity-alpha-clock-grid",
    )
    forbidden_equity_alpha_decor = (
        ".system-card-equity-alpha{",
        ".systems-family-equity-alpha .systems-family-head h3",
        ".home-system-mini-equity-alpha .kicker",
        ".equity-alpha-track-chip",
        ".equity-alpha-system-hero{",
        ".equity-alpha-metrics .metric:first-child",
        ".equity-alpha-role-card{",
    )
    for token in forbidden_equity_alpha_decor:
        if token in equity_css:
            raise RuntimeError(f"Equity Alpha must use the standard platform visual hierarchy; decorative override remains: {token}")
    if ".metric:first-child" in equity_css:
        raise RuntimeError("System metric grids must not carry arbitrary first-card emphasis")
    if "Public Scope" in equity_alpha or 'id="boundary"' in equity_alpha:
        raise RuntimeError("Equity Alpha reader page must not expose an internal-style Public Scope section")
    need(
        "src/components/ExternalLinkPolicy.tsx",
        "getFirstPartyDashboardPaths()",
        'anchor.dataset.sqDashboardApp === "true"',
        'secureNewTabAnchor(anchor)',
    )
    need(
        "public/dashboards/equity-alpha/index.html",
        "Equity Alpha",
        "assets/styles.css",
        "data/dashboard_data.js",
        "data/live_overlay.js",
    )

    # RESEARCH_DETAIL_HERO_CONSISTENCY_GATE_V1
    need(
        "src/app/about/page.tsx",
        "Explore Investment Research",
        "Explore Academic Research",
        "/research/#investment-research-heading",
        "/research/#academic-research-heading",
    )
    need(
        "src/components/ResearchPaperHero.tsx",
        "Working Paper (SSRN)",
        "Replication Repository",
        "Research Dashboard",
        "paper-hero-actions",
    )
    research_detail_pages = [
        "src/app/research/adaa/page.tsx",
        "src/app/research/protection-patience/page.tsx",
        "src/app/research/price-macro-decision/page.tsx",
        "src/app/research/beyond-average-accuracy/page.tsx",
        "src/app/research/second-opinion-portfolio/page.tsx",
    ]
    for rel in research_detail_pages:
        detail = need(rel, "ResearchPaperHero")
        if '<section className="paper-hero">' in detail:
            raise RuntimeError(f"bespoke research-detail hero remains: {rel}")
    need(
        "src/app/research/adaa/page.tsx",
        "<ResearchPaperHero item={item} />",
    )
    need(
        "src/app/research/price-macro-decision/page.tsx",
        'relatedSystem={{ href: "/systems/mvar/", label: "View System" }}',
    )
    need(
        "src/app/research/second-opinion-portfolio/page.tsx",
        "<ResearchPaperHero item={item} />",
        "10.5281/zenodo.23448501",
    )
    need(
        "src/data/research.ts",
        'ssrnId: "7460378"',
        'https://doi.org/10.5281/zenodo.23448501',
    )
    # F2R_MODEL_ADOPTION_SELECTED_EXHIBITS_GATE_V1
    need(
        "src/app/research/second-opinion-portfolio/page.tsx",
        "EvidenceFigure",
        "Selected Exhibits",
        "full-resolution publication-aligned image",
    )
    need(
        "src/data/research.ts",
        'id: "forecast-error-vs-portfolio-sharpe"',
        'id: "ablation-cagr"',
        'id: "boundary-decision-attribution"',
        "/assets/f2r-model-adoption/Figure_1_Forecast_Error_vs_Portfolio_Sharpe.png",
        "/assets/f2r-model-adoption/Figure_2_Ablation_Delta_CAGR.png",
        "/assets/f2r-model-adoption/Figure_4_Boundary_Decision_Attribution.png",
    )
    for rel in (
        "public/assets/f2r-model-adoption/Figure_1_Forecast_Error_vs_Portfolio_Sharpe.png",
        "public/assets/f2r-model-adoption/Figure_2_Ablation_Delta_CAGR.png",
        "public/assets/f2r-model-adoption/Figure_4_Boundary_Decision_Attribution.png",
    ):
        figure_asset = ROOT / rel
        if not figure_asset.is_file() or figure_asset.stat().st_size < 10000:
            raise RuntimeError(f"F2R model-adoption selected exhibit missing/invalid: {rel}")


    # PDS canonical operational-platform contract.
    # PDS_CANONICAL_PLATFORM_GATE_V1
    pds = need(
        "src/app/systems/pds/page.tsx",
        "PDS_CANONICAL_PLATFORM_PAGE_V1",
        "canonicalWording.pds.fxImplementationKicker",
        "canonicalWording.pds.adaptiveRiskMeta",
        "Current Active Core",
        "const providerLabel = state.coreProviders.join",
        "{providerLabel}",
        "assertPdsCoreSummary(version, state)",
        "Dynamic FX Overlay",
        "Recent Completed Monthly Returns",
        "Live Completed Performance",
        "Latest 12 completed holding months · {rows[0].holdingMonth} → {rows[rows.length - 1].holdingMonth}",
        "Adaptive history note:",
        "Subsequent observations use the same Adaptive risk-control model without retraining.",
        "the PDS dashboard shows the current decision",
        "Research review & portfolio admission",
    )
    for forbidden in ("25/75", "F2R 25%", "ADAA 75%", "latestStrategyWeights", "public_active_core_strategy_weights.csv", "DELAYED PUBLIC", "protected current decision state"):
        if forbidden in pds:
            raise RuntimeError(f"PDS platform landing regression: {forbidden}")
    for required in (
        "Adaptive risk control and currency exposure.",
        "the PDS dashboard shows the current decision",
    ):
        if required not in pds:
            raise RuntimeError(f"PDS current-platform disclosure missing: {required}")

    pds_summary = need(
        "src/data/pdsCanonicalSummary.ts",
        "PDS_CANONICAL_PLATFORM_SUMMARY_V1",
        '"recentMonthlyReturns": [',
        '"label": "PDS Core + Dynamic FX"',
        '"label": "PDS Core"',
        '"label": "PDS Adaptive + Dynamic FX"',
        '"label": "PDS Adaptive"',
        '"officialSignal":',
        '"markThrough":',
        '"adaptiveState":',
    )
    need(
        "scripts/bind-pds-canonical-summary.py",
        "PDS_CANONICAL_PLATFORM_SUMMARY_BIND_PASS",
        "PDS_CANONICAL_PLATFORM_SUMMARY_V1",
        "ADAPTIVE_DYNAMIC_COSTED",
    )
    systems_index = need(
        "src/lib/systemPresentation.ts",
        'import { pdsCanonicalSummary } from "@/data/pdsCanonicalSummary";',
        "pdsCanonicalSummary.markThrough",
        "pdsCanonicalSummary.completedThrough",
        "Completed through",
        "Market data through",
    )
    # PDS_LEGACY_READER_NO_IMPORT_GATE_V1
    legacy_snapshot = need(
        "src/data/pdsPublicSnapshot.ts",
        "PDS_LEGACY_COMPATIBILITY_BINDING_V1",
    )
    legacy_reader_refs = []
    for reader_root_rel in ("src/app", "src/components"):
        reader_root = ROOT / reader_root_rel
        if not reader_root.is_dir():
            continue
        for source_path in reader_root.rglob("*"):
            if source_path.suffix not in {".ts", ".tsx", ".js", ".jsx"}:
                continue
            source_text = source_path.read_text(encoding="utf-8-sig", errors="replace")
            if "pdsPublicSnapshot" in source_text:
                legacy_reader_refs.append(source_path.relative_to(ROOT).as_posix())
    if legacy_reader_refs:
        raise RuntimeError(
            "PDS legacy compatibility module leaked into reader-facing source: "
            + ", ".join(sorted(legacy_reader_refs))
        )

    public_dashboard = need(
        "public/assets/systems/pds/Portfolio_Decision_System_Public.html",
        "window.PDS_PUBLIC_SURFACE=true",
        "Portfolio Decision System",
        "<h2>Adaptive</h2>",
        "<h2>Preview</h2>",
        "<h2>FX</h2>",
        "<h2>Performance</h2>",
        "<h2>Portfolio</h2>",
        "FX observation",
    )
    for forbidden in ("DELAYED PUBLIC", "_LOCAL_PRIVATE_DATA", "_LOCAL_RUNTIME", "_LOCAL_CACHE", "MACRO_FORECAST_ALLOCATION", "MFA_PRICE_ONLY", "Latest raw FX observation"):
        if forbidden.casefold() in public_dashboard.casefold():
            raise RuntimeError(f"PDS canonical public dashboard stale/private leakage: {forbidden}")
    receipt = json.loads(need("public/assets/systems/pds/PDS_PUBLIC_DASHBOARD_RECEIPT.json"))
    if receipt.get("status") != "PASS" or receipt.get("public_policy") != "CANONICAL_LOCAL_INFORMATION__ENVIRONMENT_ONLY_SUPPRESSED" or not receipt.get("canonical_current_values_embedded"):
        raise RuntimeError("PDS canonical public dashboard receipt is not current-policy PASS")

    # F2R_CURRENT_ARCHITECTURE_GATE_V2_1
    f2r = need(
        "src/app/systems/f2r/page.tsx",
        "Multi-View Asset Rotation (MVAR)",
        "Conventional supervised models and Chronos-2 produce distinct forecasts",
        "Rank-Based Forecast Combination",
        "Public disclosure names the forecasting technologies and the decision architecture.",
        "Live operational evidence",
        "Live Completed Performance",
        "Updated with each MVAR release.",
        "Performance boundary:",
        "LivePerformanceChart",
        "Recent 12 completed months",
        "Historical research evidence",
        "f2rPublishedEvidence",
        "/resources/systems/f2r/F2R_System_Documentation_v2.1.pdf",
        "Previous System Documentation (v2.1) ↗",
        "/resources/systems/f2r/MVAR_System_Documentation_v3.0.pdf",
        "Previous System Documentation (v3.0) ↗",
        "href={mvarSystemDocumentation.href}",
        "{mvarSystemDocumentation.title} ↗",
    )
    for forbidden in ("252-session", "C3_REX_SCORE_CHRONOS20", "C3_REX", "exact contribution weight"):
        if forbidden in f2r:
            raise RuntimeError(f"F2R public recipe-protection regression: {forbidden}")
    f2r_evidence = need(
        "src/data/systemEvidence.ts",
        "112 historical signal dates · March 2017 → June 2026",
        "Research performance path · May 1, 2017 → August 3, 2026",
        "not the current MVAR performance record",
        "See the MVAR dashboard for current targets and historical model returns.",
    )
    # LIVE_EVIDENCE_CANONICAL_PROVIDER_PATH_GATE_V1
    live_sync = need(
        "scripts/sync-live-system-evidence.py",
        'Path("01_Post_IJF_Research") / "05_ADAA"',
        'Path("01_Post_IJF_Research") / "12_MACRO_FORECAST_ALLOCATION"',
        'root-level compatibility/shadow copies are not accepted',
        'provider_project_root(research_root, "ADAA")',
        'provider_project_root(research_root, "F2R")',
        'ADAA_DH_Wealth',
        'ADAA_H_Wealth',
        'compound(rows, "ADAA_DH")',
        'compound(rows, "ADAA_H")',
        'metrics("ADAA Dynamic")',
        'metrics("ADAA Fully Hedged")',
        'metrics("60/40 SPY/IEF")',
        '"primaryLabel": "ADAA Core + Dynamic FX"',
        '"benchmarkLabel": "ADAA Core"',
        '"referenceLabel": "60/40 SPY/IEF"',
        'F2R_OPERATOR_STATE_REL',
        'f2r_operator_state.json',
        'CURRENT_CANONICAL_MODEL_PORTFOLIO',
        'CURRENT_CANONICAL_MODEL_RECONSTRUCTION',
        'completed_performance',
        'daily_series',
        'Current MTD, Official decision, and Preview states are excluded.',
    )
    for forbidden in (
        'research_root / "05_ADAA"',
        'research_root / "12_MACRO_FORECAST_ALLOCATION"',
    ):
        if forbidden in live_sync:
            raise RuntimeError(
                "Live-evidence importer regressed to a noncanonical root-level provider path: " + forbidden
            )
    if 'f2r_public_state.json' in live_sync or '10_PUBLIC_SYSTEM") / "dashboard" / "public_data"' in live_sync:
        raise RuntimeError(
            "F2R live-performance importer regressed to the decision-only public-state artifact; "
            "completed performance must come from the source-owned current-model operator state."
        )

    # LIVE_COMPLETED_EVIDENCE_CONTRACT_V1
    for slug, expected_system in (("adaa", "ADAA"), ("f2r", "F2R")):
        evidence_path = ROOT / "public" / "data" / "systems" / slug / "live_evidence.json"
        if not evidence_path.is_file():
            raise RuntimeError(f"{expected_system} live evidence JSON is missing")
        payload = json.loads(evidence_path.read_text(encoding="utf-8-sig"))
        if payload.get("schema") != "SLACKQUANT_LIVE_EVIDENCE_V1" or payload.get("system") != expected_system:
            raise RuntimeError(f"{expected_system} live evidence schema/system mismatch")
        if slug == "adaa":
            # Bind evidence identity to the actual admitted snapshot and PDS
            # mirror, not a textual label alone. Preserve legacy checks.
            from paired_core_admission import KEY, check_adaa_v2_snapshot, check_adaa_v3_snapshot
            snap_text = need("public/assets/systems/adaa/snapshot.js")
            match = re.fullmatch(r'\s*window\.ADAA_SNAPSHOT\s*=\s*(\{.*\})\s*;\s*', snap_text, re.S)
            if match is None:
                raise RuntimeError("ADAA public snapshot parse failed")
            snap = json.loads(match.group(1))
            line = snap["snapshot_meta"].get(KEY)
            if line is not None or KEY in receipt:
                if not isinstance(line, dict) or line != receipt.get(KEY):
                    raise RuntimeError("ADAA/PDS public evidence lineage mismatch")
                (check_adaa_v3_snapshot if is_v3 else check_adaa_v2_snapshot)(snap, payload, line)
            else:
                if payload.get("primaryLabel") != "ADAA Core + Dynamic FX" or payload.get("benchmarkLabel") != "ADAA Core":
                    raise RuntimeError("ADAA live evidence must present Core + Dynamic FX as primary and ADAA Core as the direct comparison")
                if payload.get("referenceLabel") != "60/40 SPY/IEF" or not (payload.get("metrics") or {}).get("reference"):
                    raise RuntimeError("ADAA live evidence must retain 60/40 SPY/IEF as a metrics-only secondary reference")
        completed = str(payload.get("completedThrough", ""))
        support_end = str(payload.get("supportEnd", ""))
        if not completed or completed != support_end:
            raise RuntimeError(f"{expected_system} live evidence completedThrough/supportEnd mismatch")
        path_rows = payload.get("path") or []
        recent = payload.get("recentMonthly") or []
        if len(path_rows) < 12 or len(recent) != 12:
            raise RuntimeError(f"{expected_system} live evidence path/recent-month coverage is invalid")
        if str(path_rows[-1].get("date", ""))[:7] != completed[:7] or str(recent[-1].get("month", "")) != completed[:7]:
            raise RuntimeError(f"{expected_system} live evidence tail does not match completedThrough")
        prior = ""
        for row in path_rows:
            date = str(row.get("date", ""))
            if prior and date < prior:
                raise RuntimeError(f"{expected_system} live evidence path is not monotone")
            prior = date
            for key in ("primary", "benchmark"):
                if key in row and row[key] is not None and not isinstance(row[key], (int, float)):
                    raise RuntimeError(f"{expected_system} live evidence contains non-numeric {key}")
        if any(str(row.get("month", "")) > completed[:7] for row in recent):
            raise RuntimeError(f"{expected_system} live evidence leaks an open month")
        boundary = str(payload.get("boundary", "")).casefold()
        if "current mtd" not in boundary or (slug == "adaa" and "preview" not in boundary):
            raise RuntimeError(f"{expected_system} live evidence boundary wording is incomplete")

    f2r_documentation = ROOT / "public/resources/systems/f2r/F2R_System_Documentation_v2.1.pdf"
    if not f2r_documentation.is_file() or f2r_documentation.read_bytes()[:5] != b"%PDF-":
        raise RuntimeError("F2R System Documentation v2.1 PDF missing or invalid")
    legacy_f2r_doc = ROOT / "public/resources/systems/f2r/F2R_System_Documentation_v1.0.pdf"
    if legacy_f2r_doc.exists():
        raise RuntimeError("legacy F2R System Documentation v1.0 remains on the primary public resource surface")
    need(
        "src/app/systems/adaa/page.tsx",
        "Its guiding principle is decision diversification",
        "Diversify the decision process before diversifying the portfolio",
        "Live operational evidence",
        "Live Completed Performance",
        "LivePerformanceChart",
        "LiveMonthlyReturnsChart",
        "Core + Dynamic FX CAGR",
        "ADAA Core + Dynamic FX",
        "60/40 SPY/IEF",
        "For historical research results, including the seven-strategy extension",
        "ADAA Foundation Research page",
        "IntegratedPortfolioMap components={version.integrated ? version.components : undefined}",
        *(("designComponents.length === 8", '"Eight" : "Seven"', "constituent strategies.") if is_v3 else ("Seven constituent strategies.",)),
        "Before release, ADAA refreshes its",
        "market and FX inputs",
        "market inputs",
        "The public dashboard then displays that prepared state",
        "it does not rerun the strategy or fetch source",
        "data during a public session",
    )
    need(
        "src/app/systems/equity-alpha/page.tsx",
        "Live operational evidence",
        "Live Completed Performance",
        "getEquityAlphaEvidence",
        "Annualized active return vs. ACWI",
        "Tracking error vs. ACWI",
        "Information ratio vs. ACWI",
        "Relative drawdown",
    )
    need(
        "src/lib/equityAlphaEvidence.ts",
        "public",
        "dashboards",
        "equity-alpha",
        "dashboard_data.js",
        "globalFinalDaily",
        "informationRatio",
        "relativeDrawdown",
    )
    need(
        "src/data/systemEvidence.ts",
        "ADAA practitioner net CAGR",
        "10.22%",
        "−13.82%",
        "Selected hybrid CAGR",
        "58 / 112",
        "These retrospective comparisons belong to the model-adoption study",
    )

    need(
        "src/app/systems/pds/page.tsx",
        "PDS Core, Adaptive Risk Control, and Dynamic FX",
        "Chronos-2 pretrained time-series forecasting",
        "The current Core combines ADAA and MVAR.",
    )

    # Methods mirror.
    mi = need(
        "public/methods/index.html",
        'id="library-principles"',
        "The library covers methods relevant to SlackQuant research and investment systems.",
        "Each computed illustration is accompanied by the data and code needed to reproduce it.",
        'id="sq-quantum-entry"',
        "QM026",
        "QM027",
        "QM028",
        "QM029",
    )
    need(
        "public/methods/80_DATA_RESEARCH_DESIGN/QM026_POINT_IN_TIME_DYNAMIC_UNIVERSE/article.html",
        "Point-in-Time Dynamic Universe Construction",
        "Separate monthly variation from candidate-pool expansion",
        "Equity Alpha",
    )
    need(
        "public/methods/40_PORTFOLIO_METHODS/QM027_CROSS_SECTIONAL_RANKING_TOPK/article.html",
        "Cross-Sectional Ranking, Top-K Selection, and Hold Buffers",
        "Add an incumbent hold buffer",
        "Equity Alpha",
    )
    need(
        "public/methods/60_MACHINE_LEARNING/QM028_RL_ADAPTIVE_RISK_CONTROL/article.html",
        "Reinforcement Learning for Adaptive Portfolio Risk Control",
        "https://research.slackquant.com/systems/pds/",
    )
    need(
        "public/methods/40_PORTFOLIO_METHODS/QM029_DYNAMIC_CURRENCY_HEDGING/article.html",
        "Dynamic Currency Hedging and FX Overlay Accounting",
        "https://research.slackquant.com/systems/pds/",
        "https://research.slackquant.com/systems/adaa/",
    )
    if "paper-driven rather than encyclopedic" in mi:
        raise RuntimeError("stale Methods principle remains")
    articles = sorted((ROOT / "public/methods").rglob("article.html"))
    if len(articles) != 26:
        raise RuntimeError(f"expected 26 Method articles; found {len(articles)}")

    old_filter = 'var filterRegex = new RegExp("https:\\/\\/research\\.slackquant\\.com\\/methods\\/");'
    new_filter = 'var filterRegex = new RegExp("https:\\/\\/research\\.slackquant\\.com\\/");'
    nav_pages = 0
    for p in (ROOT / "public/methods").rglob("*.html"):
        s = p.read_text(encoding="utf-8-sig", errors="replace")
        if 'class="sq-platform-nav-links"' not in s:
            continue
        nav_pages += 1
        if old_filter in s or new_filter not in s:
            raise RuntimeError(f"Methods first-party navigation filter regression: {p.relative_to(ROOT)}")
    if nav_pages < 45:
        raise RuntimeError(f"Methods platform navigation coverage too small: {nav_pages}")

    if require_build:
        required_out = [
            "out/research/afi/index.html",
            "out/systems/afi/index.html",
            "out/systems/afi/dashboard/index.html",
            "out/systems/balanced-6040/index.html",
            "out/systems/balanced-6040/dashboard/index.html",
            "out/assets/systems/afi/index.html",
            "out/index.html",
            "out/research/index.html",
            "out/research/second-opinion-portfolio/index.html",
            "out/systems/index.html",
            "out/systems/pds/index.html",
            "out/systems/pds/dashboard/index.html",
            "out/systems/adaa/index.html",
            "out/systems/adaa/dashboard/index.html",
            "out/assets/systems/adaa/snapshot.js",
            "out/assets/systems/adaa/ADAA_Portfolio_Target_History.xlsx",
            "out/systems/f2r/index.html",
            "out/systems/equity-alpha/index.html",
            "out/research/equity-alpha/index.html",
            "out/research/momentum-market-regularity/index.html",
            "out/research/rama/index.html",
            "out/research/mvar/index.html",
            "out/systems/rama/index.html",
            "out/dashboards/equity-alpha/index.html",
            "out/dashboards/equity-alpha/assets/app.js",
            "out/dashboards/equity-alpha/assets/styles.css",
            "out/dashboards/equity-alpha/data/dashboard_data.js",
            "out/dashboards/equity-alpha/data/live_overlay.js",
            "out/systems/scenario-stress-lab/index.html",
            "out/about/index.html",
            "out/sitemap.xml",
            "out/robots.txt",
        ]
        for rel in required_out:
            if not (ROOT / rel).is_file():
                raise RuntimeError(f"built route/artifact missing: {rel}")
        for rel in ("out/research/adaa/index.html", "out/systems/adaa/index.html"):
            rendered = need(rel)
            if f'href="{adaa_links["archivalRelease"]}"' not in rendered:
                raise RuntimeError(f"ADAA current Zenodo link missing: {rel}")
        if f'href="{adaa_links["replication"]}"' not in need("out/research/adaa/index.html"):
            raise RuntimeError("ADAA current companion release link missing")
        # All four peer destinations must survive static export; RAMA's
        # operational link is conditional on the qualified public artifact.
        for rel in ("out/index.html", "out/research/index.html", "out/systems/index.html", "out/about/index.html", "out/quantum/index.html", "out/research/rama/index.html", "out/systems/rama/index.html"):
            rendered = (ROOT / rel).read_text(encoding="utf-8-sig")
            if 'href="/quantum/"' not in rendered or "Quantum Lab" not in rendered:
                raise RuntimeError(f"built Quantum Lab navigation missing: {rel}")
        if (ROOT / "src/app/systems/rama/dashboard/page.tsx").is_file():
            dashboard_href = 'href="/systems/tfaa/dashboard/"'
            for rel in ("out/research/rama/index.html", "out/systems/rama/index.html", "out/systems/index.html"):
                rendered = (ROOT / rel).read_text(encoding="utf-8-sig")
                tags = re.findall(r"<a\b[^>]*>", rendered)
                if not any(dashboard_href in tag and 'data-sq-dashboard-app="true"' in tag and 'target="_blank"' in tag for tag in tags):
                    raise RuntimeError(f"built RAMA dashboard link missing or not marked: {rel}")
            for rel in ("out/research/rama/index.html", "out/systems/rama/index.html"):
                rendered = (ROOT / rel).read_text(encoding="utf-8-sig")
                # The linked-card variant needs its shared layout container; its
                # inline spans have no independent vertical styling.
                groups = re.findall(r'<div\b[^>]*class="[^"]*repro-links documentation-artifacts[^"]*"[^>]*>(.*?)</div>', rendered, re.S)
                if not any(group.count('class="artifact-kicker"') == 2
                           and group.count('class="artifact-action"') == 2
                           and "TFAA Public Dashboard" in group for group in groups):
                    raise RuntimeError(f"built RAMA documentation-card structure missing: {rel}")
            for rel in ("out/systems/rama/dashboard/index.html", "out/assets/systems/rama/index.html"):
                if not (ROOT / rel).is_file():
                    raise RuntimeError(f"built RAMA dashboard artifact missing: {rel}")
        built_f2r_doc = ROOT / "out/resources/systems/f2r/F2R_System_Documentation_v2.1.pdf"
        if not built_f2r_doc.is_file() or built_f2r_doc.read_bytes()[:5] != b"%PDF-":
            raise RuntimeError("built F2R System Documentation v2.1 PDF missing or invalid")

        for rel, digest in [("/resources/systems/pds/PDS_System_Documentation_v3.0.pdf", "550e8d4a76cf57349f001e0f0d6981281930eed1f8cca745ba97cddb4a591dd3"), ("/resources/systems/f2r/MVAR_System_Documentation_v3.1.pdf", "b1c68ba7299d95db66de9f214691e11eb0f5095f8f0fd110e2b149bd972450a4"), ("/assets/systems/scenario-stress-lab/Multi_Asset_Scenario_Stress_Lab_Full_Manual_v1.3.pdf", "bd35ffe66227029324f481993bf6dd14d6ce9340f951ac3107ad0e979049300a"), ("/resources/systems/pds/PDS_System_Documentation_v2.0.pdf", "1197ccc555af0c8aa595115002879803b2371248aa991815e120ba300aa3e53f"), ("/resources/systems/f2r/MVAR_System_Documentation_v3.0.pdf", "06a1d3dc7460b3d4b46529799c7d0995fb0f8d82e1ccaffd50356b8ca488c03f"), ("/assets/systems/scenario-stress-lab/Multi_Asset_Scenario_Stress_Lab_Full_Manual.pdf", "17a549cfc2e1df172f264828e0e1eb1268cb455c548813a4cc60dbb4d64d0fee")]:
            current_doc = ROOT / ("out" + rel)
            if not current_doc.is_file() or hashlib.sha256(current_doc.read_bytes()).hexdigest() != digest:
                raise RuntimeError(f"Built current system documentation missing or mismatched: {rel}")
        built_pds = (ROOT / "out/systems/pds/index.html").read_text(encoding="utf-8-sig", errors="replace")
        if "/resources/systems/pds/PDS_System_Documentation_v3.0.pdf" not in built_pds or "System Documentation (v3.0)" not in built_pds:
            raise RuntimeError("Current PDS v3.0 documentation link missing")
        if "/resources/systems/pds/PDS_System_Documentation_v2.0.pdf" not in built_pds or "Previous System Documentation (v2.0)" not in built_pds:
            raise RuntimeError("Historical PDS v2.0 documentation link missing")
        for mvar_route in ("research/mvar", "systems/mvar", "systems/f2r"):
            built_mvar = (ROOT / "out" / mvar_route / "index.html").read_text(encoding="utf-8-sig", errors="replace")
            if f'href="{mvar_doc_href}"' not in built_mvar or mvar_doc_title not in built_mvar:
                raise RuntimeError(f"Current MVAR documentation link missing: {mvar_route}")
        built_stress = (ROOT / "out/systems/scenario-stress-lab/index.html").read_text(encoding="utf-8-sig", errors="replace")
        if "/assets/systems/scenario-stress-lab/Multi_Asset_Scenario_Stress_Lab_Full_Manual_v1.3.pdf" not in built_stress or "Full Manual v1.3" not in built_stress:
            raise RuntimeError("Current Stress Lab Full Manual v1.3 link missing")
        for token in ["Recent Completed Monthly Returns", "Core + Dynamic FX", "Adaptive + Dynamic FX"]:
            if token not in built_pds:
                raise RuntimeError(f"built PDS recent-month chart missing token: {token}")

    if require_build:
        audit_built_links(ROOT / "out", probe_external="--probe-external" in sys.argv[1:])

    print("PLATFORM_FULL_REAUDIT_PASS")
    print(f"Research={len(expected_research_slugs)} Systems={len(expected_system_slugs)} Methods=26 / exact registry sets=PASS")
    print("External/new-tab source contract=PASS; rendered arrow scan is in browser QA")

    for stale in [
        "public/methods/80_DATA_RESEARCH_DESIGN/QM021_POINT_IN_TIME_DYNAMIC_UNIVERSE",
        "public/methods/40_PORTFOLIO_METHODS/QM022_CROSS_SECTIONAL_RANKING_TOPK",
    ]:
        if (ROOT / stale).exists():
            raise RuntimeError(f"Stale pre-canonical Equity Alpha Method path must not exist: {stale}")

    print("Methods whole-host first-party navigation=PASS")
    print("PDS current operational platform / four-portfolio summary / current dashboard=PASS")
    print("F2R v2.1 / Chronos-2 architecture-visible / recipe-protected=PASS")
    need("src/app/systems/equity-alpha/page.tsx", "machine learning (ML) ETF selection", "Working Paper (SSRN)", "Cross-Sectional Return-Rank Prediction")
    need("src/app/research/equity-alpha/page.tsx", "machine learning-based primary ETF")
    need("src/app/research/mvar/page.tsx", "supervised machine learning", "Chronos-2 time-series foundation model")
    need("src/app/systems/afi/page.tsx", "supervised machine learning", "rate-conditioned machine learning", "pooled ridge regression", "cross-sectional relative ETF returns", "Treasury yield variables", "Forecast ranks guide selection, not position size")
    need("src/app/systems/equity-alpha/page.tsx", "Ridge and Elastic Net", "Chronos-2 forecasts returns", "Historical results retain the original unweighted regression specification")
    need("src/app/systems/f2r/page.tsx", "Ridge, Elastic Net and XGBoost", "Chronos-2 time-series foundation model", "Weighted rank aggregation")
    need("src/app/systems/pds/page.tsx", "Proximal Policy Optimization (PPO)", "independent point-in-time volatility confirmation", "previous Core definition")
    need("src/app/research/afi/page.tsx", "Supervised learning uses pooled ridge regression", "84 regression columns")
    need("src/app/research/afi/page.tsx", "Seven price ranks and 77 price–yield interactions", "CitationBox", "PaperPathFigure", "paper-annual", "paper-allocations", "paper-costs", "paper-mixed", "paper-models")
    need("src/app/systems/afi/page.tsx", 'className="evidence-table afi-compact-table"', 'aria-label="AFI completed model performance comparison"')
    need("src/data/afiPaperEvidence.ts", "11 December 2026", "289.71", "−13.02", "−20.21", "0.78")
    for fig in ("wealth", "drawdown"):
        svg = need(f"public/assets/research/afi/{fig}-paper.svg", "Vector paths transcribed exactly from the archived paper figure PDF")
        if svg.count("<path ") != 4:
            raise RuntimeError("AFI original-paper figure missing portfolio paths: " + fig)
    # Catch the specific defect missed by the old browser checks: a native
    # unstyled table in a system or paper detail page.
    for section, slugs in (
        ("systems", ("pds", "adaa", "f2r", "rama", "equity-alpha", "afi", "balanced-6040", "scenario-stress-lab")),
        ("research", ("adaa", "protection-patience", "price-macro-decision", "second-opinion-portfolio", "equity-alpha", "momentum-market-regularity", "rama", "mvar", "beyond-average-accuracy", "afi")),
    ):
        for slug in slugs:
            rel = f"src/app/{section}/{slug}/page.tsx"
            for tag in re.findall(r"<table\b[^>]*>", need(rel)):
                if "className" not in tag:
                    raise RuntimeError(f"{rel}: unstyled native detail table")
    print("AFI research evidence and shared table contract=PASS")
    need("src/app/research/adaa/page.tsx", "Current Research Evidence · Strategy Extensions", "Defense First allocation sensitivity")
    need("src/app/systems/pds/page.tsx", "Equity Alpha, Adaptive Fixed Income (AFI) and their Balanced Portfolio operate independently")
    need("src/app/about/page.tsx", "active fixed income strategies, balanced portfolios")
    print("System-page editorial positioning + portfolio architecture taxonomy=PASS")
    print("About research links / shared research-detail hero=PASS")
    if require_build:
        print("Built routes / sitemap / robots=PASS")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
