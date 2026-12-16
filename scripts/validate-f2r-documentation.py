#!/usr/bin/env python3
from __future__ import annotations

import hashlib
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DOC_REL = Path("public/resources/systems/f2r/F2R_System_Documentation_v2.1.pdf")
LEGACY_DOC_REL = Path("public/resources/systems/f2r/F2R_System_Documentation_v1.0.pdf")
DOC_SHA256 = "971337d86361071ba88ce328dbf615e8a862ea199df5cca6b87c710666849cea"
REVISED_DOC_REL = Path("public/resources/systems/f2r/MVAR_System_Documentation_v3.0.pdf")
REVISED_DOC_SHA256 = "06a1d3dc7460b3d4b46529799c7d0995fb0f8d82e1ccaffd50356b8ca488c03f"
CURRENT_DOC_REL = Path("public/resources/systems/f2r/MVAR_System_Documentation_v3.1.pdf")
CURRENT_DOC_SHA256 = "b1c68ba7299d95db66de9f214691e11eb0f5095f8f0fd110e2b149bd972450a4"
PAGE_REL = Path("src/app/systems/f2r/page.tsx")
METHODS_REL = Path("src/data/methods.ts")


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for block in iter(lambda: f.read(1024 * 1024), b""):
            h.update(block)
    return h.hexdigest()


def require_file(path: Path, label: str) -> None:
    if not path.is_file():
        raise RuntimeError(f"missing {label}: {path.relative_to(ROOT)}")


def main() -> int:
    require_build = "--require-build" in sys.argv[1:]
    page = ROOT / PAGE_REL
    methods = ROOT / METHODS_REL
    doc = ROOT / DOC_REL
    legacy_doc = ROOT / LEGACY_DOC_REL
    require_file(page, "F2R System page")
    require_file(methods, "Methods registry")
    require_file(doc, "F2R System Documentation v2.1 PDF")
    revised = ROOT / REVISED_DOC_REL
    require_file(revised, "MVAR System Documentation v3.0 PDF")
    if revised.read_bytes()[:5] != b"%PDF-" or sha256(revised) != REVISED_DOC_SHA256:
        raise RuntimeError("MVAR System Documentation v3.0 hash mismatch")
    current = ROOT / CURRENT_DOC_REL
    require_file(current, "MVAR System Documentation v3.1 PDF")
    if current.read_bytes()[:5] != b"%PDF-" or sha256(current) != CURRENT_DOC_SHA256:
        raise RuntimeError("MVAR System Documentation v3.1 hash mismatch")
    if legacy_doc.exists():
        raise RuntimeError("legacy F2R System Documentation v1.0 remains publicly addressable")

    registry = (ROOT / "src/data/systems.ts").read_text(encoding="utf-8-sig", errors="strict")
    block = registry.split("export const mvarSystemDocumentation = {", 1)[1].split("} as const;", 1)[0]
    expected_href = "/" + CURRENT_DOC_REL.relative_to("public").as_posix()
    if f'href: "{expected_href}"' not in block or 'title: "System Documentation (v3.1)"' not in block:
        raise RuntimeError("Current MVAR documentation registry does not match the verified PDF identity")
    if "systemDocumentation: mvarSystemDocumentation.href," not in registry:
        raise RuntimeError("MVAR system registry does not use the shared current document")
    page_text = page.read_text(encoding="utf-8-sig", errors="strict")
    for token in [
        "/resources/systems/f2r/F2R_System_Documentation_v2.1.pdf",
        "Previous System Documentation (v2.1) ↗",
        "/resources/systems/f2r/MVAR_System_Documentation_v3.0.pdf",
        "Previous System Documentation (v3.0) ↗",
        "href={mvarSystemDocumentation.href}",
        "{mvarSystemDocumentation.title} ↗",
        "Multi-View Asset Rotation (MVAR)",
        "Chronos-2",
        "Pretrained time-series model",
        "Rank-Based Forecast Combination",
        "Public disclosure names the forecasting technologies and the decision architecture.",
        'target="_blank"',
        'rel="noopener noreferrer"',
    ]:
        if token not in page_text:
            raise RuntimeError(f"F2R page missing documentation/current-architecture contract token: {token}")

    for forbidden in (
        "/resources/systems/f2r/F2R_System_Documentation_v1.0.pdf",
        "252-session",
        "C3_REX_SCORE_CHRONOS20",
        "C3_REX",
    ):
        if forbidden in page_text:
            raise RuntimeError(f"F2R page contains retired/recipe-sensitive token: {forbidden}")

    methods_text = methods.read_text(encoding="utf-8-sig", errors="strict")
    qm002_required_tokens = (
        "QM002",
        "MVAR's conventional supervised models",
        "Chronos-2",
        "separate inference path",
    )
    missing_qm002 = [token for token in qm002_required_tokens if token not in methods_text]
    if missing_qm002:
        raise RuntimeError(
            "F2R QM002 system context is not aligned to the current heterogeneous architecture; "
            f"missing tokens: {', '.join(missing_qm002)}"
        )
    stale_qm002 = "with rolling windows retained as a methodological comparison rather than the live default"
    if stale_qm002 in methods_text:
        raise RuntimeError("stale pre-Chronos F2R QM002 system context remains")

    if doc.read_bytes()[:5] != b"%PDF-":
        raise RuntimeError("F2R System Documentation v2.1 does not have a PDF signature")
    if sha256(doc) != DOC_SHA256:
        raise RuntimeError("F2R System Documentation v2.1 PDF hash mismatch")

    if require_build:
        built = ROOT / "out/resources/systems/f2r/F2R_System_Documentation_v2.1.pdf"
        require_file(built, "built F2R System Documentation v2.1 PDF")
        if built.read_bytes()[:5] != b"%PDF-" or sha256(built) != DOC_SHA256:
            raise RuntimeError("built F2R System Documentation v2.1 PDF mismatch")
        revised_built = ROOT / "out/resources/systems/f2r/MVAR_System_Documentation_v3.0.pdf"
        require_file(revised_built, "built MVAR System Documentation v3.0 PDF")
        if sha256(revised_built) != REVISED_DOC_SHA256:
            raise RuntimeError("built MVAR System Documentation v3.0 hash mismatch")
        current_built = ROOT / "out/resources/systems/f2r/MVAR_System_Documentation_v3.1.pdf"
        require_file(current_built, "built MVAR System Documentation v3.1 PDF")
        if sha256(current_built) != CURRENT_DOC_SHA256:
            raise RuntimeError("built MVAR System Documentation v3.1 hash mismatch")
        legacy_built = ROOT / "out/resources/systems/f2r/F2R_System_Documentation_v1.0.pdf"
        if legacy_built.exists():
            raise RuntimeError("legacy built F2R System Documentation v1.0 remains")
        built_page = ROOT / "out/systems/f2r/index.html"
        require_file(built_page, "built F2R System page")
        html = built_page.read_text(encoding="utf-8-sig", errors="replace")
        if "/resources/systems/f2r/MVAR_System_Documentation_v3.1.pdf" not in html or "System Documentation (v3.1)" not in html:
            raise RuntimeError("built MVAR System page is missing current v3.1 documentation")
        if "/resources/systems/f2r/MVAR_System_Documentation_v3.0.pdf" not in html or "Previous System Documentation (v3.0)" not in html:
            raise RuntimeError("built MVAR System page is missing historical v3.0 documentation")
        if "/resources/systems/f2r/F2R_System_Documentation_v2.1.pdf" not in html or "System Documentation" not in html:
            raise RuntimeError("built F2R System page is missing the v2.1 documentation link")
        if "Multi-View Asset Rotation" not in html:
            raise RuntimeError("built MVAR system identity missing")
        if "/resources/systems/f2r/F2R_System_Documentation_v1.0.pdf" in html:
            raise RuntimeError("built F2R System page still links retired v1.0 documentation")

    print("F2R_DOCUMENTATION_PLATFORM_GATE_PASS")
    print("Architecture=heterogeneous conventional-ML + Chronos-2 / recipe-protected")
    print(f"PDF SHA256={DOC_SHA256}")
    if require_build:
        print("Built F2R page/resource=PASS")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
