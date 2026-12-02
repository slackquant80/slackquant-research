"""Deterministic review transport for independently qualified ADAA/PDS bytes.
No model computation, self-approval, Git write, public deployment or installation.
"""
import hashlib
import io
import json
import re
import zipfile

KEY = 'portfolio_version_lineage'
ADAA_META = 'ADAA_HOSTED_INTAKE_PROPOSAL.json'
PDS_META = 'PDS_HOSTED_INTAKE_PROPOSAL.json'


def need(ok, code):
    if not ok:
        raise ValueError(code)


def sha(raw):
    return hashlib.sha256(raw).hexdigest()


def canonical(value):
    return (json.dumps(value, sort_keys=True, ensure_ascii=False, separators=(',', ':'), allow_nan=False) + '\n').encode('utf-8')


def inventory(records):
    return {k: dict(sha256=sha(v), bytes=len(v)) for k,v in sorted(records.items())}


def archive(records):
    out = io.BytesIO()
    with zipfile.ZipFile(out, 'w', allowZip64=False) as z:
        for name, raw in sorted(records.items()):
            need(all(x not in ('', '.', '..') for x in name.split('/')) and '\\' not in name, 'TRANSPORT_PATH')
            info = zipfile.ZipInfo(name, (1980, 1, 1, 0, 0, 0))
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            z.writestr(info, raw, compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)
    data = out.getvalue()
    with zipfile.ZipFile(io.BytesIO(data)) as z:
        need(set(z.namelist()) == set(records) and len(z.namelist()) == len(records) and z.testzip() is None and all(z.read(k) == v for k,v in records.items()), 'TRANSPORT_READBACK')
    return data


def check_pair_values(gate, adaa, pds, line):
    """Compare source-owned aggregate targets and performance before transport."""
    import csv
    from math import isfinite
    def close(a,b):
        return type(a) in (int,float) and type(b) in (int,float) and isfinite(a) and isfinite(b) and abs(a-b)<=1e-10*max(1,abs(b))
    def number(s):
        x=float(s);need(isfinite(x),'PAIR_VALUE_NUMBER');return x
    def table(name):
        return list(csv.DictReader(io.StringIO(pds[gate.PDS_DATA+name].decode('utf-8-sig'))))
    m=re.fullmatch(r'\s*window\.ADAA_SNAPSHOT\s*=\s*(\{.*\})\s*;\s*',adaa['www/snapshot.js'].decode('utf-8-sig'),re.S)
    need(m is not None,'PAIR_VALUE_ADAA_PARSE');s=json.loads(m.group(1))
    html=pds[gate.PDS_HTML].decode('utf-8-sig');marker='window.PDL_DATA=';start=html.find(marker);end=html.find(';</script>',start+len(marker))
    need(html.count(marker)==1 and start>=0 and end>start,'PAIR_VALUE_PDS_PARSE')
    d=json.loads(html[start+len(marker):end]);c=d['cockpit'];q=c['full']['CORE_USD'];e=c['effective'];n=c['next_target'];ready=line['decision_state']=='TARGET_READY'
    pending=not ready and s['decision_clock'].get('preview_status')=='NOT_ACTIVE'
    if pending:
        need(s['decision_clock'].get('preview_pending_dependency')=='UNRATE_LAA_INFORMATION_STATE'
             and n.get('pending_dependency')=='UNRATE_LAA_INFORMATION_STATE'
             and n['core'] is n['adaptive'] is n['execution'] is n['state'] is n['risk_budget'] is None
             and d['pds_forward_preview']['available'] is d['adaptive_preview']['available'] is False
             and not d['pds_forward_preview']['summary'] and not d['adaptive_preview']['summary'],'PAIR_VALUE_PENDING')
    need(s['snapshot_meta'][KEY]==d['meta'][KEY]==line and n['status']==('PENDING_SOURCE_PREVIEW' if pending else 'TARGET_READY' if ready else 'PREVIEW'),'PAIR_VALUE_STATE')
    assets=gate.ADAA_TICKERS;rows=s['portfolio_state'];field='Target_Ready' if ready else 'Preview_Target'
    need(len(rows)==len(assets) and {r['Asset'] for r in rows}==assets and set(c['assets'])==assets and len(c['assets'])==len(assets),'PAIR_VALUE_ASSETS')
    if pending:need(all(r[field] is r['Preview_Delta'] is None for r in rows),'PAIR_VALUE_PENDING_BOOK')
    for key,book in [('Official_Target',e['core']),('Current_Drift',e['core_drift'])]+([] if pending else [(field,n['core'])]):
        need(set(book)==assets and all(close(r[key],book[r['Asset']]) for r in rows),'PAIR_VALUE_TARGET')
    monitor=s['decision_monitor'];mt=q['current_mtd']
    need(monitor['market_data_through']==line['market_through'] and (monitor['current_mtd_usd'] is mt is None and monitor['current_mtd_through'] is q['current_through'] is None if ready else close(monitor['current_mtd_usd'],mt) and monitor['current_mtd_through']==q['current_through']==line['market_through']),'PAIR_VALUE_MTD')
    returns=s['completed_returns'];monthly=returns['monthly'];annual=returns['annual']
    need(monthly==q['completed_monthly'] and annual==q['annual'] and q['end']==s['performance']['supportEnd'] and q['start']==s['performance']['supportStart'],'PAIR_VALUE_COMPLETED')
    core=gate.check_v2_core_rows(table('public_core_monthly_returns.csv'),'period',complete=True)
    need([r['period'] for r in core]==[r['month'] for r in monthly] and all(close(number(r['net_return']),v['net_return']) for r,v in zip(core,monthly)),'PAIR_VALUE_CSV_MONTHLY')
    hist=s['portfolio_history_display'];p_hist=c['history']['core']
    need(len(hist)==len(p_hist) and all(a['Status']==p['status'] and a['Signal Month']==p['signal_period'] and a['Holding Month']==p['holding_period'] and all(close(a[k],p[k]) for k in assets) for a,p in zip(hist,p_hist)),'PAIR_VALUE_HISTORY')
    completed={r['Holding Month']:r for r in hist if r['Status'] in ('HISTORY','OFFICIAL') and r['Holding Month']<=line['completed_holding_month_cutoff']}
    seen={}
    for r in table('public_active_core_asset_targets.csv'):
        m=r['holding_month'];a=r['asset_id'];w=number(r['aggregate_weight'])
        need(m in completed and a in assets and r['signal_period']==completed[m]['Signal Month'] and r['portfolio_id']=='PDS_ACTIVE_CORE' and w>0 and (m,a) not in seen,'PAIR_VALUE_CSV_TARGET_SCOPE')
        seen[m,a]=w
    need(set(seen)=={(m,a) for m,r in completed.items() for a in assets if r[a]>0} and all(close(w,completed[m][a]) for (m,a),w in seen.items()),'PAIR_VALUE_CSV_TARGET')
    return line


OWNER_POLICY_BLOB = 'c9e5d6c4efdb6eda80744bccf9602582cfe0464f'
OWNER_SEAL = 'f7303026f996babf235ea16133e0f25516d76c26f42b94e0a9bb2ecf00c320d8'
OWNER_BASIS = 'OWNER_EXISTING_DERIVED_OUTPUT_POLICY_CONTINUATION__NO_INDEPENDENT_LICENSE_CERTIFICATION'
PROSPECTIVE_OWNER_POLICY_BLOB = '2210bdbd58666c17d5fb7b8f58a76e4e699f468e'
PROSPECTIVE_OWNER_SEAL = 'd8182823ebbc20fd295533f03a50b74032236bba30d1eda54f974e8b4ec7df4c'
PROSPECTIVE_OWNER_BASIS = 'OWNER_PROSPECTIVE_DERIVED_OUTPUT_POLICY_CONTINUATION__NO_INDEPENDENT_LICENSE_CERTIFICATION'


# Existing main model-publication scope, not a new vendor license attestation.
RECURRING_MODEL_POLICY_BLOB = '51949346070480106fafc4b34a18e7172ff5a990'
# Historical reviewed intake receipts remain replayable. The coordinator still
# requires the exact current MAIN policy bytes for any new release.
RECURRING_MODEL_POLICY_BLOBS = frozenset((RECURRING_MODEL_POLICY_BLOB, '097389b21b327cc562000e587b78c0af5b193485'))
RECURRING_MODEL_BASIS = 'OWNER_EXISTING_MODEL_OUTPUT_SCOPE__LICENSE_NOT_INDEPENDENTLY_CERTIFIED'


def review_basis(review, expected_source_commit):
    """Accept separately identified owner policy for private intake only.
    Never manufacture an independent review or grant public-release authority.
    This exception is bound to the one exact approved initial candidate.
    """
    fields = {'contract','status','authority','release','source_commit',KEY,'adaa_files','pds_files'}
    need(review.get('authority')=='INTAKE_REVIEW_ONLY' and review.get('release') is False and review.get('source_commit')==expected_source_commit,'TRANSPORT_REVIEW_AUTHORITY')
    if review.get('contract')=='ADAA_PDS_INDEPENDENT_SOURCE_REVIEW_V2':
        need(set(review)==fields and review['status']=='PASS_SOURCE_RIGHTS_RAW_PARITY_REVIEW_ONLY','TRANSPORT_REVIEW_SCOPE')
        return {}
    if review.get('contract')=='ADAA_PDS_RECURRING_MODEL_POLICY_INTAKE_V1':
        need(set(review)==fields|{'owner_policy_raw','final_seal','independent_license_certification'}
             and review.get('status')=='EXISTING_MODEL_OUTPUT_SCOPE_INTAKE_ONLY'
             and review.get('independent_license_certification')=='NOT_CERTIFIED','TRANSPORT_RECURRING_REVIEW_SCOPE')
        raw=review['owner_policy_raw'].encode('utf-8')
        policy_blob=hashlib.sha1(b'blob '+str(len(raw)).encode()+b'\0'+raw).hexdigest()
        need(policy_blob in RECURRING_MODEL_POLICY_BLOBS,'TRANSPORT_RECURRING_POLICY_PIN')
        policy=json.loads(raw)
        seal=review['final_seal'];line=review[KEY]
        need(policy['contract']=='SLACKQUANT_PAIRED_PUBLIC_MODEL_V1'
             and policy['authority']=='PUBLIC_RESEARCH_NO_PORTFOLIO_AUTHORITY'
             and line['architecture']==policy['architecture']
             and line['version_id']==policy['version_id']
             and line['market_through']>policy['initial_market_through'],'TRANSPORT_RECURRING_MODEL_SCOPE')
        need(seal.get('contract')=='ADAA_PDS_FINAL_SOURCE_CANDIDATE_V2'
             and seal.get('authority')=='INTAKE_REVIEW_ONLY' and seal.get('release') is False
             and seal.get('independent_final_byte_review')=='NOT_GRANTED'
             and seal.get('rights_review_basis')=='OWNER_EXISTING_MODEL_OUTPUT_SCOPE_NOT_LICENSE_CERTIFICATION'
             and seal.get('external_draft_evidence_sha256') is None
             and all(re.fullmatch(r'[a-f0-9]{64}',str(seal.get(k,''))) for k in
                     ('source_draft_sha256','owner_continuation_raw_preflight_sha256'))
             and all(review[k]==seal[k] for k in (KEY,'adaa_files','pds_files')),
             'TRANSPORT_RECURRING_SEAL')
        return {'review_basis':RECURRING_MODEL_BASIS,'independent_license_certification':'NOT_CERTIFIED','owner_policy_blob':policy_blob}
    need(set(review)==fields|{'owner_policy_raw','final_seal','independent_license_certification'} and review.get('contract')=='ADAA_PDS_OWNER_POLICY_INTAKE_V1' and review.get('status')=='OWNER_POLICY_CONTINUATION_INTAKE_ONLY' and review.get('independent_license_certification')=='NOT_CERTIFIED','TRANSPORT_OWNER_REVIEW_SCOPE')
    raw=review['owner_policy_raw'].encode('utf-8')
    policy_blob=hashlib.sha1(b'blob '+str(len(raw)).encode()+b'\0'+raw).hexdigest()
    need(policy_blob in (OWNER_POLICY_BLOB,PROSPECTIVE_OWNER_POLICY_BLOB),'TRANSPORT_OWNER_POLICY_PIN')
    prospective=policy_blob==PROSPECTIVE_OWNER_POLICY_BLOB
    expected_seal=PROSPECTIVE_OWNER_SEAL if prospective else OWNER_SEAL
    policy=json.loads(raw)
    need(policy['source_commit']==expected_source_commit and policy['final_source_sha256']==expected_seal and policy['release'] is policy['public_release_authorized'] is policy['operational_install_authorized'] is False and policy['independent_license_certification']=='NOT_CERTIFIED','TRANSPORT_OWNER_POLICY_AUTHORITY')
    seal=review['final_seal']
    sealraw=json.dumps(seal,sort_keys=True,separators=(',',':'),allow_nan=False).encode('utf-8')
    need(sha(sealraw)==expected_seal and seal['release'] is False and seal['independent_final_byte_review']=='NOT_GRANTED' and seal['source_draft_sha256']==policy['source_draft_sha256'] and seal['owner_continuation_raw_preflight_sha256']==policy['raw_parity_receipt_sha256'],'TRANSPORT_OWNER_SEAL')
    need(all(review[k]==seal[k] for k in (KEY,'adaa_files','pds_files')),'TRANSPORT_OWNER_INVENTORY')
    if prospective:
        need(policy['contract']=='ADAA_OWNER_PROSPECTIVE_SOURCE_POLICY_V1' and policy['historical_continuity']=='NOT_ASSERTED' and seal['rights_review_basis']=='OWNER_PROSPECTIVE_EXISTING_POLICY_CONTINUATION_NOT_LICENSE_CERTIFICATION','TRANSPORT_PROSPECTIVE_OWNER_SCOPE')
    return {'review_basis':PROSPECTIVE_OWNER_BASIS if prospective else OWNER_BASIS,'independent_license_certification':'NOT_CERTIFIED','owner_policy_blob':policy_blob}


def assemble(gate, adaa, pds, review_raw, *, expected_review, expected_source_commit):
    """Pack only exact reviewed bytes. Never convert SHADOW_ONLY to PUBLIC_SAFE.

    The independent path is unchanged. The exact initial owner-policy path is
    separately identified and restricted to intake review. Neither certifies
    licenses by itself or grants public release; main admission remains mandatory.
    """
    need(re.fullmatch(r'[a-f0-9]{64}', expected_review) and sha(review_raw) == expected_review, 'TRANSPORT_REVIEW_PIN')
    need(re.fullmatch(r'[a-f0-9]{40}', expected_source_commit), 'TRANSPORT_SOURCE_COMMIT')
    review = json.loads(review_raw)
    basis=review_basis(review,expected_source_commit)
    need(set(adaa) == gate.ADAA_V2_FILES and set(pds) == gate.PDS_V2_SOURCE_PATHS, 'TRANSPORT_INVENTORY')
    need(all(type(v) is bytes and 0 < len(v) <= 24*1024*1024 for v in adaa.values()) and sum(map(len,adaa.values())) <= 48*1024*1024, 'TRANSPORT_ADAA_SIZE')
    need(all(type(v) is bytes and 0 < len(v) <= 150*1024*1024 for v in pds.values()) and sum(map(len,pds.values())) <= 300*1024*1024, 'TRANSPORT_PDS_SIZE')
    need(review['adaa_files'] == inventory(adaa) and review['pds_files'] == inventory(pds), 'TRANSPORT_REVIEW_BYTES')
    line = gate.check_pds_v2_source(pds)
    need(line == review[KEY], 'TRANSPORT_PAIRED_LINEAGE')
    common = dict(stage='INTAKE_REVIEW_ONLY',release_authorized=False,public_deployment_authorized=False,source_commit=expected_source_commit,source_review_sha256=expected_review,**{KEY:line},**basis)
    ap = dict(common,contract=gate.ADAA_V2_TRANSPORT,source_owner='slackquant80/research-multiasset',market_data_through=line['market_through'],files=inventory(adaa))
    ar = gate.check_adaa_v2_source(adaa,ap)
    need(ar[KEY] == line, 'TRANSPORT_PAIRED_LINEAGE')
    check_pair_values(gate,adaa,pds,line)
    export = json.loads(pds[gate.PDS_SOURCE_MANIFEST]);disclosure = json.loads(pds[gate.PDS_DISCLOSURE])
    clock = dict(canonical_official_signal=line['signal_period'],canonical_holding_month=gate.month_after(line['signal_period']),canonical_mark_through=line['market_through'],compatibility_released_signal=disclosure['latest_released_signal_period'],compatibility_eligible_signal=disclosure['latest_eligible_signal_period'],compatibility_completed_through=disclosure['completed_holding_month_cutoff'],source_program_version=str(export.get('source_program_version') or ''),source_rs03_version=str(export.get('source_rs03_version') or ''),source_export_manifest_sha256=sha(pds[gate.PDS_SOURCE_MANIFEST]),canonical_mirror_receipt_sha256=sha(pds[gate.PDS_MARK]))
    pp = dict(common,contract=gate.PDS_V2_TRANSPORT,publication_pipeline='PENDING_SLACKQUANT_HOSTED_INTAKE',derived_platform_bindings='NOT_INCLUDED_REBUILD_AND_VALIDATE_IN_DEPLOYMENT_REPO',adaa_f2r_live_evidence='NOT_INCLUDED_REVIEW_REQUIRED',live_site_verified=False,files=inventory(pds),clock=clock)
    aa = canonical(ap);pa = canonical(pp)
    flat = {k.rsplit('/',1)[-1]:v for k,v in adaa.items()}
    need(len(flat)==len(adaa) and ADAA_META not in flat, 'TRANSPORT_FLAT_COLLISION')
    flat[ADAA_META]=aa
    pds_zip = archive({**pds,PDS_META:pa})
    # Separate transport types are retained for existing receivers; one pair pin
    # connects both independently reviewed source inventories.
    return dict(adaa_assets=flat,pds_zip=pds_zip,receipt=dict(contract='ADAA_PDS_PAIRED_TRANSPORT_V2',authority='INTAKE_REVIEW_ONLY',release=False,source_commit=expected_source_commit,source_review_sha256=expected_review,adaa_manifest_sha256=sha(aa),pds_zip_sha256=sha(pds_zip),**{KEY:line},**basis))


def check_pair(adaa_proposal_raw,pds_proposal_raw,*,expected_review,expected_commit):
    """Compare exact two proposal envelopes, not a self-issued admission policy."""
    a,p = (json.loads(x) for x in (adaa_proposal_raw,pds_proposal_raw))
    need(a.get('contract')=='ADAA_HOSTED_INTAKE_PROPOSAL_V2' and p.get('contract')=='PDS_HOSTED_ARTIFACT_INTAKE_PROPOSAL_V2','TRANSPORT_PAIR_VERSION')
    need(re.fullmatch(r'[a-f0-9]{64}',expected_review) and re.fullmatch(r'[a-f0-9]{40}',expected_commit),'TRANSPORT_PAIR_PINS')
    need(all(x.get('source_review_sha256')==expected_review and x.get('source_commit')==expected_commit and x.get('stage')=='INTAKE_REVIEW_ONLY' and x.get('release_authorized') is False and x.get('public_deployment_authorized') is False for x in (a,p)),'TRANSPORT_PAIR_REVIEW')
    need(isinstance(a.get(KEY),dict) and a[KEY]==p.get(KEY),'TRANSPORT_PAIR_LINEAGE')
    fields=('review_basis','independent_license_certification','owner_policy_blob')
    need(all(a.get(k)==p.get(k) for k in fields),'TRANSPORT_PAIR_BASIS')
    accepted=((None,None,None),(OWNER_BASIS,'NOT_CERTIFIED',OWNER_POLICY_BLOB),(PROSPECTIVE_OWNER_BASIS,'NOT_CERTIFIED',PROSPECTIVE_OWNER_POLICY_BLOB))
    accepted+=tuple((RECURRING_MODEL_BASIS,'NOT_CERTIFIED',pin) for pin in RECURRING_MODEL_POLICY_BLOBS)
    need(tuple(a.get(k) for k in fields) in accepted,'TRANSPORT_PAIR_BASIS')
    return a[KEY]


def prepare_pair(gate, adaa_receiver, pds_receiver, app, adaa_dir, pds_path, review_raw, *, expected_review, expected_commit, expected_adaa_manifest, expected_pds_zip):
    """Run both existing receivers on the same immutable pair before any writes."""
    from pathlib import Path
    a_dir=Path(adaa_dir);p_path=Path(pds_path);app=Path(app)
    need(a_dir.is_dir() and not a_dir.is_symlink() and p_path.is_file() and not p_path.is_symlink(),'PAIR_INPUT_SCOPE')
    names={n.rsplit('/',1)[-1]:n for n in gate.ADAA_V2_FILES}
    need(len(names)==len(gate.ADAA_V2_FILES) and set(x.name for x in a_dir.iterdir())==set(names)|{ADAA_META},'PAIR_INPUT_INVENTORY')
    flat={}
    for item in a_dir.iterdir():
        need(item.is_file() and not item.is_symlink() and 0<item.stat().st_size<=24*1024*1024,'PAIR_INPUT_FILE')
        flat[item.name]=item.read_bytes()
    need(sum(map(len,flat.values()))<=48*1024*1024 and sha(flat[ADAA_META])==expected_adaa_manifest,'PAIR_ADAA_MANIFEST_PIN')
    need(p_path.stat().st_size<=300*1024*1024,'PAIR_ZIP_SIZE')
    p_raw=p_path.read_bytes();need(sha(p_raw)==expected_pds_zip,'PAIR_PDS_ZIP_PIN')
    adaa={full:flat[short] for short,full in names.items()};ap=json.loads(flat[ADAA_META])
    prior=gate.decode((app/gate.ADAA_SNAPSHOT).read_bytes(),gate.ADAA_SNAPSHOT)
    # decode(snapshot.js) returns metadata; the receiver needs the entire snapshot.
    prior_js=(app/gate.ADAA_SNAPSHOT).read_text(encoding='utf-8-sig')
    match=re.fullmatch(r'\s*window\.ADAA_SNAPSHOT\s*=\s*(\{.*\})\s*;\s*',prior_js,re.S)
    need(match is not None and json.loads(match.group(1))['snapshot_meta']==prior,'PAIR_PRIOR_SNAPSHOT')
    ar=adaa_receiver.verify(adaa,ap,previous=json.loads(match.group(1)))
    import tempfile
    with tempfile.TemporaryDirectory(prefix='paired_transport_') as td:
        fixed=Path(td)/'candidate.zip';fixed.write_bytes(p_raw)
        pds,clock=pds_receiver.verify_archive(fixed,app)
    with zipfile.ZipFile(io.BytesIO(p_raw)) as z: pp=z.read(PDS_META)
    line=check_pair(flat[ADAA_META],pp,expected_review=expected_review,expected_commit=expected_commit)
    need(line==ar[KEY]==clock[KEY],'PAIR_RECEIVER_LINEAGE')
    rebuilt=assemble(gate,adaa,pds,review_raw,expected_review=expected_review,expected_source_commit=expected_commit)
    # Compression can differ by zlib version; the externally pinned archive hash
    # and exact uncompressed member equality are the portable checks.
    with zipfile.ZipFile(io.BytesIO(rebuilt['pds_zip'])) as z:
        need(rebuilt['adaa_assets']==flat and z.read(PDS_META)==pp and all(z.read(k)==v for k,v in pds.items()),'PAIR_TRANSPORT_REPLAY')
    return adaa,pds,clock,line


def stage_pair(gate,pds_receiver,app,adaa,pds,line):
    """Review workspace only. Roll back all bounded files on an ordinary failure.

    Existing coordinator/main policy remains the sole admission authority.
    Caller runs the normal complete platform validation before any commit.
    """
    from pathlib import Path
    app=Path(app)
    need(set(adaa)==gate.ADAA_V2_FILES and set(pds)==gate.PDS_V2_SOURCE_PATHS,'PAIR_STAGE_SCOPE')
    mapped={p:adaa['www/'+p.rsplit('/',1)[-1]] for p in gate.ADAA_ASSETS|{gate.ADAA_SNAPSHOT,gate.ADAA_EVIDENCE}}
    derived={gate.PDS_BINDING,gate.PDS_SUMMARY,'src/data/pdsPublicSnapshot.ts','src/app/systems/pds/dashboard/page.tsx'}
    paths=set(mapped)|set(pds)|derived
    backup={}
    for rel in sorted(paths):
        path=app/rel
        need(path.parent.is_dir() and not path.is_symlink() and path.resolve().is_relative_to(app.resolve()) and not any(x.is_symlink() for x in path.parents if x!=app.parent),'PAIR_STAGE_PATH')
        need(not path.exists() or path.is_file(),'PAIR_STAGE_FILE')
        backup[rel]=path.read_bytes() if path.exists() else None
    try:
        for rel,raw in mapped.items():(app/rel).write_bytes(raw)
        pds_receiver.apply_to_review_workspace(pds,app,paired=True)
        need(all((app/rel).read_bytes()==raw for rel,raw in {**mapped,**pds}.items()),'PAIR_STAGE_SOURCE_COPY')
        # Actual staged tree, not a fabricated receipt or version approval.
        files={rel:(app/rel).read_bytes() for rel in set(gate.PATHS)|gate.ADAA_ASSETS|gate.PDS_ASSETS|{gate.PDS_DATA+n for n in gate.DATA_NAMES}|{gate.ADAA_EVIDENCE,gate.PDS_SUMMARY}}
        for prefix in ('public/assets/systems/adaa/','public/assets/systems/pds/',gate.PDS_DATA):
            actual={x.relative_to(app).as_posix() for x in (app/prefix).rglob('*') if x.is_file() or x.is_symlink()}
            need(actual=={p for p in files if p.startswith(prefix)},'PAIR_STAGE_UNEXPECTED_PUBLIC_PATH')
        blobs={gate.git_blob_id(raw):raw for raw in files.values()};tree={k:gate.git_blob_id(v) for k,v in files.items()}
        need(gate.read_state(tree,blobs.__getitem__)['lineage']==line,'PAIR_STAGE_FINAL_BINDING')
    except BaseException:
        for rel,raw in backup.items():
            path=app/rel
            if raw is None:path.unlink(missing_ok=True)
            else:path.write_bytes(raw)
        raise
    return {'authority':'INTAKE_REVIEW_ONLY','release':False,KEY:line,'files':len(paths)}
