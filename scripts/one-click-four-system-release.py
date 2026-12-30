#!/usr/bin/env python3
"""Stage one Git-tree-only four-system review PR and (with explicit consent)
promote via the existing Pages workflow. No financial compute or rights issuance.
"""
import argparse
import base64
import hashlib
import os
from pathlib import Path
import tempfile
import json
import re
import subprocess
import sys
import time
from paired_core_admission import (admit as admit_paired_core, f2r_ready_market_floor,
                                   f2r_completed_evidence, check_f2r_evidence_transition,
                                   f2r_check_bounded_same_cutoff_revision, F2R_PROJECTED_AUTHORITY)

HOST="slackquant80/slackquant-research"
F2R="slackquant80/f2r-forecast-to-rank-allocation"
F2R_SOURCE="src/dashboard/public_data/f2r_public_state.json"
F2R_TARGET="public/data/systems/f2r/public_state.json"
F2R_EVIDENCE="public/data/systems/f2r/live_evidence.json"
RAMA_TARGET="public/assets/systems/rama/index.html"
RAMA_RECEIVER="scripts/sync-rama-public-candidate.py"
STRESS="slackquant80/multi-asset-scenario-stress-lab"
STRESS_TARGET="public/data/systems/scenario-stress-lab/live_evidence.json"
EQUITY="public/dashboards/equity-alpha/"
EQUITY_PATHS={EQUITY+x for x in ("index.html","assets/app.js","assets/holdings-view.js",
 "assets/styles.css","data/dashboard_data.js","data/live_overlay.js",
 "exports/Global_Equity_Alpha_Full_History.xlsx")}
HEX40=re.compile(r"^[a-f0-9]{40}$")
MARKER="SLACKQUANT_ONE_PAGES_FOUR_SYSTEM_V1"

class Hold(Exception): pass

def _utf8_output(raw, operation):
    """Never let Windows cp949/locale decode GitHub's UTF-8 CLI output.

    subprocess's implicit Windows text decoder can fail inside its reader
    thread and return stdout=None, even when gh itself succeeded.
    """
    if not isinstance(raw, bytes):
        raise Hold(operation + "_OUTPUT_NOT_BYTES")
    try:
        return raw.decode("utf-8-sig", errors="strict")
    except UnicodeError as exc:
        raise Hold(operation + "_UTF8_DECODE_HOLD") from exc


def _gh_once(path, method="GET", data=None):
    cmd=["gh","api","--method",method,path]
    if data is not None: cmd+=["--input","-"]
    stdin = (json.dumps(data, ensure_ascii=False).encode("utf-8")
             if data is not None else None)
    try:
        # Bytes mode is mandatory. Avoid implicit cp949 in all IO threads.
        p=subprocess.run(cmd, input=stdin, capture_output=True,
                         text=False,timeout=60,check=False)
    except (OSError,subprocess.TimeoutExpired) as exc:
        raise Hold("GITHUB_CLI_UNAVAILABLE") from exc
    if p.returncode:
        err = p.stderr.decode("utf-8", errors="replace") if isinstance(p.stderr,bytes) else ""
        raise Hold("GITHUB_API_HOLD "+path+" "+err[-160:])
    output=_utf8_output(p.stdout,"GITHUB_API")
    if not output.strip():
        return {}
    try:
        return json.loads(output)
    except ValueError as exc:
        raise Hold("GITHUB_API_INVALID_JSON_HOLD "+path) from exc

def _transient_read_failure(exc):
    """Recognize only bounded network/read failures, including Windows gh."""
    phrases = ("tls handshake timeout", "i/o timeout", "connection reset",
               "connection timed out", "temporary failure", "unexpected eof",
               "context deadline exceeded", "502 bad gateway",
               "503 service unavailable", "504 gateway timeout",
               "connected party did not properly respond",
               "connected host has failed to respond")
    while exc is not None:
        if isinstance(exc, (subprocess.TimeoutExpired, TimeoutError, ConnectionError)):
            return True
        if any(p in str(exc).lower() for p in phrases):
            return True
        exc = getattr(exc, "__cause__", None)
    return False


def gh(path, method="GET", data=None):
    """Bound transient read retries; never blindly replay a mutation."""
    retries = 3 if method == "GET" and data is None else 0
    for attempt in range(retries + 1):
        try:
            return _gh_once(path, method, data)
        except Hold as exc:
            if attempt == retries or not _transient_read_failure(exc):
                raise
            print("GITHUB_READ_RETRY " + str(attempt + 1), flush=True)
            time.sleep(2 * (2 ** attempt))


def pull(repo,number): return gh(f"repos/{repo}/pulls/{number}")

def files(repo,number):
    result=[]
    for page in range(1,11):
        part=gh(f"repos/{repo}/pulls/{number}/files?per_page=100&page={page}")
        result+=list(x["filename"] for x in part)
        if len(part)<100: return result
    raise Hold("PR_CHANGED_FILE_LIST_TRUNCATED")

def tree(repo,commit):
    if not HEX40.fullmatch(commit): raise Hold("INVALID_SOURCE_COMMIT_SHA")
    c=gh(f"repos/{repo}/git/commits/{commit}")
    obj=gh(f"repos/{repo}/git/trees/{c['tree']['sha']}?recursive=1")
    if obj.get("truncated"): raise Hold("SOURCE_TREE_TRUNCATED")
    return {x["path"]:x["sha"] for x in obj["tree"] if x["type"]=="blob"}

def open_pulls():
    result=gh(f"repos/{HOST}/pulls?state=open&per_page=100")
    if len(result)==100: raise Hold("OPEN_PR_CENSUS_TRUNCATED")
    return result


# A historic reviewed financial PR may be based on a slightly older main.
# Only approved SOURCE-ONLY coordinator updates may advance the shared base;
# all financial/site changes force a fresh review rather than a guessed rebase.
SOURCE_ONLY_MAIN_CHANGES={
    ".github/workflows/deploy-pages.yml",
    "scripts/four-system-release-readiness.py",
    "scripts/one-click-four-system-release.py",
    "scripts/test-one-click-four-system-release.py",
    "scripts/test-four-system-release-readiness.py",
    "scripts/sync-f2r-static-state.py",
    # Reviewed source-only standing policy + receiver verification updates.
    "scripts/equity-standing-publication-policy.json",
    "scripts/test-equity-standing-policy.py",
    "scripts/verify_equity_intake_release.py",
    "scripts/sync-rama-public-candidate.py",
}
def source_base_compatible(source_base,current_main,source_paths):
    if source_base==current_main: return True
    if not HEX40.fullmatch(source_base) or not HEX40.fullmatch(current_main):
        raise Hold("SOURCE_BASE_SHA_INVALID")
    delta=gh(f"repos/{HOST}/compare/{source_base}...{current_main}")
    if (delta.get("behind_by")!=0 or delta.get("status")!="ahead" or
        delta.get("too_large") is True):
        raise Hold("SOURCE_PR_BASE_NOT_ANCESTOR_OF_MAIN")
    changed={x["filename"] for x in delta.get("files",[])}
    if not changed or not changed.issubset(SOURCE_ONLY_MAIN_CHANGES) or \
       changed.intersection(source_paths):
        raise Hold("MATERIAL_MAIN_CHANGE_SINCE_SOURCE_REVIEW")
    return True


def pinned_public_file(repo, path, commit):
    """Require exact Git blob identity, never a mutable working-tree file."""
    item=gh(f"repos/{repo}/contents/{path}?ref={commit}")
    if not HEX40.fullmatch(item.get("sha","")):
        raise Hold("SOURCE_OWNED_PUBLIC_FILE_PIN_UNAVAILABLE: "+path)
    # Derived RAMA history will eventually exceed the Contents API's 1 MB
    # inline payload limit. Preserve exact Git blob identity, not a download URL.
    payload=item if item.get("encoding")=="base64" else gh(f"repos/{repo}/git/blobs/{item['sha']}")
    if payload.get("encoding")!="base64":
        raise Hold("SOURCE_OWNED_PUBLIC_FILE_PIN_UNAVAILABLE: "+path)
    data=base64.b64decode(payload["content"])
    actual=hashlib.sha1(b"blob "+str(len(data)).encode()+b"\x00"+data).hexdigest()
    if actual!=item["sha"]:
        raise Hold("SOURCE_OWNED_PUBLIC_GIT_BLOB_MISMATCH: "+path)
    return data


def f2r_rollover_evidence(raw, prior_state, prior_evidence):
    """Project changed source-reviewed completed evidence atomically, including bounded same-cutoff revisions."""
    try:
        data=json.loads(raw)
        previous=json.loads(prior_state)
        evidence=json.loads(prior_evidence)
        old_cut=previous["completed_performance"]["support_end"]
        new_cut=data["completed_performance"]["support_end"]
        if evidence["completedThrough"]!=old_cut:
            raise ValueError("F2R_PRIOR_EVIDENCE_CLOCK")
        if new_cut==old_cut:
            if data['completed_performance']==previous['completed_performance']:
                return prior_evidence
            if evidence.get('sourceAuthority')!=F2R_PROJECTED_AUTHORITY:
                raise ValueError("F2R_SAME_CUTOFF_EVIDENCE_REVIEW_REQUIRED")
            f2r_check_bounded_same_cutoff_revision(previous,data)
        payload=f2r_completed_evidence(data,evidence)
        if payload==evidence:
            return prior_evidence
        return (json.dumps(payload,ensure_ascii=False,indent=2)+"\n").encode("utf-8")
    except (KeyError,ValueError,TypeError,UnicodeError) as exc:
        raise Hold("F2R_COMPLETED_EVIDENCE_HOLD: "+str(exc)) from exc


def validated_f2r_bytes(raw, platform_main):
    """Run the canonical sync-f2r-static-state.py --check and --write offline.
    Temp directory only. Retain source exact bytes for Pages postdeploy parity.
    """
    script="scripts/sync-f2r-static-state.py"
    state=F2R_TARGET
    evidence=F2R_EVIDENCE
    with tempfile.TemporaryDirectory(prefix="sq_f2r_release_") as work:
        root=Path(work)
        for name in (script,state,evidence):
            target=root/name
            target.parent.mkdir(parents=True,exist_ok=True)
            target.write_bytes(pinned_public_file(HOST,name,platform_main))
        (root/evidence).write_bytes(f2r_rollover_evidence(raw,(root/state).read_bytes(),(root/evidence).read_bytes()))
        approved=root/"source-approved-f2r-public-state.json"
        approved.write_bytes(raw)
        for action in ("--check","--write"):
            try:
                result=subprocess.run([sys.executable,str(root/script),"--source",
                     str(approved),action],capture_output=True,text=False,
                     cwd=root,timeout=35,check=False)
            except (OSError,subprocess.TimeoutExpired) as exc:
                raise Hold("F2R_OFFICIAL_SOURCE_SYNC_UNAVAILABLE") from exc
            if result.returncode:
                # Failure diagnostics are best effort; never skip failing validation.
                details=(result.stderr or result.stdout or b"")
                reason=details.decode("utf-8",errors="replace") if isinstance(details,bytes) else ""
                raise Hold("F2R_OFFICIAL_"+action[2:].upper()+"_HOLD: "+reason[-220:])
        output=(root/state).read_bytes()
        if output!=raw:
            raise Hold("F2R_OFFICIAL_OUTPUT_DIFFERS_FROM_APPROVED_SOURCE_BYTES")
        return output



def pinned_git_blob_bytes(repo, sha):
    if not HEX40.fullmatch(sha):
        raise Hold("PUBLIC_CANDIDATE_BLOB_SHA_INVALID")
    item=gh(f"repos/{repo}/git/blobs/{sha}")
    if item.get("encoding")!="base64" or item.get("sha")!=sha:
        raise Hold("PUBLIC_CANDIDATE_GIT_BLOB_UNAVAILABLE")
    raw=base64.b64decode(item["content"])
    if hashlib.sha1(b"blob "+str(len(raw)).encode()+b"\x00"+raw).hexdigest()!=sha:
        raise Hold("PUBLIC_CANDIDATE_GIT_BLOB_CHANGED")
    return raw


def assert_common_market_clock(pds_tree, eq_tree, f2r_bytes, *, require_equity=True):
    """Fail before PR creation when source-owned approved snapshots have stale clocks."""
    pds_path="public/data/systems/pds/PDS_PUBLIC_BINDING_RECEIPT.json"
    pds_mark_path="public/assets/systems/pds/PDS_PUBLIC_DASHBOARD_RECEIPT.json"
    equity_path=EQUITY+"data/live_overlay.js"
    if (pds_path not in pds_tree or pds_mark_path not in pds_tree
        or (require_equity and equity_path not in eq_tree)):
        raise Hold("REQUIRED_DATED_PUBLIC_RECEIPT_MISSING")
    try:
        pds=json.loads(pinned_git_blob_bytes(HOST,pds_tree[pds_path]))
        pds_mark=json.loads(pinned_git_blob_bytes(HOST,pds_tree[pds_mark_path]))
        f2r=json.loads(f2r_bytes)
        equity_clocks={}
        if require_equity:
            ea=pinned_git_blob_bytes(HOST,eq_tree[equity_path]).decode("utf-8-sig").strip()
            match=re.fullmatch(r"window\.EA_LIVE_OVERLAY\s*=\s*(\{.*\})\s*;",ea,re.S)
            if not match: raise Hold("EQUITY_PUBLIC_OVERLAY_INVALID")
            equity=json.loads(match.group(1))
            if equity.get("meta",{}).get("benchmark")!="ACWI":
                raise Hold("EQUITY_PUBLIC_BENCHMARK_INVALID")
            equity_clocks={"EQUITY":equity["meta"]["marketDataThrough"]}
        if (pds.get("status")!="PDS_SLACKQUANT_PUBLIC_BINDING_PASS"
            or pds_mark.get("status")!="PASS"):
            raise Hold("PDS_SOURCE_RECEIPTS_NOT_PASS")
        mtd=f2r["live_state"]["current_mtd"]
        preview=f2r["live_state"]["preview"]
        if mtd.get("available") is preview.get("available") is False:
            f2r_clocks={"F2R_COMPLETED": f2r_ready_market_floor(f2r)}
        elif mtd.get("available") and preview.get("available"):
            f2r_clocks={"F2R_MTD":mtd["as_of_date"],"F2R_PREVIEW":preview["market_cutoff_date"]}
        else:
            raise Hold("F2R_CURRENT_OR_PREVIEW_NOT_AVAILABLE")
        # PDS public_as_of_date is the KST PUBLICATION DATE (2026-11-11),
        # NOT the last completed NYSE close. Its immutable source-owned
        # dashboard receipt official_mark_through is the MARKET CLOCK (11-10).
        clocks={"PDS":pds_mark["official_mark_through"],
                "PDS_PUBLIC_AS_OF":pds["public_as_of_date"],
                **f2r_clocks,**equity_clocks}
        for name, value in clocks.items():
            if not isinstance(value,str) or not re.fullmatch(
                    r"20\d{2}-\d{2}-\d{2}",value):
                raise Hold("PUBLIC_SOURCE_CLOCK_INVALID_"+name)
        floor=clocks["PDS"]
        if clocks["PDS_PUBLIC_AS_OF"] < floor:
            raise Hold("PDS_PUBLICATION_DATE_PRECEDES_SOURCE_MARK")
        for name in (*f2r_clocks,*(("EQUITY",) if require_equity else ())):
            if clocks[name]<floor:
                raise Hold("PUBLIC_SOURCE_STALE_"+name+"_BELOW_PDS_"+floor)
    except (KeyError,ValueError,UnicodeError,TypeError) as exc:
        raise Hold("PUBLIC_SOURCE_CLOCK_PARSE_HOLD") from exc
    return clocks



# These are the ONLY public paths the multi-system release may overlay.
PDS_MARK="public/assets/systems/pds/PDS_PUBLIC_DASHBOARD_RECEIPT.json"
PDS_BINDING="public/data/systems/pds/PDS_PUBLIC_BINDING_RECEIPT.json"
ADAA_SNAPSHOT="public/assets/systems/adaa/snapshot.js"
EQUITY_OVERLAY=EQUITY+"data/live_overlay.js"


def _review_kind(title):
    """Categorize source-owned staged artifacts, never historical PR numbers."""
    if title.startswith("Review PDS hosted intake:"):
        return ("pds",)
    if title.startswith("ADAA ") and "Thin source candidate" in title:
        return ("adaa",)
    if title.startswith("Combined PDS + ADAA "):
        return ("pds","adaa")
    if title.startswith("Review Equity Alpha seven-file hosted candidate:"):
        return ("equity",)
    return ()


def _market_clock_from_blob(path, blob):
    if path == PDS_MARK:
        data=json.loads(pinned_git_blob_bytes(HOST,blob))
        if data.get("status")!="PASS":
            raise Hold("PDS_REVIEW_RECEIPT_NOT_PASS")
        return data.get("official_mark_through","")
    if path == ADAA_SNAPSHOT:
        raw=pinned_git_blob_bytes(HOST,blob).decode("utf-8-sig").strip()
        matched=re.fullmatch(r"window\.ADAA_SNAPSHOT\s*=\s*(\{.*\})\s*;",raw,re.S)
        if not matched:
            raise Hold("ADAA_REVIEW_SNAPSHOT_UNREADABLE")
        obj=json.loads(matched.group(1))
        meta=obj.get("snapshot_meta",{})
        if (meta.get("validation_status")!="PASS_RAW_PARITY" or
            meta.get("canonical_calculation_source")!="CANONICAL_ADAA_CALCULATION_AUTHORITY" or
            meta.get("final_decision_asset_count")!=(19 if meta.get("portfolio_version_lineage",{}).get("contract")=="SLACKQUANT_SHARED_CORE_LINEAGE_V3" else 18)):
            raise Hold("ADAA_REVIEW_SOURCE_PARITY_HOLD")
        return meta.get("market_data_through","")
    if path == EQUITY_OVERLAY:
        data=pinned_git_blob_bytes(HOST,blob).decode("utf-8-sig").strip()
        matched=re.fullmatch(r"window\.EA_LIVE_OVERLAY\s*=\s*(\{.*\})\s*;",data,re.S)
        if not matched:
            raise Hold("EQUITY_REVIEW_OVERLAY_UNREADABLE")
        obj=json.loads(matched.group(1))
        if obj.get("meta",{}).get("benchmark")!="ACWI":
            raise Hold("EQUITY_REVIEW_BENCHMARK_HOLD")
        return obj["meta"].get("marketDataThrough","")
    raise Hold("UNRECOGNIZED_MARKET_CLOCK_FILE")


def _accepted_review_paths(kind, changed):
    if not changed:
        return False
    if kind=="pds":
        return (PDS_MARK in changed and PDS_BINDING in changed and
                all(x.startswith(("public/data/systems/pds/",
                                  "public/assets/systems/pds/",
                                  "src/app/systems/pds/",
                                  "src/data/pds")) for x in changed))
    if kind=="adaa":
        return ADAA_SNAPSHOT in changed and all(
            x.startswith("public/assets/systems/adaa/") or
            x=="public/data/systems/adaa/live_evidence.json" for x in changed)
    if kind=="equity":
        return EQUITY_OVERLAY in changed and set(changed).issubset(EQUITY_PATHS)
    return False


def _review_public_snapshot(kind, pr, current):
    """Source PR is an exact allowlisted overlay, not its full historical tree.

    An old open PR whose file blobs are ALREADY on main is inert, regardless
    of how many new releases occurred since its original PR base.
    A materially conflicting source-base target is never silently overwritten.
    """
    if pr.get("state")!="open" or pr["base"].get("ref")!="main":
        raise Hold("SOURCE_REVIEW_NOT_OPEN_ON_MAIN")
    if kind in ("pds","adaa") and (pr.get("user") or {}).get("login")!="github-actions[bot]":
        # Existing source-owned receivers create these reviews, not arbitrary
        # manually titled PRs. Never promote unknown HTML or portfolio data.
        return None
    modified=gh(f"repos/{HOST}/pulls/{pr['number']}/files?per_page=100")
    if len(modified)>=100:
        raise Hold("SOURCE_REVIEW_FILE_LIST_TRUNCATED")
    paths={f["filename"] for f in modified
           if f.get("status") in ("modified","added")}
    if len(paths)!=len(modified):
        return None
    # A source-owned paired PR carries both systems in one immutable head.
    # Validate the entire union before partitioning for the existing selector.
    paired=_review_kind(pr.get("title",""))==("pds","adaa")
    if paired:
        ap={x for x in paths if x.startswith("public/assets/systems/adaa/") or
            x=="public/data/systems/adaa/live_evidence.json"}
        pp=paths-ap
        if (kind not in ("pds","adaa") or
            not _accepted_review_paths("pds",pp) or not _accepted_review_paths("adaa",ap)):
            return None
        all_paths=paths
        paths=pp if kind=="pds" else ap
    else:
        if not _accepted_review_paths(kind,paths):
            return None
        all_paths=paths
    proposed=tree(HOST,pr["head"]["sha"])
    if any(x not in proposed for x in all_paths):
        raise Hold("SOURCE_REVIEW_DELETED_BLOB_HOLD")
    if paired:
        # Reuse the exact existing V2 gate, not a new admission decision.
        import paired_core_admission as pair_gate
        merged={**current,**{x:proposed[x] for x in all_paths}}
        state=pair_gate.read_state(merged,lambda blob:pinned_git_blob_bytes(HOST,blob))
        if state.get("lineage") is None or state["lineage"].get("contract")!="SLACKQUANT_SHARED_CORE_LINEAGE_V2":
            raise Hold("SOURCE_PAIRED_V2_LINEAGE_REQUIRED")
    desired={x:proposed[x] for x in paths}
    # Keep the admitted #184 reader against the identified older source
    # renderer. This exact presentation-only compatibility rule does not
    # override a new source renderer or any source-owned financial bytes.
    app=EQUITY+"assets/app.js"
    if (kind=="equity" and desired.get(app)=="c45664626b76e286782dbc1021786de140cb2822"
            and current.get(app)=="0cf8543d64671e015408cd6247a8c3a8ea99c6b7"):
        desired[app]=current[app]
    # Dec 4 regression: an older open intake can still contain the two
    # pre-#230 reader blobs, even after the source producer was corrected.
    # Keep only the exact admitted presentation successors; never substitute
    # unfamiliar reader bytes or any financial data/exports.
    if kind=="equity":
        for path,legacy,admitted in (
            (EQUITY+"assets/holdings-view.js",
             "2bb4eb12f865e3edf32f56bacd76404c64e2dd82","70ff25d26e880a1da87421c4dd725a132fb97491"),
            (EQUITY+"assets/styles.css",
             "51d0a4d7e811cb7ff19adb4c21bcbcc4eb857321","7e6d38ba40f31c4f80d9ba816f2a799b77ca9a88"),
        ):
            if desired.get(path)==legacy and current.get(path)==admitted:
                desired[path]=admitted
    delta={x:v for x,v in desired.items() if current.get(x)!=v}
    if not delta:
        return None
    stamp_path={"pds":PDS_MARK,"adaa":ADAA_SNAPSHOT,
                "equity":EQUITY_OVERLAY}.get(kind)
    if stamp_path:
        incoming=_market_clock_from_blob(stamp_path,desired[stamp_path])
        existing=_market_clock_from_blob(stamp_path,current[stamp_path])
        if not re.fullmatch(r"20\d{2}-\d{2}-\d{2}",incoming):
            raise Hold("SOURCE_REVIEW_MARKET_CLOCK_INVALID")
        if incoming<existing:
            # Old unmerged draft from a previous period is not a new candidate.
            return None
    else:
        incoming=""
    # A PR based on an earlier publication is acceptable only if none of
    # the files it proposes to CHANGE were modified since its own base.
    source_base=tree(HOST,pr["base"]["sha"])
    for path in delta:
        if current.get(path)!=source_base.get(path):
            if kind=="adaa" or (kind in ("pds","equity") and incoming<=existing):
                # A superseded open review with the same/older MARKET clock
                # cannot override newly published blobs. Historical PRs #69,
                # #73, #83 must not block validated current PDS PR #91.
                # A genuinely later-clock review with changed target stays HOLD.
                return None
            raise Hold("SOURCE_REVIEW_TARGET_CHANGED_SINCE_BASE: "+path)
    if kind=="equity":
        if (pr.get("user") or {}).get("login")!="github-actions[bot]" or \
           "Exact source prerelease:" not in (pr.get("body") or "") or \
           "ZIP SHA256:" not in (pr.get("body") or ""):
            raise Hold("EQUITY_REVIEW_INTAKE_PROVENANCE_HOLD")
    return {"pr":pr["number"],"head":pr["head"]["sha"],
            "clock":incoming,"delta":delta,"paths":sorted(paths),
            "created_at":pr.get("created_at") or ""}


def reviewed_overlay(kind, current, reviews):
    """Use current source-owned vintage, never combine distinct same-close data.

    PDS/ADAA bot reviews are full snapshots. Repeated owner refreshes can
    legitimately re-vintage Yahoo adjusted closes during the same session.
    Supersede earlier bot-created source reviews ONLY at the same dated
    market close, with the same reviewed path set and source provenance;
    retain old PRs as unmerged evidence. Equity rights remain stricter.
    """
    choices=[]
    for item in reviews:
        if kind not in _review_kind(item.get("title","")):
            continue
        pr=pull(HOST,item["number"])
        review=_review_public_snapshot(kind,pr,current)
        if review:
            choices.append(review)
    if not choices:
        return {},[]
    newest=max(x["clock"] for x in choices)
    fresh=[x for x in choices if x["clock"]==newest]
    if len(fresh)>1 and kind in ("pds","adaa"):
        paths={tuple(x["paths"]) for x in fresh}
        if len(paths)!=1:
            raise Hold("SOURCE_REVIEW_SUPERSESSION_PATH_SET_CHANGED_"+kind.upper())
        # GitHub PR timestamps are server-owned; PR number is a stable tie-breaker.
        # Never mix rows/receipts from different immutable source revisions.
        chosen=max(fresh,key=lambda x:(x["created_at"],x["pr"]))
        return dict(chosen["delta"]),[{"pr":chosen["pr"],"head":chosen["head"],
            "superseded_prs":sorted(x["pr"] for x in fresh if x is not chosen)}]
    combined={}
    for x in fresh:
        for path,sha in x["delta"].items():
            if path in combined and combined[path]!=sha:
                raise Hold("CONFLICTING_CURRENT_REVIEW_CANDIDATES: "+path)
            combined[path]=sha
    # Older candidates for the same asset at earlier dates are ignored only
    # when they cannot replace current data with an obsolete market snapshot.
    if kind=="equity" and any(x["delta"]!=fresh[0]["delta"] for x in fresh):
        raise Hold("MULTIPLE_EQUITY_CANDIDATES_NOT_IDENTICAL")
    return combined,[{"pr":x["pr"],"head":x["head"]} for x in fresh]


def latest_merged_f2r_source(main_blob):
    """Source main must be linked to a merged, reviewed F2R public-state PR.

    Existing approved bytes can be reused without a new PR. For new bytes,
    require source-owner PR history; never accept arbitrary unreviewed main.
    """
    recent=gh(f"repos/{F2R}/pulls?state=closed&per_page=100")
    if len(recent)>=100:
        raise Hold("F2R_MERGED_REVIEW_CENSUS_TRUNCATED")
    for item in recent:
        if not item.get("merged_at"):
            continue
        number=item["number"]
        if F2R_SOURCE not in files(F2R,number):
            continue
        proposed=tree(F2R,item["head"]["sha"])
        if proposed.get(F2R_SOURCE)==main_blob:
            return number
    raise Hold("F2R_LATEST_SOURCE_PUBLIC_STATE_NOT_APPROVED")



# Only the existing source-owner bot intake and its exact independent CI may
# advance F2R main under the operator's explicit routine release confirmation.
F2R_REVIEW_FILES={F2R_SOURCE,"release_manifest.json",
                  "src/dashboard/static/release_identity.json"}

def f2r_market_floor(raw):
    try:
        state=json.loads(raw)
        live=state["live_state"]
        mtd=live["current_mtd"]
        preview=live["preview"]
        if mtd["available"] is preview["available"] is False:
            return f2r_ready_market_floor(state)
        dates=(mtd["as_of_date"],preview["market_cutoff_date"])
        if not mtd["available"] or not preview["available"]:
            return ""
        if not all(isinstance(d,str) and re.fullmatch(r"20\d{2}-\d{2}-\d{2}",d)
                   for d in dates):
            raise ValueError("invalid F2R clock")
        return min(dates)
    except (KeyError,ValueError,TypeError) as exc:
        raise Hold("F2R_SOURCE_CLOCK_PARSE_HOLD") from exc

def f2r_exact_independent_ci(head, branch):
    response=gh(f"repos/{F2R}/actions/workflows/f2r-public-review.yml/runs"
                f"?event=workflow_dispatch&head_sha={head}&per_page=100")
    runs=response.get("workflow_runs",[])
    if len(runs)>=100 or response.get("total_count",0)>len(runs):
        raise Hold("F2R_INDEPENDENT_CI_CENSUS_TRUNCATED")
    exact=[x for x in runs if x.get("head_sha")==head
           and x.get("head_branch")==branch
           and x.get("event")=="workflow_dispatch"
           and x.get("path")==".github/workflows/f2r-public-review.yml"
           and (x.get("actor") or {}).get("login")=="github-actions[bot]"]
    if not exact:
        return False
    if any(x.get("status")!="completed" for x in exact):
        return False
    latest=max(exact,key=lambda x:(x.get("run_number",0),x.get("run_attempt",0)))
    if latest.get("conclusion")!="success":
        raise Hold("F2R_INDEPENDENT_CI_FAILED")
    jobs=gh(f"repos/{F2R}/actions/runs/{latest['id']}/jobs?filter=latest&per_page=100")
    rows=jobs.get("jobs",[])
    if len(rows)>=100 or jobs.get("total_count",0)>len(rows):
        raise Hold("F2R_INDEPENDENT_JOB_CENSUS_TRUNCATED")
    verified=[j for j in rows if j.get("name")=="frozen-release"
              and j.get("head_sha")==head and j.get("conclusion")=="success"
              and any(s.get("name")=="If release files change, require exact live-identity and accounting contract"
                      and s.get("conclusion")=="success" for s in j.get("steps",[]))]
    if len(verified)!=1:
        raise Hold("F2R_STRICT_RELEASE_JOB_NOT_VERIFIED")
    return True

def ready_f2r_source(args, platform_main, required, deadline):
    """Read-only unless a standing, dated, verified source release needs promotion."""
    while True:
        source_main=gh(f"repos/{F2R}/git/ref/heads/main")["object"]["sha"]
        raw=pinned_public_file(F2R,F2R_SOURCE,source_main)
        if f2r_market_floor(raw)>=required:
            return source_main
        if not (getattr(args,"stage",False) and getattr(args,"publish",False)
                and getattr(args,"standing_operator_consent",False)
                and getattr(args,"expected_market_close","")):
            return source_main
        assert_standing_operator_authority()
        reviews=gh(f"repos/{F2R}/pulls?state=open&per_page=100")
        if len(reviews)>=100:
            raise Hold("F2R_OPEN_PR_CENSUS_TRUNCATED")
        current=[]
        for item in reviews:
            if not item.get("title","").startswith("Review F2R frozen public intake:"):
                continue
            pr=pull(F2R,item["number"])
            if ((pr.get("user") or {}).get("login")!="github-actions[bot]"
                or pr.get("state")!="open" or pr["base"]["ref"]!="main"
                or pr["base"]["sha"]!=source_main
                or (pr["head"].get("repo") or {}).get("full_name")!=F2R
                or not re.fullmatch(r"release/f2r-reviewed-\d+-\d+",pr["head"]["ref"])
                or not re.search(r"Private candidate ZIP SHA256: [a-f0-9]{64}(?:\s|$)",
                                 pr.get("body") or "")):
                continue
            head=pr["head"]["sha"]
            if not HEX40.fullmatch(head):
                raise Hold("F2R_REVIEW_HEAD_INVALID")
            modified=gh(f"repos/{F2R}/pulls/{pr['number']}/files?per_page=100")
            if (len(modified)!=len(F2R_REVIEW_FILES)
                or {x["filename"] for x in modified}!=F2R_REVIEW_FILES
                or any(x.get("status")!="modified" for x in modified)):
                raise Hold("F2R_REVIEW_FILE_SCOPE_HOLD")
            proposed=pinned_public_file(F2R,F2R_SOURCE,head)
            if f2r_market_floor(proposed)==required:
                current.append((pr,proposed))
        if len(current)>1:
            raise Hold("F2R_MULTIPLE_CURRENT_SOURCE_CANDIDATES")
        if current:
            pr,proposed=current[0]
            head=pr["head"]["sha"]
            if f2r_exact_independent_ci(head,pr["head"]["ref"]):
                # Same source-owned sync guard as the later Pages overlay.
                validated_f2r_bytes(proposed,platform_main)
                if pr["draft"]:
                    proc=subprocess.run(["gh","pr","ready",str(pr["number"]),
                                         "--repo",F2R],capture_output=True,
                                        text=False,timeout=40,check=False)
                    if proc.returncode:
                        raise Hold("F2R_PR_READY_PERMISSION_HOLD")
                now=pull(F2R,pr["number"])
                if (now["head"]["sha"]!=head or now["base"]["sha"]!=source_main
                    or now.get("draft") or now.get("state")!="open"
                    or now.get("mergeable") is not True
                    or gh(f"repos/{F2R}/git/ref/heads/main")["object"]["sha"]!=source_main):
                    raise Hold("F2R_REVIEW_HEAD_OR_BASE_CHANGED")
                assert_standing_operator_authority()
                merged=gh(f"repos/{F2R}/pulls/{pr['number']}/merge","PUT",
                          {"sha":head,"merge_method":"squash",
                           "commit_title":"Release reviewed F2R "+required})
                if not merged.get("merged"):
                    raise Hold("F2R_REVIEW_MERGE_REFUSED")
                new_main=gh(f"repos/{F2R}/git/ref/heads/main")["object"]["sha"]
                if (new_main!=merged.get("sha") or
                    pinned_public_file(F2R,F2R_SOURCE,new_main)!=proposed):
                    raise Hold("F2R_MERGED_SOURCE_IDENTITY_HOLD")
                print("F2R_REVIEWED_SOURCE_PROMOTED "+new_main,flush=True)
                return new_main
        if time.monotonic()>=deadline:
            raise Hold("F2R_CURRENT_REVIEW_NOT_READY_"+required)
        time.sleep(min(15.0,max(0,deadline-time.monotonic())))


def reviewed_pair_v3_overlay(args, main, main_tree, raw, head):
    """Versioned source-owned recurring pair. First migration is separate:
    never allow a candidate to supply its own trusted policy or code."""
    import paired_core_admission as gate
    path=Path(args.paired_head_file)
    current=gate.read_state(main_tree,lambda pin:pinned_git_blob_bytes(HOST,pin))
    if current["architecture"]!=gate.ARCH_V3:
        raise Hold("DF15_INITIAL_MIGRATION_REQUIRED")
    gate.check_public_model_policy(main_tree,lambda pin:pinned_git_blob_bytes(HOST,pin))
    expected=args.expected_market_close
    if (head.get("authority")!="SHADOW_ONLY" or head.get("release") is not False
        or head.get("installed") is not False or head.get("operationalBindingQualified") is not False
        or head.get("market_through")!=expected):
        raise Hold("DF15_PRIVATE_HEAD_SCOPE")
    # Even no-change must validate the immutable registered head and prepared
    # receipt. The active local file cannot substitute for its archived copy.
    def exact(p,pin):
        if not re.fullmatch(r"[a-f0-9]{64}",pin) or p.is_symlink() or not p.is_file():
            raise Hold("DF15_REVIEW_FILE_SCOPE")
        b=p.read_bytes()
        if hashlib.sha256(b).hexdigest()!=pin: raise Hold("DF15_REVIEW_FILE_HASH")
        return b
    runtime=path.parent
    if exact(runtime/("ADAA_DF15_PRIVATE_HEAD_"+args.paired_head_sha256+".json"),args.paired_head_sha256)!=raw:
        raise Hold("DF15_HEAD_ARCHIVE")
    admission=json.loads(exact(runtime/("ADAA_DF15_PRIVATE_APPROVAL_"+head["approval"]+".json"),head["approval"]))
    expected_admission={"contract":"ADAA_DF15_PRIVATE_CONTINUITY_APPROVAL_V1","authority":"SHADOW_ONLY",
        "decision":"APPROVE_V3_PRIVATE_CONTINUITY_ONLY","release":False,"installed":False,
        "operationalBindingQualified":False,**{k:head[k] for k in ("prepared","candidate","shared",
        "market_through","decision_state","previous_head","incumbent_at_migration")}}
    if admission!=expected_admission: raise Hold("DF15_HEAD_APPROVAL_BINDING")
    prepared=json.loads(exact(runtime/("ADAA_RECURRING_DISPATCH_"+head["prepared"]+".json"),head["prepared"]))
    if (prepared.get("status")!="PASS_DF15_PRIVATE_PREPARED_ONLY" or prepared.get("authority")!="SHADOW_ONLY"
        or any(prepared.get(k) is not False for k in ("release","installed","operationalBindingQualified"))
        or any(prepared.get(k)!=head.get(k) for k in ("candidate","shared","market_through","decision_state","raw_parity"))):
        raise Hold("DF15_PREPARED_BINDING")
    line=current["lineage"]
    if (line["market_through"],line["shared_view_sha256"],line["decision_state"])==(expected,head["shared"],head["decision_state"]):
        if path.read_bytes()!=raw: raise Hold("DF15_HEAD_CHANGED")
        return {},{"market_through":expected,"shared_view_sha256":head["shared"],"reuse":True}
    # Transport/approval independently specified by the source-owner operator;
    # no newest-file scan and no fabricated owner approval.
    pin=getattr(args,"df15_transport_sha256","")
    approval=getattr(args,"df15_approval_sha256","")
    if not all(re.fullmatch(r"[a-f0-9]{64}",x) for x in (pin,approval)):
        raise Hold("DF15_EXACT_TRANSPORT_APPROVAL_REQUIRED")
    folder=runtime/("ADAA_PDS_PAIRED_TRANSPORT_V3_"+pin)
    if folder.is_symlink() or not folder.is_dir(): raise Hold("DF15_TRANSPORT_SCOPE")
    # Fetch immutable private validator, not candidate-supplied executable code.
    import types
    code=pinned_git_blob_bytes("slackquant80/research-multiasset","aea50103f2325f284acc2c4647f4e5fda020812f")
    validator=types.ModuleType("df15_release_transport")
    exec(compile(code,"df15_release_transport.py","exec"),validator.__dict__)
    names={"adaa/"+k.rsplit("/",1)[-1] for k in gate.ADAA_V2_FILES}|{
        "adaa/ADAA_HOSTED_INTAKE_PROPOSAL.json","pds.zip","transport_receipt.json",
        "owner_draft_approval.json","owner_final_approval.json"}
    actual=set()
    for p in folder.rglob("*"):
        if p.is_symlink() or not p.resolve().is_relative_to(folder.resolve()): raise Hold("DF15_TRANSPORT_PATH")
        if p.is_file(): actual.add(p.relative_to(folder).as_posix())
        elif not p.is_dir(): raise Hold("DF15_TRANSPORT_PATH")
    if actual!=names: raise Hold("DF15_TRANSPORT_INVENTORY")
    package={k:(folder/k).read_bytes() for k in names}
    if sum(map(len,package.values()))>96*1024*1024: raise Hold("DF15_TRANSPORT_SIZE")
    public,new_line=validator.validate(package,expected_transport=pin,expected_approval=approval,
        head=head,expected_head=args.paired_head_sha256,prepared=prepared,gate=gate)
    def run(cmd,cwd):
        p=subprocess.run(cmd,cwd=cwd,capture_output=True,timeout=240,check=False,
            env={**os.environ,"PYTHONDONTWRITEBYTECODE":"1","GIT_TERMINAL_PROMPT":"0"})
        if p.returncode: raise Hold("DF15_TRUSTED_CHECKOUT_HOLD")
        return p.stdout
    with tempfile.TemporaryDirectory(prefix="sq_pair_v3_") as td:
        app=Path(td)
        run(["git","init","-q"],app)
        run(["git","remote","add","origin","https://github.com/"+HOST+".git"],app)
        run(["git","fetch","--depth=1","origin",main],app)
        run(["git","-c","core.autocrlf=false","checkout","--detach",main],app)
        if run(["git","rev-parse","HEAD"],app).decode().strip()!=main: raise Hold("DF15_BASE_CHANGED")
        payload=validator.bind_workspace(app,public,new_line,gate)
        allowed=(gate.ADAA_ASSETS|{gate.ADAA_SNAPSHOT,gate.ADAA_EVIDENCE}|gate.PDS_V2_SOURCE_PATHS|
            {gate.PDS_BINDING,gate.PDS_SUMMARY,"src/data/pdsPublicSnapshot.ts","src/app/systems/pds/dashboard/page.tsx"})
        changed=set(run(["git","diff","--name-only","--no-renames","-z"],app).decode("utf-8").split("\0"))-{""}
        if set(payload)!=allowed or not changed<=allowed or not set(payload)<=set(main_tree) or run(["git","ls-files","--others","--exclude-standard","-z"],app):
            raise Hold("DF15_PUBLIC_PATH_SCOPE")
        blobs={gate.git_blob_id(v):v for v in payload.values()}
        overlay={k:gate.git_blob_id(v) for k,v in payload.items() if gate.git_blob_id(v)!=main_tree[k]}
        state=gate.admit(main_tree,overlay,lambda sha:blobs[sha] if sha in blobs else pinned_git_blob_bytes(HOST,sha))
        if state["lineage"]!=new_line or path.read_bytes()!=raw or gh(f"repos/{HOST}/git/ref/heads/main")["object"]["sha"]!=main:
            raise Hold("DF15_REVIEW_LINEAGE_OR_BASE_CHANGED")
        if not args.stage: raise Hold("DF15_REVIEWED_BYTES_READY_NO_STAGE_REQUESTED")
        for sha in set(overlay.values()):
            item=gh(f"repos/{HOST}/git/blobs","POST",{"content":base64.b64encode(blobs[sha]).decode("ascii"),"encoding":"base64"})
            if item.get("sha")!=sha: raise Hold("DF15_PUBLIC_BLOB_IMPORT_PARITY")
    return overlay,{"market_through":expected,"shared_view_sha256":head["shared"],"source_review_sha256":approval}


def reviewed_pair_overlay(args, main, main_tree):
    """Use existing reviewed paired transport, not a private draft or a new model run."""
    import paired_core_admission as gate
    path=Path(args.paired_head_file)
    raw=path.read_bytes()
    if path.is_symlink() or hashlib.sha256(raw).hexdigest()!=args.paired_head_sha256:
        raise Hold("PAIRED_ADMITTED_HEAD_CHANGED")
    head=json.loads(raw)
    if head.get("contract")=="ADAA_DF15_PRIVATE_CONTINUITY_HEAD_V1":
        return reviewed_pair_v3_overlay(args,main,main_tree,raw,head)
    expected=args.expected_market_close
    if (head.get("contract")!="ADAA_PRIVATE_CONTINUITY_HEAD_V1" or
        head.get("authority")!="SHADOW_ONLY" or head.get("release") is not False
        or head.get("installed") is not False or head.get("market_through")!=expected):
        raise Hold("PAIRED_ADMITTED_HEAD_SCOPE")
    current=json.loads(pinned_public_file(HOST,PDS_MARK,main))[gate.KEY]
    if current["market_through"]==expected and current["shared_view_sha256"]==head["shared"]:
        return {},{"market_through":expected,"shared_view_sha256":head["shared"],"reuse":True}
    matches=[]
    for folder in path.parent.glob("ADAA_PDS_REVIEWED_RECURRING_INTAKE_*"):
        if folder.is_symlink() or not folder.is_dir():
            continue
        receipt_path=folder/"paired_transport.private.json"
        if not receipt_path.is_file() or receipt_path.is_symlink():
            continue
        receipt_raw=receipt_path.read_bytes()
        if folder.name!="ADAA_PDS_REVIEWED_RECURRING_INTAKE_"+hashlib.sha256(receipt_raw).hexdigest():
            continue
        receipt=json.loads(receipt_raw)
        line=receipt.get(gate.KEY,{})
        if (receipt.get("contract")=="ADAA_PDS_PAIRED_TRANSPORT_V2" and
            receipt.get("authority")=="INTAKE_REVIEW_ONLY" and receipt.get("release") is False
            and line.get("market_through")==expected and line.get("shared_view_sha256")==head["shared"]
            and line.get("decision_state")==head["decision_state"]):
            matches.append((folder,receipt))
    if len(matches)!=1:
        raise Hold("PAIRED_EXACT_REVIEWED_TRANSPORT_NOT_AVAILABLE")
    folder,receipt=matches[0]
    review_path=folder/"source_review.private.json"
    if not review_path.is_file() or review_path.is_symlink():
        raise Hold("PAIRED_SOURCE_REVIEW_MISSING")
    review_raw=review_path.read_bytes()
    review=json.loads(review_raw)
    basis=(review.get("contract"),review.get("status"))
    if (hashlib.sha256(review_raw).hexdigest()!=receipt["source_review_sha256"]
        or basis not in (("ADAA_PDS_INDEPENDENT_SOURCE_REVIEW_V2","PASS_SOURCE_RIGHTS_RAW_PARITY_REVIEW_ONLY"),
                         ("ADAA_PDS_RECURRING_MODEL_POLICY_INTAKE_V1","EXISTING_MODEL_OUTPUT_SCOPE_INTAKE_ONLY"))):
        raise Hold("PAIRED_EXISTING_REVIEW_NOT_BOUND")
    if basis[0]=="ADAA_PDS_RECURRING_MODEL_POLICY_INTAKE_V1":
        policy=pinned_public_file(HOST,gate.PUBLIC_MODEL_POLICY,main)
        if review.get("owner_policy_raw","").encode("utf-8")!=policy:
            raise Hold("PAIRED_RECURRING_MAIN_POLICY_CHANGED")
    # Run the existing exact paired receiver in an isolated current platform tree.
    # No private files or review envelopes are copied into the public repository.
    def run(cmd, cwd):
        p=subprocess.run(cmd,cwd=cwd,capture_output=True,timeout=240,check=False,
                         env={**os.environ,"PYTHONDONTWRITEBYTECODE":"1","GIT_TERMINAL_PROMPT":"0"})
        if p.returncode:
            raise Hold("PAIRED_EXISTING_RECEIVER_OR_CHECKOUT_HOLD")
        return p.stdout
    with tempfile.TemporaryDirectory(prefix="sq_pair_review_") as td:
        app=Path(td)
        run(["git","init","-q"],app)
        run(["git","remote","add","origin","https://github.com/"+HOST+".git"],app)
        run(["git","fetch","--depth=1","origin",main],app)
        run(["git","-c","core.autocrlf=false","checkout","--detach",main],app)
        if run(["git","rev-parse","HEAD"],app).decode().strip()!=main:
            raise Hold("PAIRED_REVIEW_BASE_CHANGED")
        run([sys.executable,str(app/"scripts/receive-pds-hosted-intake.py"),
             "--app-root",str(app),"--bundle",str(folder/"pds.zip"),
             "--paired-adaa-assets",str(folder/"adaa"),"--paired-source-review",str(review_path),
             "--expected-source-review-sha256",receipt["source_review_sha256"],
             "--expected-source-commit",receipt["source_commit"],
             "--expected-adaa-manifest-sha256",receipt["adaa_manifest_sha256"],
             "--expected-pds-zip-sha256",receipt["pds_zip_sha256"],"--apply-reviewed"],app)
        changed=set(run(["git","diff","--name-only","--no-renames","-z"],app).decode("utf-8").split("\0"))-{""}
        allowed=(gate.ADAA_ASSETS|{gate.ADAA_SNAPSHOT,gate.ADAA_EVIDENCE}|
                 gate.PDS_V2_SOURCE_PATHS|{gate.PDS_BINDING,gate.PDS_SUMMARY,
                 "src/data/pdsPublicSnapshot.ts","src/app/systems/pds/dashboard/page.tsx"})
        if not changed or not changed<=allowed or not changed<=set(main_tree) or any(not (app/k).is_file() or (app/k).is_symlink() for k in changed):
            raise Hold("PAIRED_REVIEWED_PUBLIC_PATH_SCOPE")
        if run(["git","ls-files","--others","--exclude-standard","-z"],app):
            raise Hold("PAIRED_REVIEW_UNTRACKED_PATH")
        payload={k:(app/k).read_bytes() for k in changed}
        blobs={hashlib.sha1(b"blob "+str(len(v)).encode()+b"\x00"+v).hexdigest():v for v in payload.values()}
        overlay={k:hashlib.sha1(b"blob "+str(len(v)).encode()+b"\x00"+v).hexdigest() for k,v in payload.items()}
        state=gate.admit(main_tree,overlay,lambda sha:blobs[sha] if sha in blobs else pinned_git_blob_bytes(HOST,sha))
        if state["lineage"]!=receipt[gate.KEY] or path.read_bytes()!=raw or gh(f"repos/{HOST}/git/ref/heads/main")["object"]["sha"]!=main:
            raise Hold("PAIRED_REVIEW_LINEAGE_OR_BASE_CHANGED")
        if not args.stage:
            raise Hold("PAIRED_REVIEWED_BYTES_READY_NO_STAGE_REQUESTED")
        # Only already reviewed, allowlisted derived public bytes enter GitHub.
        for sha,v in blobs.items():
            item=gh(f"repos/{HOST}/git/blobs","POST",{"content":base64.b64encode(v).decode("ascii"),"encoding":"base64"})
            if item.get("sha")!=sha:
                raise Hold("PAIRED_REVIEW_PUBLIC_BLOB_IMPORT_PARITY")
    return overlay,{"market_through":expected,"shared_view_sha256":head["shared"],
                    "source_review_sha256":receipt["source_review_sha256"]}


def choose_current_inputs(args):
    main=gh(f"repos/{HOST}/git/ref/heads/main")["object"]["sha"]
    main_tree=tree(HOST,main)
    group=getattr(args,"release_group","")
    core=group in ("core","full")
    needed_paths=(PDS_MARK,PDS_BINDING,ADAA_SNAPSHOT,F2R_TARGET)+(() if core else (EQUITY_OVERLAY,))
    for path in needed_paths:
        if path not in main_tree:
            raise Hold("CURRENT_PUBLIC_SNAPSHOT_INCOMPLETE: "+path)
    independent=getattr(args,"independent_only",False)
    expected=getattr(args,"expected_market_close","") or ""
    pair=None
    if core and not getattr(args,"paired_head_file",None):
        raise Hold("SCOPED_CORE_PAIRED_HEAD_REQUIRED")
    if getattr(args,"paired_head_file",None):
        try:
            pair=reviewed_pair_overlay(args,main,main_tree)
            independent=False
            args.independent_only=False
        except (Hold,OSError,ValueError,KeyError,TypeError,subprocess.TimeoutExpired) as exc:
            if core: raise Hold("SCOPED_CORE_PAIR_HOLD: "+str(exc)[:160]) from exc
            args._pair_hold=True
            independent=True
            args.independent_only=True
            print("PAIRED_REVIEW_TRANSPORT_HOLD; INDEPENDENT_SYSTEMS_CONTINUE: "+str(exc)[:160],flush=True)
    if independent and not expected:
        raise Hold("INDEPENDENT_REQUIRED_MARKET_CLOSE_MISSING")
    if expected and not re.fullmatch(r"20\d{2}-\d{2}-\d{2}",expected):
        raise Hold("OPERATOR_REQUIRED_MARKET_CLOCK_INVALID")
    # The source-owned PDS/ADAA/Equity review workflows run asynchronously.
    # If owner Windows has validated a NEW common US close, do not quietly
    # report NO_CHANGE while the public bot review is still being staged.
    deadline=time.monotonic()+(args.wait_seconds if args.stage else 0)
    while True:
        reviews=[] if core else open_pulls()
        if pair is not None:
            pds,rp=pair[0],[pair[1]]
            adaa,ra={},[]
        elif independent:
            # Preserve the incumbent pair byte-for-byte; no legacy promotion or
            # claim that its clock has advanced. Independent sources retain
            # their existing receiver, rights, and exact market-clock checks.
            pds, rp, adaa, ra={},[],{},[]
        else:
            pds, rp=reviewed_overlay("pds",main_tree,reviews)
            adaa, ra=reviewed_overlay("adaa",main_tree,reviews)
        if set(pds).intersection(adaa):
            raise Hold("PDS_ADAA_CANDIDATE_PATH_CONFLICT")
        desired_floor=_market_clock_from_blob(
            PDS_MARK,pds.get(PDS_MARK,main_tree[PDS_MARK]))
        adaa_close=_market_clock_from_blob(
            ADAA_SNAPSHOT,adaa.get(ADAA_SNAPSHOT,pds.get(ADAA_SNAPSHOT,main_tree[ADAA_SNAPSHOT])))
        if adaa_close<desired_floor:
            raise Hold("ADAA_SOURCE_STALE_BELOW_PDS_MARK_"+desired_floor)
        if core:
            # Do not read or wait for any independent Equity review.
            eq,equity_reviews={},[]
            waiting=bool(expected and desired_floor<expected)
        else:
            eq, equity_reviews=reviewed_overlay("equity",main_tree,reviews)
            desired_eq=_market_clock_from_blob(
                EQUITY_OVERLAY,eq.get(EQUITY_OVERLAY,main_tree[EQUITY_OVERLAY]))
            needed=(expected and (desired_eq<expected or (not independent and desired_floor<expected)))
            waiting=(needed or desired_floor>desired_eq)
        if not waiting:
            break
        if time.monotonic()>=deadline:
            raise Hold("CURRENT_SOURCE_OWNED_REVIEW_NOT_READY_FOR_MARKET_CLOSE: "+
                       (expected or desired_floor))
        time.sleep(min(15.0,max(0,deadline-time.monotonic())))
    f2r_main=ready_f2r_source(args,main,max(expected,desired_floor),deadline)
    f2r_tree=tree(F2R,f2r_main)
    source_blob=f2r_tree.get(F2R_SOURCE)
    if not source_blob:
        raise Hold("F2R_SOURCE_PUBLIC_STATE_MISSING")
    # An already-public identical F2R blob needs no historical source PR scan.
    # A new blob MUST be evidenced by a source-owned merged review PR.
    source_approved=(None if main_tree[F2R_TARGET]==source_blob
                     else latest_merged_f2r_source(source_blob))
    raw=(pinned_public_file(HOST,F2R_TARGET,main) if source_approved is None
         else pinned_public_file(F2R,F2R_SOURCE,f2r_main))
    state=json.loads(raw)
    if (state.get("schema_version")!="2.0" or
        state.get("completed_performance",{}).get("support_end")!=
        state.get("completed_performance",{}).get("as_of_date") or
        len(state.get("live_state",{}).get("official",{}).get("holdings",[]))!=4):
        raise Hold("F2R_SOURCE_PUBLIC_CONTRACT_HOLD")
    merged_pds={**main_tree,**pds,**adaa}
    merged_eq={**main_tree,**eq}
    # This audited source-owned sync is invoked only for a new F2R blob,
    # otherwise reuse existing Pages bytes without cost or unnecessary writes.
    if main_tree[F2R_TARGET]!=source_blob:
        raw=validated_f2r_bytes(raw,main)
    else:
        raw=pinned_public_file(HOST,F2R_TARGET,main)
    clocks=assert_common_market_clock(merged_pds,merged_eq,raw,require_equity=False) if core else assert_common_market_clock(merged_pds,merged_eq,raw)
    if expected:
        required_keys=(() if independent else ("PDS",)) + (("F2R_COMPLETED",) if "F2R_COMPLETED" in clocks else ("F2R_MTD","F2R_PREVIEW")) + (() if core else ("EQUITY",))
        for key in required_keys:
            if clocks[key]<expected:
                raise Hold("CANDIDATE_BELOW_OPERATOR_REQUIRED_CLOSE_"+key+
                           ": required="+expected+" observed="+clocks[key])
    identity={"platform_main":main,
       "pds":rp,"adaa":ra,
       "f2r":{"review":source_approved,"source_main":f2r_main,"blob":source_blob},
       "equity":equity_reviews,
    }
    if independent: identity["mode"]="INDEPENDENT_ONLY_PAIR_UNCHANGED"
    if pair is not None: identity["pair"]=pair[1]
    changed={**pds,**adaa,**eq}
    if source_blob!=main_tree[F2R_TARGET]:
        changed[F2R_TARGET]=source_blob
        prior_state=pinned_public_file(HOST,F2R_TARGET,main)
        if F2R_EVIDENCE not in main_tree:
            raise Hold("F2R_PRIOR_EVIDENCE_MISSING")
        prior_evidence=pinned_public_file(HOST,F2R_EVIDENCE,main)
        evidence=f2r_rollover_evidence(raw,prior_state,prior_evidence)
        if evidence!=prior_evidence:
            blob=hashlib.sha1(b"blob "+str(len(evidence)).encode()+b"\x00"+evidence).hexdigest()
            changed[F2R_EVIDENCE]=blob
            identity["f2r"]["completed_evidence_blob"]=blob
    return main,main_tree,changed,identity


def rama_options(args):
    values=[getattr(args,k,None) for k in
            ("rama_candidate","rama_approval","rama_approval_sha256")]
    requested=getattr(args,"rama_only",False) or getattr(args,"rama_operator_consent",False)
    if (any(values) or requested) and not all(values):
        raise Hold("RAMA_EXACT_APPROVAL_ARGUMENTS_REQUIRED")
    if all(values) and not getattr(args,"rama_operator_consent",False):
        raise Hold("RAMA_PER_RUN_OPERATOR_CONSENT_REQUIRED")
    return values if all(values) else None


def validated_rama_bytes(args, main, minimum):
    """Use the existing exact-hash receiver; no model computation or rights issuance."""
    import runpy
    values=rama_options(args)
    if values is None: raise Hold("RAMA_APPROVED_CANDIDATE_REQUIRED")
    candidate,approval,approval_sha=values
    if not re.fullmatch(r"[a-f0-9]{64}",approval_sha):
        raise Hold("RAMA_APPROVAL_HASH_INVALID")
    try:
        with tempfile.TemporaryDirectory(prefix="sq_rama_release_") as tmp:
            receiver=Path(tmp)/"receiver.py"
            receiver.write_bytes(pinned_public_file(HOST,RAMA_RECEIVER,main))
            ns=runpy.run_path(str(receiver))
            old=ns["validate_state"](ns["embedded"](pinned_public_file(HOST,RAMA_TARGET,main)))
            raw,state=ns["approved"](Path(candidate),Path(approval),approval_sha,existing_model_refresh=True)
            if state["through"]<old["through"] or state["execution"]<old["execution"]:
                raise Hold("RAMA_PUBLIC_CLOCK_REGRESSION")
            if minimum and state["through"]<minimum:
                raise Hold("RAMA_BELOW_REQUIRED_MARKET_CLOSE")
            ident={"blob":hashlib.sha1(b"blob "+str(len(raw)).encode()+b"\x00"+raw).hexdigest(),
                   "sha256":hashlib.sha256(raw).hexdigest(),
                   "approvalSha256":approval_sha,"marketThrough":state["through"],
                   "completedThrough":state["execution"]}
            return raw,ident
    except Hold: raise
    except Exception as exc:
        raise Hold("RAMA_EXACT_RECEIVER_HOLD "+type(exc).__name__+": "+str(exc)[:160]) from exc


def scoped_equity(args, main_tree):
    """Retain incumbent Equity on a source HOLD. Never promote an older clock."""
    floor=args.expected_market_close
    if getattr(args,"retain_equity",False):
        args._equity_hold=True
        print("EQUITY_SOURCE_HOLD; RETAIN_PUBLIC_BYTES",flush=True)
        return {},[]
    deadline=time.monotonic()+(args.wait_seconds if args.stage else 0)
    while True:
        try:
            delta,reviews=reviewed_overlay("equity",main_tree,open_pulls())
            clock=_market_clock_from_blob(EQUITY_OVERLAY,delta.get(EQUITY_OVERLAY,main_tree[EQUITY_OVERLAY]))
            if clock==floor:
                return delta,reviews
            if clock>floor:
                raise Hold("EQUITY_SCOPED_FUTURE_CLOCK")
            if time.monotonic()>=deadline:
                raise Hold("EQUITY_SCOPED_SOURCE_NOT_READY")
        except (Hold,KeyError,ValueError,TypeError,OSError,subprocess.TimeoutExpired) as exc:
            args._equity_hold=True
            print("EQUITY_SOURCE_HOLD; RETAIN_PUBLIC_BYTES: "+str(exc)[:160],flush=True)
            return {},[]
        time.sleep(min(15.0,max(0,deadline-time.monotonic())))


def group_paths(args, delta):
    """Scope is explicit; the existing source gates remain authoritative."""
    group=getattr(args,"release_group","")
    if not group:return
    def core_path(p):
        return (p in (F2R_TARGET,F2R_EVIDENCE,RAMA_TARGET)
                or p.startswith(("public/data/systems/pds/","public/assets/systems/pds/",
                                 "src/app/systems/pds/","src/data/pds",
                                 "public/assets/systems/adaa/"))
                or p=="public/data/systems/adaa/live_evidence.json")
    allowed=lambda p: ((group in ("core","full") and core_path(p))
                       or (group in ("extended","full") and (p in EQUITY_PATHS or p in EXTENSION_PATHS.values()))
                       or (group in ("stress","extended","full") and getattr(args,"include_stress",False) and p==STRESS_TARGET))
    if not all(allowed(p) for p in delta):
        raise Hold("OPERATION_GROUP_PATH_SCOPE")


def _portfolio_source_inputs(args):
    """Retain legacy route; new operator groups use the same source gates."""
    group=getattr(args,"release_group","")
    if group in ("extended","stress"):
        main=gh(f"repos/{HOST}/git/ref/heads/main")["object"]["sha"]
        main_tree=tree(HOST,main)
        eq,reviews=scoped_equity(args,main_tree) if group=="extended" else ({},[])
        return main,main_tree,eq,{"platform_main":main,"operation_group":group,"equity":reviews}
    if not rama_options(args): return choose_current_inputs(args)
    # Validate RAMA before incumbent source promotion to avoid a known early HOLD.
    main=gh(f"repos/{HOST}/git/ref/heads/main")["object"]["sha"]
    raw,rama=validated_rama_bytes(args,main,getattr(args,"expected_market_close","") or "")
    if getattr(args,"rama_only",False):
        selected=main
        main_tree=tree(HOST,main)
        updates={}
        identity={"platform_main":main,"mode":"RAMA_ONLY"}
    else:
        selected,main_tree,updates,identity=choose_current_inputs(args)
    if selected!=main or RAMA_TARGET not in main_tree or PDS_MARK not in main_tree:
        raise Hold("RAMA_PLATFORM_BASE_CHANGED_OR_INITIAL_RELEASE_MISSING")
    # Existing choose_current_inputs establishes the current PDS market floor.
    floor=_market_clock_from_blob(PDS_MARK,updates.get(PDS_MARK,main_tree[PDS_MARK]))
    if rama["marketThrough"]<floor: raise Hold("RAMA_BELOW_PDS_MARK")
    identity["rama"]=rama
    if main_tree[RAMA_TARGET]!=rama["blob"]:
        updates[RAMA_TARGET]=rama["blob"]
    return selected,main_tree,updates,identity


def stress_source_aggregate(main, expected):
    """Read only the public-safe aggregate from the already approved host run.
    Never download private inputs, dispatch CI, or recompute a model here.
    """
    head=gh(f"repos/{STRESS}/git/ref/heads/main")["object"]["sha"]
    manifest=json.loads(pinned_public_file(STRESS,"public_manifest.json",head))
    prior=json.loads(pinned_public_file(HOST,STRESS_TARGET,main))
    date=manifest.get("data_as_of_date","")
    if (manifest.get("artifact")!="MULTI_ASSET_SCENARIO_STRESS_LAB_PUBLIC_RELEASE"
        or not re.fullmatch(r"20\d{2}-\d{2}-\d{2}",date)
        or date<prior["dataAsOf"] or (expected and date>expected)):
        raise Hold("STRESS_SOURCE_CLOCK_OR_IDENTITY")
    runs=gh(f"repos/{STRESS}/actions/runs?head_sha={head}&per_page=30")
    selected=[x for x in runs.get("workflow_runs",[]) if x.get("head_sha")==head
              and x.get("name")=="Verify governed Stress public deployment candidate"
              and x.get("event") in ("push","workflow_dispatch")
              and x.get("status")=="completed" and x.get("conclusion")=="success"]
    if not selected:
        raise Hold("STRESS_MAIN_INTEGRITY_NOT_READY")
    for run in selected:
        jobs=gh(f"repos/{STRESS}/actions/runs/{run['id']}/jobs?per_page=100").get("jobs",[])
        approved=[j for j in jobs if j.get("name")=="release-audit-and-public-ui-smoke"
                  and j.get("conclusion")=="success"
                  and any(st.get("name")=="Emit approved aggregate platform evidence from the exact reviewed snapshot"
                          and st.get("conclusion")=="success" for st in j.get("steps",[]))]
        if len(approved)!=1:
            continue
        job=approved[0]
        result=subprocess.run(["gh","run","view",str(run["id"]),"--job",str(job["id"]),
                               "--log","--repo",STRESS],capture_output=True,timeout=60,check=False)
        if result.returncode:
            raise Hold("STRESS_APPROVED_AGGREGATE_LOG_UNAVAILABLE")
        lines=_utf8_output(result.stdout,"STRESS_APPROVED_AGGREGATE").splitlines()
        candidates=[]
        for line in lines:
            match=re.search(r"STRESS_PLATFORM_EVIDENCE_JSON=(\{.*\})\s*$",line)
            if match:
                candidates.append(json.loads(match.group(1)))
        if len(candidates)!=1:
            raise Hold("STRESS_AGGREGATE_LOG_AMBIGUOUS")
        data=candidates[0]
        if (not isinstance(data,dict) or set(data)!=set(prior)
            or data.get("schema")!="SLACKQUANT_STRESS_LIVE_EVIDENCE_V1"
            or data.get("system")!="SCENARIO_STRESS_LAB"
            or data.get("dataAsOf")!=date or data.get("canonicalVersion")!=manifest.get("canonical_version")):
            raise Hold("STRESS_AGGREGATE_SOURCE_BINDING")
        raw=(json.dumps(data,ensure_ascii=False,indent=2,allow_nan=False)+"\n").encode("utf-8")
        if any(x in raw for x in (b"run_id",b"runId",b"_LOCAL_",b"shadow_runs",b"operational_snapshot_path")):
            raise Hold("STRESS_PRIVATE_FIELD_IN_AGGREGATE")
        if gh(f"repos/{STRESS}/git/ref/heads/main")["object"]["sha"]!=head:
            raise Hold("STRESS_SOURCE_CHANGED")
        identity={"source_main":head,"run":run["id"],"job":job["id"],"date":date,
                  "blob":hashlib.sha1(b"blob "+str(len(raw)).encode()+b"\x00"+raw).hexdigest()}
        return raw,identity
    raise Hold("STRESS_APPROVED_AGGREGATE_NOT_READY")


# Registered recurring artifact paths; first admission and source-owner
# authorization remain separate. No CLI input can register a receiver.
EXTENSION_PATHS = {
    "AFI": "public/assets/systems/afi/index.html",
    "Mixed": "public/data/systems/balanced-6040/model_state.json",
}


def _extension_read(receiver, scope, main, main_tree, floor):
    """One retry of the owner read/projection only; never retry a changed identity.

    Native receiver Status and projection are read-only. They can return an
    opaque HOLD for a transient subprocess/network failure. The same approval
    reader and subsequent exact-byte/clock/premerge checks remain authoritative.
    """
    for attempt in range(2):
        try:
            return receiver(scope, main, main_tree, floor)
        except (Hold, ValueError, OSError, subprocess.TimeoutExpired) as exc:
            opaque_read_hold = str(exc) in ("SOURCE_STATUS_HOLD", "AFI_PROJECTION_HOLD")
            if attempt or not (opaque_read_hold or _transient_read_failure(exc)):
                raise
            print("EXTENSION_READ_RETRY " + scope, flush=True)
            time.sleep(2)


def _extension_selection(args, main, main_tree, receivers):
    """Trusted in-process callbacks must run the existing owner receiver against
    independently authenticated, current access/approval pins. No authority
    derives from this coordinator or from user-supplied artifact metadata.
    """
    payloads, evidence, holds = {}, {}, []
    if not receivers:
        return payloads, evidence, holds
    if getattr(args, "rama_only", False):
        raise Hold("EXTENSION_WITH_RAMA_ONLY")
    if not set(receivers) <= set(EXTENSION_PATHS):
        raise Hold("UNREGISTERED_EXTENSION")
    floor = getattr(args, "expected_market_close", "") or ""
    for scope, receiver in sorted(receivers.items()):
        if getattr(args,"release_group","") in ("extended","full") and scope=="Mixed":
            if not getattr(args,"_equity_public_ready",False) or "AFI" not in evidence:
                print("MIXED_PUBLIC_DEPENDENCY_HOLD; RETAIN_PUBLIC_BYTES",flush=True)
                holds.append(scope)
                continue
        path = EXTENSION_PATHS[scope]
        try:
            if path not in main_tree or not floor:
                raise Hold("EXTENSION_FIRST_ADMISSION_OR_CLOCK")
            p, raw, info, changed = _extension_read(receiver, scope, main, main_tree, floor)
            if (p != path or type(raw) is not bytes or not raw
                    or set(info) != {"blob", "sha256", "marketThrough", "approvalSha256"}
                    or info["marketThrough"] != floor
                    or not re.fullmatch(r"[a-f0-9]{64}", info["approvalSha256"])):
                raise Hold("EXTENSION_SCOPE_OR_IDENTITY")
            actual = hashlib.sha1(b"blob " + str(len(raw)).encode() + b"\x00" + raw).hexdigest()
            if (info["blob"] != actual or info["sha256"] != hashlib.sha256(raw).hexdigest()
                    or type(changed) is not bool or changed != (main_tree[path] != actual)):
                raise Hold("EXTENSION_BYTE_OR_CHANGE_IDENTITY")
            evidence[scope] = dict(info)
            if changed:
                payloads[path] = raw
        except (Hold, KeyError, ValueError, TypeError, OSError, subprocess.TimeoutExpired) as exc:
            # Record a safe reason class without leaking private paths or data.
            reason = str(exc)
            code = reason if re.fullmatch(r"[A-Z][A-Z_0-9]{2,100}", reason) else type(exc).__name__
            print("EXTENSION_READ_OR_VALIDATION_HOLD " + scope + " " + code, flush=True)
            holds.append(scope)
    return payloads, evidence, holds


def _extension_delta(payloads):
    return {p: hashlib.sha1(b"blob " + str(len(raw)).encode() + b"\x00" + raw).hexdigest()
            for p, raw in payloads.items()}


def _extension_premerge(args, main, base_tree, delta, receivers):
    expected = getattr(args, "_extension_expected", {})
    actual = {p: v for p, v in delta.items() if p in EXTENSION_PATHS.values()}
    if actual != expected:
        raise Hold("EXTENSION_PREMERGE_TREE_SCOPE")
    if receivers:
        raw, evidence, holds = _extension_selection(args, main, base_tree, receivers)
        if (evidence != args._extension_evidence or holds != args._extension_holds
                or _extension_delta(raw) != expected):
            raise Hold("EXTENSION_SOURCE_CHANGED_BEFORE_MERGE")
    elif expected:
        raise Hold("EXTENSION_RECEIVERS_REQUIRED")


def source_inputs(args, *, extension_receivers=None):
    main,main_tree,updates,identity=_portfolio_source_inputs(args)
    if getattr(args,"include_stress",False):
        try:
            raw,info=stress_source_aggregate(main,getattr(args,"expected_market_close","") or "")
            identity["stress"]=info
            args._stress_payload=raw
            if main_tree.get(STRESS_TARGET)!=info["blob"]:
                updates[STRESS_TARGET]=info["blob"]
        except (Hold,KeyError,ValueError,TypeError,OSError,subprocess.TimeoutExpired) as exc:
            # Stress is independent: do not block other eligible portfolios.
            args._stress_hold=True
            print("STRESS_AGGREGATE_HOLD; OTHER_SYSTEMS_CONTINUE: "+str(exc)[:160],flush=True)
    group=getattr(args,"release_group","")
    if group=="full":
        eq,reviews=scoped_equity(args,main_tree)
        if set(updates)&set(eq):raise Hold("SCOPED_EQUITY_PATH_COLLISION")
        updates.update(eq);identity["equity"]=reviews
    if group:
        identity["operation_group"]=group
        if group in ("extended","full"):
            args._equity_public_ready=(not getattr(args,"_equity_hold",False) and
                _market_clock_from_blob(EQUITY_OVERLAY,updates.get(EQUITY_OVERLAY,main_tree[EQUITY_OVERLAY]))==args.expected_market_close)
    raw, ext, holds = _extension_selection(args, main, main_tree, extension_receivers)
    args._extension_expected = _extension_delta(raw)
    args._extension_payloads = raw
    args._extension_evidence = ext
    args._extension_holds = holds
    if set(updates).intersection(EXTENSION_PATHS.values()):
        raise Hold("EXTENSION_PATH_COLLISION")
    updates.update(args._extension_expected)
    group_paths(args,updates)
    if ext:
        identity["extensions"] = ext
    if holds:
        print("EXTENSION_HOLD; OTHER_SYSTEMS_CONTINUE: " + ",".join(holds), flush=True)
    return main,main_tree,updates,identity


def _check_paired_core(main_tree, updates):
    # Source-owned receipts must describe one admitted portfolio version.
    # A candidate overlay cannot activate its own admission policy.
    cache = {}
    def read_blob(sha):
        if sha not in cache:
            cache[sha] = pinned_git_blob_bytes(HOST, sha)
        return cache[sha]
    try:
        return admit_paired_core(main_tree, updates, read_blob)
    except (ValueError, KeyError, TypeError, UnicodeError) as exc:
        raise Hold('PAIRED_CORE_ADMISSION_HOLD: '+str(exc)) from exc


def reuse_exact_staged_binding(actual, updates, identity, read_blob):
    """One bound_at-only exception for an existing exact-provenance V3 PR.
    The original staged bytes win; never replace a financial or source field.
    Caller checks same base, exact provenance, tree inventory and paired gate.
    """
    if actual == updates:
        return False
    pair = identity.get("pair") or {}
    if (not pair.get("source_review_sha256") or set(actual) != set(updates)
            or {k for k in actual if actual[k] != updates[k]} != {PDS_BINDING}):
        raise Hold("EXISTING_COMBINED_REVIEW_TREE_HOLD")
    from datetime import datetime
    old_raw, new_raw = read_blob(actual[PDS_BINDING]), read_blob(updates[PDS_BINDING])
    try:
        old, new = json.loads(old_raw), json.loads(new_raw)
        line = old.get("portfolio_version_lineage", {})
        if (line.get("contract") != "SLACKQUANT_SHARED_CORE_LINEAGE_V3"
                or line.get("shared_view_sha256") != pair["shared_view_sha256"]
                or line.get("market_through") != pair["market_through"]):
            raise ValueError("lineage")
        for receipt in (old, new):
            if datetime.fromisoformat(receipt["bound_at"]).utcoffset() is None:
                raise ValueError("timezone")
        new["bound_at"] = old["bound_at"]
        if new != old or (json.dumps(new, ensure_ascii=False, indent=2, sort_keys=True)+"\n").encode() != old_raw:
            raise ValueError("bytes")
    except (ValueError, KeyError, TypeError, AttributeError) as exc:
        raise Hold("EXISTING_COMBINED_BINDING_NOT_TIMESTAMP_ONLY") from exc
    return True


def stage(args, *, extension_receivers=None):
    if extension_receivers:
        main,main_tree,updates,identity=source_inputs(args, extension_receivers=extension_receivers)
    else:
        main,main_tree,updates,identity=source_inputs(args)
    if getattr(args,"independent_only",False) and not set(updates)<=(EQUITY_PATHS|{F2R_TARGET,F2R_EVIDENCE,RAMA_TARGET,STRESS_TARGET}|set(getattr(args,"_extension_expected",{}))):
        raise Hold("INDEPENDENT_ONLY_PATH_SCOPE")
    if getattr(args,"release_group",""):args._scoped_delta=dict(updates)
    if updates:
        _check_paired_core(main_tree, updates)
    if not updates:
        # Explicit no-op: no PR, no new Actions and no Pages deployment.
        return None,identity,False
    ident=hashlib.sha256(json.dumps(identity,sort_keys=True).encode()).hexdigest()[:16]
    branch=("review/rama-one-pages-" if getattr(args,"rama_only",False)
            else "review/independent-one-pages-" if getattr(args,"independent_only",False)
            else "review/four-system-one-pages-")+ident
    matches=[x for x in open_pulls() if x["head"]["ref"]==branch]
    if len(matches)>1: raise Hold("DUPLICATE_COMBINED_RELEASE")
    if matches:
        combined=pull(HOST,matches[0]["number"])
        if (combined["base"]["sha"]!=main or
            MARKER not in (combined.get("body") or "") or
            json.dumps(identity,sort_keys=True) not in (combined.get("body") or "")):
            raise Hold("EXISTING_COMBINED_REVIEW_BASE_OR_PROVENANCE_HOLD")
        if "extensions" in identity or "rama" in identity or "pair" in identity or STRESS_TARGET in updates or F2R_EVIDENCE in updates or getattr(args,"independent_only",False) or getattr(args,"release_group",""):
            reviewed=tree(HOST,combined["head"]["sha"])
            actual={k:v for k,v in reviewed.items() if main_tree.get(k)!=v}
            if set(main_tree)-set(reviewed):
                raise Hold("EXISTING_COMBINED_REVIEW_TREE_DELETIONS")
            if actual!=updates:
                if reuse_exact_staged_binding(actual, updates, identity,
                                              lambda pin:pinned_git_blob_bytes(HOST,pin)):
                    _check_paired_core(main_tree,actual)
                    if getattr(args,"release_group",""):args._scoped_delta=dict(actual)
                    print("EXACT_STAGED_BINDING_REUSED_TIMESTAMP_ONLY",flush=True)
        return combined,identity,False
    if not args.stage:
        raise Hold("SOURCE_READY_NO_NEW_PR_REQUESTED")
    # Git blob IDs are content-addressed but GitHub repositories have distinct
    # object stores. An approved F2R source SHA cannot be used in the platform
    # tree until its exact source-owned public bytes are imported here.
    # Import only after all source gates and no-change/PR reuse checks; never
    # recompute, reserialize, or substitute F2R portfolio data.
    if F2R_TARGET in updates:
        f2r=identity["f2r"]
        if (not f2r.get("review") or
            updates[F2R_TARGET]!=f2r.get("blob")):
            raise Hold("F2R_REVIEWED_BLOB_IDENTITY_HOLD")
        approved=pinned_public_file(F2R,F2R_SOURCE,f2r["source_main"])
        expected=hashlib.sha1(b"blob "+str(len(approved)).encode()+
                              b"\x00"+approved).hexdigest()
        if expected!=updates[F2R_TARGET]:
            raise Hold("F2R_SOURCE_BYTES_VS_GIT_BLOB_HOLD")
        imported=gh(f"repos/{HOST}/git/blobs","POST",{
            "content":base64.b64encode(approved).decode("ascii"),
            "encoding":"base64"})
        if imported.get("sha")!=expected:
            raise Hold("F2R_PLATFORM_GIT_BLOB_IMPORT_PARITY_HOLD")
    if F2R_EVIDENCE in updates:
        if F2R_TARGET not in updates or identity.get("f2r",{}).get("completed_evidence_blob")!=updates[F2R_EVIDENCE]:
            raise Hold("F2R_ATOMIC_COMPLETED_EVIDENCE_HOLD")
        evidence=f2r_rollover_evidence(approved,pinned_public_file(HOST,F2R_TARGET,main),pinned_public_file(HOST,F2R_EVIDENCE,main))
        expected=hashlib.sha1(b"blob "+str(len(evidence)).encode()+b"\x00"+evidence).hexdigest()
        if expected!=updates[F2R_EVIDENCE]:
            raise Hold("F2R_COMPLETED_EVIDENCE_BYTES_CHANGED")
        imported=gh(f"repos/{HOST}/git/blobs","POST",{"content":base64.b64encode(evidence).decode("ascii"),"encoding":"base64"})
        if imported.get("sha")!=expected:
            raise Hold("F2R_COMPLETED_EVIDENCE_IMPORT_PARITY_HOLD")
    if RAMA_TARGET in updates:
        raw,rama=validated_rama_bytes(args,main,getattr(args,"expected_market_close","") or "")
        if rama!=identity.get("rama") or rama["blob"]!=updates[RAMA_TARGET]:
            raise Hold("RAMA_APPROVED_BYTES_CHANGED")
        imported=gh(f"repos/{HOST}/git/blobs","POST",{
            "content":base64.b64encode(raw).decode("ascii"),"encoding":"base64"})
        if imported.get("sha")!=rama["blob"]:
            raise Hold("RAMA_PLATFORM_GIT_BLOB_IMPORT_PARITY_HOLD")
    if STRESS_TARGET in updates:
        raw=args._stress_payload
        info=identity["stress"]
        if (hashlib.sha1(b"blob "+str(len(raw)).encode()+b"\x00"+raw).hexdigest()!=updates[STRESS_TARGET]
            or gh(f"repos/{STRESS}/git/ref/heads/main")["object"]["sha"]!=info["source_main"]):
            raise Hold("STRESS_APPROVED_BYTES_OR_SOURCE_CHANGED")
        imported=gh(f"repos/{HOST}/git/blobs","POST",{
            "content":base64.b64encode(raw).decode("ascii"),"encoding":"base64"})
        if imported.get("sha")!=updates[STRESS_TARGET]:
            raise Hold("STRESS_AGGREGATE_IMPORT_PARITY")
    for path, raw in getattr(args, "_extension_payloads", {}).items():
        if updates.get(path) != _extension_delta({path: raw})[path]:
            raise Hold("EXTENSION_IMPORT_IDENTITY")
        imported=gh(f"repos/{HOST}/git/blobs","POST",{
            "content":base64.b64encode(raw).decode("ascii"),"encoding":"base64"})
        if imported.get("sha") != updates[path]:
            raise Hold("EXTENSION_IMPORT_PARITY")
    base_commit=gh(f"repos/{HOST}/git/commits/{main}")
    elements=[{"path":x,"mode":"100644","type":"blob","sha":sha}
              for x,sha in sorted(updates.items())]
    candidate_tree=gh(f"repos/{HOST}/git/trees","POST",
        {"base_tree":base_commit["tree"]["sha"],"tree":elements})["sha"]
    commit=gh(f"repos/{HOST}/git/commits","POST",
        {"message":("Stage source-owned RAMA data only" if getattr(args,"rama_only",False)
                    else "Stage independent source-owned updates; preserve pair" if getattr(args,"independent_only",False)
                    else "Stage source-owned current five-system data only" if "rama" in identity
                    else "Stage source-owned current four-system data only"),
         "tree":candidate_tree,"parents":[main]})["sha"]
    gh(f"repos/{HOST}/git/refs","POST",{"ref":"refs/heads/"+branch,"sha":commit})
    body=(MARKER+"\nPinned, current source evidence: "+json.dumps(identity,sort_keys=True)+
       "\nDRAFT: original source reviews, exact current clocks and one Pages CI "
       "MUST PASS prior to one public release. No model compute.")
    combined=gh(f"repos/{HOST}/pulls","POST",
         {"title":("Reviewed current RAMA one-Pages release " if getattr(args,"rama_only",False)
                   else "Reviewed independent one-Pages release " if getattr(args,"independent_only",False)
                   else "Reviewed current five-system one-Pages release " if "rama" in identity
                   else "Reviewed current four-system one-Pages release ")+ident,
          "head":branch,"base":"main","body":body,"draft":True})
    return combined,identity,True


def _release_build_checks_satisfied(builds):
    """Require a completed successful build; ignore only superseded SKIPPED copies.

    Multiple pull_request runs may attach same-name build checks to one commit.
    A skipped duplicate is neither a successful build nor a veto when another
    completed build is SUCCESS. Pending, failed, cancelled, or unknown checks
    must never authorize publication.
    """
    return (bool(builds)
        and all(x.get("status")=="completed" and
                x.get("conclusion") in ("success","skipped") for x in builds)
        and any(x.get("conclusion")=="success" for x in builds))


PAGES_WORKFLOW="deploy-pages.yml"
PAGES_TRIGGER_GRACE_SECONDS=120
PAGES_REQUIRED_DEPLOY_STEPS={
    "Deploy to GitHub Pages",
    "Verify live 4-system data bytes and source evidence (read-only)",
    "Verify RAMA public artifact byte parity (read-only)",
    "Public desktop/mobile browser QA after actual deployment",
}


def pages_runs(commit):
    result=gh(f"repos/{HOST}/actions/workflows/{PAGES_WORKFLOW}/runs"
              f"?head_sha={commit}&per_page=30")
    rows=result.get("workflow_runs")
    if not isinstance(rows,list) or len(rows)>=30 or result.get("total_count",len(rows))>len(rows):
        raise Hold("PAGES_RUN_CENSUS_INCOMPLETE")
    return [x for x in rows if x.get("head_sha")==commit and
            x.get("event") in ("push","workflow_dispatch")]


def pages_certified(run,commit):
    if run.get("head_sha")!=commit or run.get("status")!="completed" or run.get("conclusion")!="success":
        raise Hold("PAGES_DEPLOY_OR_POSTDEPLOY_QA_FAILED")
    result=gh(f"repos/{HOST}/actions/runs/{run['id']}/jobs?per_page=100")
    jobs=result.get("jobs")
    if not isinstance(jobs,list) or len(jobs)>=100 or result.get("total_count",len(jobs))>len(jobs):
        raise Hold("PAGES_JOB_CENSUS_INCOMPLETE")
    for name in ("build","deploy"):
        exact=[x for x in jobs if x.get("name")==name]
        if len(exact)!=1 or exact[0].get("status")!="completed" or exact[0].get("conclusion")!="success":
            raise Hold("PAGES_REQUIRED_JOB_NOT_CERTIFIED:"+name)
        if name=="deploy":
            steps=exact[0].get("steps",[])
            if any(len([x for x in steps if x.get("name")==step and
                        x.get("conclusion")=="success"])!=1 for step in PAGES_REQUIRED_DEPLOY_STEPS):
                raise Hold("PAGES_REQUIRED_DEPLOY_STEPS_NOT_CERTIFIED")
    return {"status":"PAGES_PUBLIC_AND_BROWSER_QA_PASS","commit":commit,
            "run":run["id"],"event":run["event"]}


def certify_independent_no_change(commit):
    """Reuse an exact deployed ancestor only across reviewed non-site files.
    Never dispatch, skip an unsuccessful run, or accept a changed site tree.
    """
    ignored={"scripts/one-click-four-system-release.py",
             "scripts/test-one-click-four-system-release.py",
             "scripts/paired_transport_assembly.py","scripts/test-one-click-recurring-release.py"}
    workflow=".github/workflows/deploy-pages.yml"
    current_tree=tree(HOST,commit)
    candidate=commit
    for _ in range(5):
        runs=pages_runs(candidate)
        if runs:
            # Explicit same-byte test deployments may add successful runs to
            # this exact SHA. All must certify; never hide a failed/pending run.
            if len({r["id"] for r in runs})!=len(runs):
                raise Hold("INDEPENDENT_NO_CHANGE_DEPLOYMENT_NOT_CERTIFIED")
            certified=[pages_certified(r,candidate) for r in runs]
            result=max(certified,key=lambda r:r["run"])
            return {**result,"current_main":commit,
                    "site_tree_equivalent":candidate!=commit}
        obj=gh(f"repos/{HOST}/git/commits/{candidate}")
        parents=obj.get("parents",[])
        if len(parents)!=1 or not HEX40.fullmatch(parents[0].get("sha","")):
            break
        candidate=parents[0]["sha"]
        prior=tree(HOST,candidate)
        delta={k for k in set(current_tree)|set(prior)
               if current_tree.get(k)!=prior.get(k)}
        if workflow in delta:
            # Only this exact paths-ignore insertion is deployment-neutral.
            # An arbitrary workflow edit can change build/output semantics.
            old=pinned_git_blob_bytes(HOST,prior[workflow]) if workflow in prior else b""
            new=pinned_git_blob_bytes(HOST,current_tree[workflow]) if workflow in current_tree else b""
            anchor=b'      - "scripts/one-click-four-system-release.py"\n'
            addition=b'      - "scripts/paired_transport_assembly.py"\n'
            if old.count(anchor)==1 and new==old.replace(anchor,anchor+addition,1):
                delta.remove(workflow)
        if not delta<=ignored:
            break
    raise Hold("INDEPENDENT_NO_CHANGE_DEPLOYMENT_NOT_CERTIFIED")


def replay_current_pages(commit,wait_seconds,*,clock=None,pause=None):
    """Explicit operator test: deploy the exact approved current site once.
    No financial change, dummy commit, new PR or rerun of a failed workflow.
    """
    if not HEX40.fullmatch(commit):raise Hold("PAGES_REPLAY_SHA_INVALID")
    clock=clock or time.monotonic;pause=pause or time.sleep
    def lease():
        if gh(f"repos/{HOST}/git/ref/heads/main")["object"]["sha"]!=commit:
            raise Hold("PAGES_REPLAY_MAIN_CHANGED")
    lease()
    # Exact prior deployment or reviewed non-site-only ancestor must certify.
    certify_independent_no_change(commit)
    prior=pages_runs(commit)
    if any(r.get("status")!="completed" or r.get("conclusion")!="success" for r in prior):
        raise Hold("PAGES_REPLAY_EXISTING_RUN_UNCERTIFIED")
    known={r["id"] for r in prior}
    lease()
    if {r["id"] for r in pages_runs(commit)}!=known:
        raise Hold("PAGES_REPLAY_CONCURRENT_RUN")
    gh(f"repos/{HOST}/actions/workflows/{PAGES_WORKFLOW}/dispatches",
       "POST",{"ref":"main","inputs":{"audit_only":"false"}})
    end=clock()+wait_seconds
    while clock()<end:
        lease()
        fresh=[r for r in pages_runs(commit) if r["id"] not in known]
        if len(fresh)>1:raise Hold("PAGES_REPLAY_AMBIGUOUS_RUN")
        if fresh:
            run=fresh[0]
            if run.get("event")!="workflow_dispatch":
                raise Hold("PAGES_REPLAY_UNEXPECTED_TRIGGER")
            if run.get("status")=="completed":
                result=pages_certified(run,commit);lease();return result
        pause(15)
    raise Hold("PAGES_REPLAY_NOT_YET_CERTIFIED")


def wait_for_pages(commit,wait_seconds,*,clock=None,pause=None):
    """Only the fresh, approved merge may invoke this one-shot fallback.

    Do not dispatch on an existing/pending/failed run, ambiguous API response,
    changed main, or an old no-change request. An audit-only run cannot certify
    deployment. A late push can race the fallback; never initiate a second one.
    """
    if not HEX40.fullmatch(commit):raise Hold("PAGES_MERGE_SHA_INVALID")
    clock=clock or time.monotonic;pause=pause or time.sleep
    start=clock();deadline=start+wait_seconds
    dispatched=False
    def lease():
        if gh(f"repos/{HOST}/git/ref/heads/main")["object"]["sha"]!=commit:
            raise Hold("PAGES_MAIN_CHANGED_AFTER_MERGE")
    while clock()<deadline:
        lease()
        runs=pages_runs(commit)
        if len(runs)>1:raise Hold("PAGES_MULTIPLE_EXACT_RUNS_REVIEW_REQUIRED")
        if runs:
            if runs[0].get("status")=="completed":
                result=pages_certified(runs[0],commit);lease();return result
        elif not dispatched and clock()-start>=PAGES_TRIGGER_GRACE_SECONDS:
            # Recheck absence and main immediately before the single normal
            # workflow dispatch. No new PR/commit or redundant retry.
            lease()
            if not pages_runs(commit):
                dispatched=True
                print("PAGES_MISSING_PUSH_TRIGGER_FALLBACK "+commit,flush=True)
                gh(f"repos/{HOST}/actions/workflows/{PAGES_WORKFLOW}/dispatches",
                   "POST",{"ref":"main","inputs":{"audit_only":"false"}})
                lease()
                deadline=max(deadline,clock()+wait_seconds)
        pause(15)
    raise Hold("PAGES_POSTDEPLOY_QA_NOT_YET_CERTIFIED")


def verify_extension_hosted(commit, evidence, *, read_live=None):
    """Check only qualified extensions after the existing Pages QA, no dispatch.
    The same routine certifies retained identical bytes on an unchanged release.
    """
    if not evidence:
        return {}
    if not set(evidence) <= set(EXTENSION_PATHS):
        raise Hold("UNREGISTERED_HOSTED_EXTENSION")
    from urllib.request import Request, urlopen
    base = "https://research.slackquant.com/"
    def request(path):
        url = base + path.removeprefix("public/")
        with urlopen(Request(url, headers={"Cache-Control": "no-cache"}), timeout=15) as response:
            if response.geturl() != url:
                raise Hold("EXTENSION_HOSTED_URL_CHANGED")
            return response.read(32 * 1024 * 1024 + 1)
    reader = read_live or request
    result = {}
    for scope, info in sorted(evidence.items()):
        path = EXTENSION_PATHS[scope]
        raw = pinned_public_file(HOST, path, commit)
        if (hashlib.sha256(raw).hexdigest() != info["sha256"] or
                _extension_delta({path: raw})[path] != info["blob"]):
            raise Hold("EXTENSION_HOSTED_COMMIT_IDENTITY")
        for attempt in range(4):
            try:
                actual = reader(path)
            except (OSError, TimeoutError):
                actual = None
            if actual == raw:
                result[scope] = {"sha256": info["sha256"], "marketThrough": info["marketThrough"]}
                break
            if attempt < 3:
                time.sleep(3)
        else:
            raise Hold("EXTENSION_HOSTED_BYTE_PARITY_HOLD:" + scope)
    if gh(f"repos/{HOST}/git/ref/heads/main")["object"]["sha"] != commit:
        raise Hold("EXTENSION_HOSTED_MAIN_CHANGED")
    return result


def publish(args,combined, *, extension_receivers=None):
    head=combined["head"]["sha"]
    if args.approved_head!=head:
        raise Hold("NO_EXACT_HEAD_PUBLIC_RELEASE_APPROVAL")
    if combined["state"]!="open":
        raise Hold("RELEASE_PR_NOT_OPEN")
    if combined["draft"]:
        try:
            p=subprocess.run(["gh","pr","ready",str(combined["number"]),"--repo",HOST],
                             capture_output=True,text=False,timeout=40,check=False)
        except (OSError,subprocess.TimeoutExpired) as exc:
            raise Hold("PR_READY_CLI_UNAVAILABLE") from exc
        if p.returncode: raise Hold("PR_READY_OR_PERMISSION_HOLD")
    end=time.monotonic()+args.wait_seconds
    while time.monotonic()<end:
        now=pull(HOST,combined["number"])
        main=gh(f"repos/{HOST}/git/ref/heads/main")["object"]["sha"]
        if (now["head"]["sha"]!=head or now["base"]["sha"]!=main or
            now["draft"] or now.get("mergeable") is False):
            raise Hold("SOURCE_OR_BASE_CHANGED_NO_MERGE")
        checks=gh(f"repos/{HOST}/commits/{head}/check-runs?per_page=100")
        run=checks.get("check_runs",[])
        if len(run)>=100: raise Hold("RELEASE_CI_CENSUS_TRUNCATED")
        builds=[x for x in run if x.get("name")=="build"]
        if any(x.get("conclusion") in ("failure","cancelled","timed_out",
                                      "action_required") for x in run):
            raise Hold("RELEASE_CI_FAILURE")
        if _release_build_checks_satisfied(builds):
            break
        time.sleep(15)
    else: raise Hold("RELEASE_CI_UNCONFIRMED_NO_MERGE")
    # Recheck the exact approved head against the current main tree immediately
    # before publication, including existing combined review reuse.
    if gh(f"repos/{HOST}/git/ref/heads/main")["object"]["sha"] != main:
        raise Hold('PAIRED_CORE_RELEASE_BASE_CHANGED')
    base_tree = tree(HOST, main)
    proposed_tree = tree(HOST, head)
    if set(base_tree) - set(proposed_tree):
        raise Hold('PAIRED_CORE_RELEASE_TREE_DELETIONS')
    delta={k:v for k,v in proposed_tree.items() if base_tree.get(k)!=v}
    group_paths(args,delta)
    if getattr(args,"release_group","") and delta!=args._scoped_delta:raise Hold("OPERATION_GROUP_PREMERGE_DELTA")
    _extension_premerge(args, main, base_tree, delta, extension_receivers)
    if getattr(args,"independent_only",False) and not set(delta)<=(EQUITY_PATHS|{F2R_TARGET,F2R_EVIDENCE,RAMA_TARGET,STRESS_TARGET}|set(getattr(args,"_extension_expected",{}))):
        raise Hold("INDEPENDENT_PREMERGE_PATH_SCOPE")
    _check_paired_core(base_tree,delta)
    try:
        check_f2r_evidence_transition(base_tree, proposed_tree,
            lambda sha:pinned_git_blob_bytes(HOST,sha))
    except (KeyError,ValueError,TypeError,UnicodeError) as exc:
        raise Hold('F2R_PREMERGE_EVIDENCE_HOLD: '+str(exc)) from exc
    try:
        merged=gh(f"repos/{HOST}/pulls/{combined['number']}/merge","PUT",
                  {"sha":head,"merge_method":"squash",
                   "commit_title":"Publish approved four-system Pages release"})
    except Hold:
        # A lost response is not permission to repeat a write. Reconcile the
        # exact approved PR and the resulting main tree before ordinary QA.
        observed=pull(HOST,combined["number"])
        commit=observed.get("merge_commit_sha") or ""
        if (observed.get("merged") is not True or observed.get("state")!="closed"
                or observed["head"]["sha"]!=head or not HEX40.fullmatch(commit)
                or gh(f"repos/{HOST}/git/ref/heads/main")["object"]["sha"]!=commit
                or tree(HOST,commit)!=proposed_tree):
            raise
        merged={"merged":True,"sha":commit}
        print("EXACT_APPROVED_MERGE_RECONCILED",flush=True)
    if not merged.get("merged"): raise Hold("GITHUB_REFUSED_APPROVED_MERGE")
    commit=merged["sha"]
    result = wait_for_pages(commit,args.wait_seconds)
    evidence = getattr(args, "_extension_evidence", {})
    if evidence:
        result["extensions"] = verify_extension_hosted(commit, evidence)
    return result


def assert_standing_operator_authority():
    """One unified operator confirmation covers routine releases under policy.
    All dated source QC, seven-file Equity private receiver and Pages CI remain.
    """
    current=gh(f"repos/{HOST}/git/ref/heads/main")["object"]["sha"]
    raw=pinned_public_file(HOST,"scripts/equity-standing-publication-policy.json",current)
    p=json.loads(raw)
    if (p.get("schema")!="SLACKQUANT_EQUITY_STANDING_PUBLICATION_V1"
        or p.get("status")!="ACTIVE"
        or p.get("scope")!="public/dashboards/equity-alpha/**"
        or p.get("receipt_basis")!="STANDING_OWNER_POLICY_V1"
        or p.get("max_public_files")!=7):
        raise Hold("STANDING_OPERATOR_PUBLICATION_AUTHORITY_NOT_ACTIVE")
    return True

def main(*, extension_receivers=None):
    p=argparse.ArgumentParser()
    p.add_argument("--pds-adaa-pr",type=int,default=75)
    p.add_argument("--f2r-pr",type=int,default=15)
    p.add_argument("--stage",action="store_true")
    p.add_argument("--publish",action="store_true")
    p.add_argument("--replay-current-pages",action="store_true",
                   help="Explicit same-close test: deploy once even if reviewed site bytes are unchanged")
    p.add_argument("--standing-operator-consent",action="store_true",
                   help="Existing one-button Y authorizes routine release under ACTIVE owner policy")
    p.add_argument("--approved-head",default="")
    p.add_argument("--rama-candidate",type=Path)
    p.add_argument("--rama-approval",type=Path)
    p.add_argument("--rama-approval-sha256")
    p.add_argument("--rama-operator-consent",action="store_true")
    p.add_argument("--rama-only",action="store_true")
    p.add_argument("--independent-only",action="store_true",help="Update only eligible independent strategies; preserve incumbent ADAA/PDS")
    p.add_argument("--include-stress",action="store_true",help="Include reviewed Stress aggregate in the same Pages release")
    p.add_argument("--release-group",choices=("core","extended","stress","full"),default="")
    p.add_argument("--retain-equity",action="store_true",help="Explicit local EA HOLD: retain its existing public bytes")
    p.add_argument("--paired-head-file",type=Path)
    p.add_argument("--paired-head-sha256",default="")
    p.add_argument("--df15-transport-sha256",default="")
    p.add_argument("--df15-approval-sha256",default="")
    p.add_argument("--wait-seconds",type=int,default=900)
    p.add_argument("--expected-market-close",default="",
                   help="Source-owned PDS validated completed US market close")
    a=p.parse_args()
    if a.release_group:
        if not re.fullmatch(r"20\d{2}-\d{2}-\d{2}",a.expected_market_close) or not a.stage or not a.publish or not a.standing_operator_consent or a.replay_current_pages or a.rama_only:
            p.error("grouped release requires explicit close and ordinary approved publication")
        if a.release_group in ("core","full") and (not a.paired_head_file or not a.rama_operator_consent):
            p.error("core group requires reviewed pair and TFAA")
        if a.release_group in ("extended","stress") and (a.paired_head_file or rama_options(a) or a.independent_only):
            p.error("independent group cannot carry core sources")
        if a.release_group in ("core","stress") and extension_receivers:
            p.error("extensions outside group")
        if a.release_group in ("extended","full") and set(extension_receivers or {})!=set(EXTENSION_PATHS):
            p.error("extended group requires both existing owner receivers")
        if (a.release_group=="core" and a.include_stress) or (a.release_group=="stress" and not a.include_stress):
            p.error("Stress scope mismatch")
    if a.retain_equity and a.release_group not in ("extended","full"):p.error("retain equity only in requested Equity scope")
    if a.include_stress and a.rama_only: p.error("Stress cannot be included in TFAA-only release")
    if bool(a.paired_head_file)!=bool(a.paired_head_sha256): p.error("paired head file and hash must be supplied together")
    if a.paired_head_file and (a.rama_only or not a.expected_market_close or not re.fullmatch(r"[a-f0-9]{64}",a.paired_head_sha256)): p.error("invalid paired release arguments")
    if bool(a.df15_transport_sha256)!=bool(a.df15_approval_sha256) or (a.df15_transport_sha256 and (not a.paired_head_file or not all(re.fullmatch(r"[a-f0-9]{64}",x) for x in (a.df15_transport_sha256,a.df15_approval_sha256)))): p.error("invalid V3 transport arguments")
    if a.independent_only and (a.rama_only or not a.expected_market_close):
        p.error("independent-only requires an explicit market close and is not RAMA-only")
    if a.replay_current_pages and (not a.stage or not a.publish or not a.standing_operator_consent or a.rama_only or not a.expected_market_close):
        p.error("explicit replay requires the full approved operator release path")
    if a.publish and not a.stage:
        p.error("publishing requires --stage")
    if a.approved_head and not HEX40.fullmatch(a.approved_head):
        p.error("bad approved head SHA")
    if not 60<=a.wait_seconds<=3600: p.error("bad wait")
    try:
        combined,identity,created=(stage(a, extension_receivers=extension_receivers)
                                   if extension_receivers else stage(a))
        if combined is None:
            if a.replay_current_pages:
                if getattr(a,"_extension_holds",[]) or getattr(a,"_stress_hold",False) or getattr(a,"_pair_hold",False) or getattr(a,"_equity_hold",False) or a.independent_only:
                    raise Hold("PAGES_REPLAY_SOURCE_NOT_FULLY_QUALIFIED")
                assert_standing_operator_authority()
                result=replay_current_pages(identity["platform_main"],a.wait_seconds)
                print(json.dumps({"status":"EXPLICIT_SAME_CLOSE_PAGES_REPLAY_PASS",
                    "provenance":identity,"deployment":result,
                    "public_deployment":True,"actions_dispatched":True},sort_keys=True))
                return 0
            if (a.independent_only or a.release_group) and a.publish:
                commit=identity["platform_main"]
                if gh(f"repos/{HOST}/git/ref/heads/main")["object"]["sha"]!=commit:
                    raise Hold("INDEPENDENT_NO_CHANGE_MAIN_CHANGED")
                result=certify_independent_no_change(commit)
                if getattr(a, "_extension_evidence", {}):
                    result["extensions"] = verify_extension_hosted(commit, a._extension_evidence)
                if gh(f"repos/{HOST}/git/ref/heads/main")["object"]["sha"]!=commit:
                    raise Hold("INDEPENDENT_NO_CHANGE_MAIN_CHANGED")
                print(json.dumps({"status":"INDEPENDENT_NO_CHANGE_EXISTING_DEPLOYMENT_CERTIFIED",
                      "retained_due_to_hold":(["EquityAlpha"] if getattr(a,"_equity_hold",False) else [])+getattr(a,"_extension_holds",[])+(["Stress"] if getattr(a,"_stress_hold",False) else []),
                      "provenance":identity,"existing_deployment":result,
                      "public_deployment":False,"actions_dispatched":False},sort_keys=True))
                return 3 if (getattr(a,"_extension_holds",[]) or getattr(a,"_stress_hold",False) or getattr(a,"_pair_hold",False) or getattr(a,"_equity_hold",False)) else 0
            if a.publish and getattr(a, "_extension_evidence", {}):
                verify_extension_hosted(identity["platform_main"], a._extension_evidence)
            print(json.dumps({"status":"NO_CHANGE_ALREADY_PUBLISHED",
                  "provenance":identity,"model_refreshed":False,
                  "actions_dispatched":False,"public_deployment":False},sort_keys=True))
            return 3 if (getattr(a,"_extension_holds",[]) or getattr(a,"_stress_hold",False) or getattr(a,"_pair_hold",False) or getattr(a,"_equity_hold",False)) else 0
        report={"status":"DRAFT_REVIEW_ONLY","pr":combined["number"],
                "head":combined["head"]["sha"],"created":created,
                "provenance":identity,"public_deployment":False}
        if a.publish:
            if a.rama_only:
                rama_options(a)
                a.approved_head=combined["head"]["sha"]
                print("RAMA_PER_RUN_OWNER_SCOPE "+a.approved_head,flush=True)
            elif a.standing_operator_consent:
                assert_standing_operator_authority()
                a.approved_head=combined["head"]["sha"]
                print("STANDING_OWNER_SCOPE_WITH_ONE_OPERATOR_CONFIRMATION "+
                      a.approved_head,flush=True)
            elif not a.approved_head:
                print("PUBLIC_RELEASE_REQUEST pr="+str(combined["number"])+
                      " pinned_head="+combined["head"]["sha"],flush=True)
                response=input("Type PUBLISH to authorize public Pages merge after CI: ").strip()
                if response!="PUBLISH": raise Hold("PUBLIC_RELEASE_NOT_AUTHORIZED")
                a.approved_head=combined["head"]["sha"]
            report=(publish(a,combined,extension_receivers=extension_receivers)
                    if extension_receivers else publish(a,combined))
        if a.release_group:
            report["operation_group"]=a.release_group
            report["retained_due_to_hold"]=(["EquityAlpha"] if getattr(a,"_equity_hold",False) else [])+getattr(a,"_extension_holds",[])+(["Stress"] if getattr(a,"_stress_hold",False) else [])
        print(json.dumps(report,sort_keys=True))
        return 0 if a.publish and not (getattr(a,"_extension_holds",[]) or getattr(a,"_stress_hold",False) or getattr(a,"_pair_hold",False) or getattr(a,"_equity_hold",False)) else 3
    except Hold as e:
        print(json.dumps({"status":"HOLD","reason":str(e),
                          "public_deployment_certified":False},sort_keys=True))
        return 2

if __name__=="__main__":
    sys.exit(main())
