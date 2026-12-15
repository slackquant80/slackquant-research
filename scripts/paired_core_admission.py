"""Proposed SlackQuant admission gate; no publication or portfolio authority.
Call with the trusted platform main tree and selected source-owned overlay.
The V2 policy must be independently approved on main, never in the overlay.
"""
from datetime import date
import json
import re

PDS_MARK = 'public/assets/systems/pds/PDS_PUBLIC_DASHBOARD_RECEIPT.json'
PDS_BINDING = 'public/data/systems/pds/PDS_PUBLIC_BINDING_RECEIPT.json'
ADAA_SNAPSHOT = 'public/assets/systems/adaa/snapshot.js'
POLICY = 'scripts/adaa-pds-version-admission-policy.json'
KEY = 'portfolio_version_lineage'
PATHS = (PDS_MARK, PDS_BINDING, ADAA_SNAPSHOT)
ARCH = 'ADAA_INTEGRATED_USD_V2'
LEGACY = 'ADAA_PLUS_F2R_LEGACY'
HASH = re.compile(r'[0-9a-f]{64}')
BLOB = re.compile(r'[0-9a-f]{40}')
ADAA_ASSETS = {'public/assets/systems/adaa/'+x for x in ('index.html', 'dashboard.js', 'adaa-theme.css', 'ADAA_Portfolio_Target_History.xlsx')}
PDS_ASSETS = {'public/assets/systems/pds/'+x for x in ('Portfolio_Decision_System_Public.html', 'PDS_Portfolio_History_Current_Definition.xlsx')}
PDS_DATA = 'public/data/systems/pds/'
DATA_NAMES = {'PDS_PERFORMANCE_CLOCK_RECEIPT.json', 'public_active_core_asset_targets.csv',
              'public_core_calendar_returns.csv', 'public_core_monthly_returns.csv',
              'public_core_performance_path.csv', 'public_core_performance_summary.csv',
              'public_core_strategy_roster.csv', 'public_disclosure_state.json',
              'public_export_manifest.json', 'public_fx_calendar_returns.csv',
              'public_fx_hedge_history.csv', 'public_fx_performance_path.csv',
              'public_fx_performance_summary.csv', 'public_recent_12m_returns.csv',
              'public_recent_12m_returns.xlsx', 'public_system_identity.json', 'public_variants.json'}

FIELDS = {'contract', 'architecture', 'version_id', 'market_through',
          'signal_period', 'completed_holding_month_cutoff',
          'shared_view_sha256', 'core_target_sha256', 'completed_usd_ledger_sha256',
          'current_usd_ledger_sha256', 'separate_f2r_capital', 'adaa_fx_applied'}

FIELDS_V2 = FIELDS | {'decision_state', 'effective_execution_close', 'ready_target_sha256', 'ready_execution_close'}


def need(ok, reason):
    if not ok:
        raise ValueError(reason)


def month_after(month):
    d=date.fromisoformat(month+'-01')
    return f'{d.year+(d.month==12):04d}-{d.month%12+1:02d}'


def check_lineage_clock(line):
    """V2 distinguishes an executed target from the unexecuted month-end target."""
    need(isinstance(line,dict) and line.get('contract') in ('SLACKQUANT_SHARED_CORE_LINEAGE_V1','SLACKQUANT_SHARED_CORE_LINEAGE_V2'),'PAIR_VERSION_CONTRACT')
    v2=line['contract']=='SLACKQUANT_SHARED_CORE_LINEAGE_V2'
    need(set(line)==(FIELDS_V2 if v2 else FIELDS),'PAIR_LINEAGE_MISMATCH')
    need(all(isinstance(line[k],str) and HASH.fullmatch(line[k]) for k in ('shared_view_sha256','core_target_sha256','completed_usd_ledger_sha256')),'PAIR_DIGESTS')
    if not v2:
        need(isinstance(line['current_usd_ledger_sha256'],str) and HASH.fullmatch(line['current_usd_ledger_sha256']),'PAIR_DIGESTS')
        return
    d=line['market_through'];e=line['effective_execution_close'];s=line['signal_period'];cut=line['completed_holding_month_cutoff']
    need(all(isinstance(x,str) and date.fromisoformat(x).isoformat()==x for x in (d,e)) and date.fromisoformat(s+'-01').isoformat()==s+'-01' and e[:7]==d[:7]==month_after(s) and e<=d,'PAIR_EFFECTIVE_CLOCK')
    state=line['decision_state'];need(state in ('OFFICIAL','TARGET_READY'),'PAIR_DECISION_STATE')
    if state=='OFFICIAL':
        need(cut==s and isinstance(line['current_usd_ledger_sha256'],str) and HASH.fullmatch(line['current_usd_ledger_sha256']) and line['ready_target_sha256'] is line['ready_execution_close'] is None,'PAIR_OPEN_PARTITION')
    else:
        r=line['ready_execution_close'];h=line['ready_target_sha256']
        need(cut==d[:7] and line['current_usd_ledger_sha256'] is None and isinstance(h,str) and HASH.fullmatch(h),'PAIR_READY_PARTITION')
        need(isinstance(r,str) and date.fromisoformat(r).isoformat()==r and r>d and r[:7]==month_after(d[:7]),'PAIR_READY_CLOCK')


def check_lineage_transition(old,new):
    """Public chronology only; source receivers independently verify actual exchange closes."""
    if old['contract']!='SLACKQUANT_SHARED_CORE_LINEAGE_V2':return
    need(new['contract']==old['contract'],'PAIR_LINEAGE_DOWNGRADE')
    if new['market_through']==old['market_through']:
        need(new==old,'PAIR_SAME_CLOSE_REVIEW_REQUIRED');return
    if old['decision_state']=='TARGET_READY':
        need(new['decision_state']=='OFFICIAL' and new['effective_execution_close']==old['ready_execution_close'] and new['core_target_sha256']==old['ready_target_sha256'] and new['signal_period']==old['market_through'][:7],'PAIR_READY_EXECUTION_PARITY')
    elif new['market_through'][:7]==old['market_through'][:7]:
        need(all(new[k]==old[k] for k in ('core_target_sha256','effective_execution_close','signal_period')),'PAIR_EFFECTIVE_TARGET_CHANGED')


def decode(raw, path):
    s = raw.decode('utf-8-sig').strip()
    if path == ADAA_SNAPSHOT:
        m = re.fullmatch(r'window\.ADAA_SNAPSHOT\s*=\s*(\{.*\})\s*;', s, re.S)
        need(m is not None, 'PAIR_SNAPSHOT_PARSE')
        return json.loads(m.group(1))['snapshot_meta']
    return json.loads(s)


def require_tree_binding(tree, receipt, paths):
    pins = receipt.get('public_git_blobs')
    need(isinstance(pins, dict) and set(pins) == paths, 'PAIR_PUBLIC_FILE_SCOPE')
    need(all(isinstance(v, str) and BLOB.fullmatch(v) and tree.get(k) == v
             for k, v in pins.items()), 'PAIR_PUBLIC_BLOB_MISMATCH')


def read_state(tree, read_blob):
    need(all(path in tree for path in PATHS), 'PAIR_MISSING_RECEIPT')
    mark, binding, meta = (decode(read_blob(tree[path]), path) for path in PATHS)
    need(mark.get('status') == 'PASS' and binding.get('status') == 'PDS_SLACKQUANT_PUBLIC_BINDING_PASS'
         and meta.get('validation_status') == 'PASS_RAW_PARITY', 'PAIR_SOURCE_STATUS')
    present = [KEY in x for x in (mark, binding, meta)]
    if not any(present):
        need(mark.get('artifact') == 'PDS_PUBLIC_CANONICAL_MIRROR_V1'
             and binding.get('active_core_public_identity') == 'ADAA + F2R'
             and meta.get('contract_id') == 'ADAA_VIEW_SNAPSHOT_V1_0', 'PAIR_UNRECOGNIZED_LEGACY')
        return dict(architecture=LEGACY, lineage=None)
    need(all(present), 'PAIR_PARTIAL_VERSION')
    line = mark[KEY]
    need(isinstance(line, dict) and line == binding[KEY] == meta[KEY], 'PAIR_LINEAGE_MISMATCH')
    check_lineage_clock(line)
    need(line['architecture'] == ARCH
         and isinstance(line['version_id'], str) and re.fullmatch(r'[A-Za-z0-9_.-]{1,80}', line['version_id']) is not None,
         'PAIR_VERSION_CONTRACT')
    need(type(line['separate_f2r_capital']) in (int, float) and line['separate_f2r_capital'] == 0
         and line['adaa_fx_applied'] is False, 'PAIR_DOUBLE_FUNDING_OR_FX')
    d = line['market_through']
    need(isinstance(d, str) and date.fromisoformat(d).isoformat() == d
         and d == mark['official_mark_through'] == meta['market_data_through'], 'PAIR_MARK_CLOCK')
    for k in ('signal_period', 'completed_holding_month_cutoff'):
        need(isinstance(line[k], str) and date.fromisoformat(line[k]+'-01').isoformat() == line[k]+'-01', 'PAIR_MONTH_CLOCK')
    need(line['signal_period'] == mark['official_signal_period'] == meta['official_signal_month']
         and line['completed_holding_month_cutoff'] == binding['completed_holding_month_cutoff'], 'PAIR_COMPLETED_CLOCK')
    need(binding.get('active_core_public_identity') == 'ADAA' and meta.get('contract_id') == 'ADAA_VIEW_SNAPSHOT_V2_0', 'PAIR_ARCHITECTURE_LABEL')
    need(meta.get('snapshot_class') == 'PUBLIC_SAFE' and meta.get('canonical_calculation_source') == 'CANONICAL_ADAA_CALCULATION_AUTHORITY'
         and meta.get('final_decision_asset_count') == 18 and binding.get('authority') == 'PUBLIC_RESEARCH_NO_PORTFOLIO_AUTHORITY'
         and mark.get('environment_specific_values_embedded') is False, 'PAIR_PUBLIC_AUTHORITY')
    # Git tree IDs bind the complete public deliverables without downloading every
    # large artifact. Independent source receivers still validate SHA256/semantics.
    require_tree_binding(tree, mark, PDS_ASSETS)
    scope = {k for k in tree if k.startswith(('public/assets/systems/adaa/', 'public/assets/systems/pds/', PDS_DATA))}
    need(scope == set(PATHS)|ADAA_ASSETS|PDS_ASSETS|{PDS_DATA+x for x in DATA_NAMES}, 'PAIR_UNBOUND_PUBLIC_PATH')
    if line['contract']=='SLACKQUANT_SHARED_CORE_LINEAGE_V2':
        check_component_roster(meta,line)
        check_integrated_public_evidence(tree, meta, binding, line, read_blob)
    else:
        # Earlier research-only OPEN contract remains readable for regression.
        require_tree_binding(tree, meta, ADAA_ASSETS)
        require_tree_binding(tree, binding, {PDS_DATA+x for x in DATA_NAMES})
    return dict(architecture=ARCH, lineage=line)


PUBLIC_MODEL_POLICY = 'scripts/adaa-pds-public-model-policy.json'

def check_public_model_policy(tree, read_blob, *, initial=False):
    """Public model publication does not certify account execution or installation."""
    policy=decode(read_blob(tree[PUBLIC_MODEL_POLICY]), PUBLIC_MODEL_POLICY)
    state=read_state(tree, read_blob)
    line=state['lineage']
    need(policy.get('contract')=='SLACKQUANT_PAIRED_PUBLIC_MODEL_V1'
         and policy.get('authority')=='PUBLIC_RESEARCH_NO_PORTFOLIO_AUTHORITY'
         and policy.get('architecture')==ARCH and state['architecture']==ARCH
         and line['version_id']==policy.get('version_id')
         and line['market_through']>=policy.get('initial_market_through','9999'),
         'PAIR_PUBLIC_MODEL_POLICY')
    if initial or line['market_through']==policy['initial_market_through']:
        pins=policy['initial_blobs']
        scope={p for p in tree if p.startswith(('public/assets/systems/adaa/',
                'public/assets/systems/pds/', 'public/data/systems/adaa/', PDS_DATA))
                or p in ('src/data/pdsCanonicalSummary.ts','src/data/pdsPublicSnapshot.ts')}
        revision=policy.get('same_close_reader_revision_blobs', {})
        allowed={'public/assets/systems/adaa/dashboard.js','public/assets/systems/adaa/snapshot.js'}
        need(not revision or set(revision)==allowed, 'PAIR_PUBLIC_MODEL_READER_SCOPE')
        revised={**pins, **revision}
        need(scope==set(pins), 'PAIR_PUBLIC_MODEL_READER_SCOPE')
        original=all(tree[p]==v for p,v in pins.items())
        reader_revision=bool(revision) and all(tree[p]==v for p,v in revised.items())
        need(scope==set(pins) and (original or reader_revision)
             and line['shared_view_sha256']==policy['initial_shared_view_sha256'],
             'PAIR_PUBLIC_MODEL_INITIAL_BYTES')
    return state


def admit(main, overlay, read_blob):
    """Check version compatibility before PR staging and again before merge.
    The initial V2 policy is intentionally not created by this patch. Existing
    approved legacy flows retain the existing coordinator's market-clock gates.
    """
    need(POLICY not in overlay and PUBLIC_MODEL_POLICY not in overlay, 'PAIR_POLICY_SELF_APPROVAL')
    old = read_state(main, read_blob)
    new = read_state({**main, **overlay}, read_blob)
    if new['architecture'] == LEGACY:
        need(old['architecture'] == LEGACY, 'PAIR_LEGACY_ROLLBACK')
        return new
    # Trusted main-only admission. A private receipt or a candidate policy
    # cannot authorize migration. Policy shape remains proposed until approval.
    if POLICY not in main and PUBLIC_MODEL_POLICY in main:
        # Public model-only refresh: retain source lineage, clock and atomicity.
        state=check_public_model_policy({**main, **overlay}, read_blob, initial=old['architecture']==LEGACY)
        if old['architecture']==ARCH:
            need(old['lineage']['version_id']==state['lineage']['version_id'], 'PAIR_UNAPPROVED_VERSION_TRANSITION')
            need(state['lineage']['market_through']>=old['lineage']['market_through'], 'PAIR_STALE_MARK')
            check_lineage_transition(old['lineage'],state['lineage'])
        if old!=state:
            need(all(p in overlay and overlay[p]!=main.get(p) for p in PATHS), 'PAIR_ATOMIC_RECEIPTS_REQUIRED')
        return state
    need(POLICY in main, 'PAIR_VERSION_NOT_ADMITTED')
    policy = decode(read_blob(main[POLICY]), POLICY)
    line = new['lineage']
    need(line['contract']=='SLACKQUANT_SHARED_CORE_LINEAGE_V2', 'PAIR_PRODUCTION_V2_REQUIRED')
    need(isinstance(policy, dict) and isinstance(policy.get('initial_shared_view_sha256'), str) and HASH.fullmatch(policy['initial_shared_view_sha256']), 'PAIR_POLICY_HOLD')
    need(policy == {'initial_shared_view_sha256': policy['initial_shared_view_sha256'],
                    'contract': 'SLACKQUANT_PAIRED_VERSION_ADMISSION_V1',
                    'status': 'ACTIVE', 'architecture': ARCH,
                    'version_id': line['version_id'],
                    'approved_from': LEGACY,
                    'operational_binding_qualified': True,
                    'public_export_qualified': True,
                    'full_cockpit_qualified': True,
                    'rollover_qualified': True}, 'PAIR_POLICY_HOLD')
    need(all(policy[k] is True for k in ('operational_binding_qualified', 'public_export_qualified', 'full_cockpit_qualified', 'rollover_qualified')), 'PAIR_POLICY_HOLD')
    if old['architecture'] == LEGACY:
        need(policy['initial_shared_view_sha256'] == line['shared_view_sha256'], 'PAIR_INITIAL_APPROVAL_MISMATCH')
    if old['architecture'] == ARCH:
        need(old['lineage']['version_id'] == line['version_id'], 'PAIR_UNAPPROVED_VERSION_TRANSITION')
        need(line['market_through'] >= old['lineage']['market_through'], 'PAIR_STALE_MARK')
        check_lineage_transition(old['lineage'],line)
    if old != new:
        need(all(p in overlay and overlay[p] != main.get(p) for p in PATHS), 'PAIR_ATOMIC_RECEIPTS_REQUIRED')
    return new


def f2r_ready_market_floor(state):
    """Qualify source-owned completed history when both prospective marks are absent.

    This is a public schema/clock check, not a substitute for source CI, the
    owner's completed exchange-close qualification or completed-evidence sync.
    Never relabel the completed close as an MTD or preview observation.
    """
    from math import isfinite
    need(state['schema_version']=='2.0' and state['system']['short_name']=='F2R','F2R_READY_SCHEMA')
    live=state['live_state'];off=live['official'];mtd=live['current_mtd'];pre=live['preview'];p=state['completed_performance']
    need(mtd['available'] is pre['available'] is False,'F2R_READY_AVAILABILITY')
    need(mtd['authority']=='MODEL_PORTFOLIO_MARK' and mtd['as_of_date'] is mtd['mtd_return'] is None,'F2R_READY_MTD')
    need(pre['signal_period'] is pre['prospective_holding_month'] is pre['market_cutoff_date'] is None and pre['holdings']==[],'F2R_READY_PREVIEW')
    floor=p['support_end'];month=p['completed_through_month']
    need(isinstance(floor,str) and date.fromisoformat(floor).isoformat()==floor==p['as_of_date'] and floor[:7]==month==off['signal_period'] and off['holding_month']==mtd['holding_month']==month_after(month),'F2R_READY_CLOCK')
    need(p['identity']=='CURRENT_CANONICAL_MODEL_PORTFOLIO' and p['version_splice'] is False and p['performance_clock_policy']=='OPCLOCK-001_v1.0' and p['growth_frequency']==p['drawdown_frequency']=='DAILY','F2R_READY_PERFORMANCE_IDENTITY')
    holdings=off['holdings']
    need(isinstance(holdings,list) and len(holdings)==len({h['asset'] for h in holdings})==4 and all(type(h['target_weight']) in (int,float) and isfinite(h['target_weight']) and abs(h['target_weight']-.25)<=1e-10 for h in holdings),'F2R_READY_TOP4')
    rows=p['monthly_returns'];growth=p['growth_series'];draw=p['drawdown_series']
    need(rows and rows[-1]['month']==month and all(r['is_partial'] is False for r in rows) and growth and draw and growth[-1]['date']==draw[-1]['date']==floor,'F2R_READY_COMPLETED_PATH')
    hist=state['historical_targets'];hr=hist['full_history']
    need(hist['identity']=='CURRENT_CANONICAL_MODEL_PORTFOLIO' and hist['policy']=='PERFPORT-001_v1.0' and hr and hr[-1]['holding_month']==month and month_after(hr[-1]['month'])==month and all(r['month']<off['signal_period'] for r in hr),'F2R_READY_TARGET_HISTORY')
    return floor


def f2r_completed_evidence(state, previous_evidence):
    """Project reviewed public completed history, never current MTD or preview.

    Caller must pin independently reviewed source bytes and stage both outputs
    in one Git tree. This projection is not a source-review or release grant.
    """
    from math import isfinite
    need(state['schema_version']=='2.0' and state['system']['short_name']=='F2R','F2R_EVIDENCE_SCHEMA')
    p=state['completed_performance']
    need(p['identity']=='CURRENT_CANONICAL_MODEL_PORTFOLIO' and p['version_splice'] is False and p['performance_clock_policy']=='OPCLOCK-001_v1.0' and p['growth_frequency']==p['drawdown_frequency']=='DAILY','F2R_EVIDENCE_IDENTITY')
    first=p['support_start'];last=p['support_end'];month=p['completed_through_month']
    need(date.fromisoformat(first).isoformat()==first and date.fromisoformat(last).isoformat()==last==p['as_of_date'] and last[:7]==month and first<=last,'F2R_EVIDENCE_CLOCK')
    need(previous_evidence['schema']=='SLACKQUANT_LIVE_EVIDENCE_V1' and previous_evidence['system']=='F2R' and previous_evidence['completedThrough']==previous_evidence['supportEnd'] and date.fromisoformat(previous_evidence['completedThrough']).isoformat()==previous_evidence['completedThrough']<=last,'F2R_EVIDENCE_REGRESSION')
    def number(v):
        return type(v) in (int,float) and isfinite(v)
    growth=p['growth_series'];draw=p['drawdown_series'];monthly=p['monthly_returns'];metrics=p['metrics']
    need(len(growth)==len(draw)==metrics['daily_observations'] and len(growth)>=252 and len(monthly)==metrics['months'] and len(monthly)>=12,'F2R_EVIDENCE_LENGTH')
    path=[];returns=[];prior_date='';prior_wealth=1.;peak=1.;max_dd=0.;start_wealth=1.
    for g,d in zip(growth,draw):
        day=g['date'];wealth=g['growth'];dd=d['drawdown']
        need(date.fromisoformat(day).isoformat()==day and prior_date<day==d['date'] and first<=day<=last and number(wealth) and wealth>0 and number(dd),'F2R_EVIDENCE_DAILY')
        peak=max(peak,wealth)
        need(abs(dd-(wealth/peak-1))<=1e-10,'F2R_EVIDENCE_DRAWDOWN')
        max_dd=min(max_dd,dd)
        if prior_date and prior_date[:7]!=day[:7]:
            need(month_after(prior_date[:7])==day[:7],'F2R_EVIDENCE_MONTH_GAP')
            path.append(dict(date=prior_date,primary=prior_wealth))
            returns.append(dict(month=prior_date[:7],primary=prior_wealth/start_wealth-1))
            start_wealth=prior_wealth
        prior_date=day;prior_wealth=wealth
    need(growth[0]['date']==first and prior_date==last,'F2R_EVIDENCE_SUPPORT')
    path.append(dict(date=last,primary=prior_wealth))
    returns.append(dict(month=month,primary=prior_wealth/start_wealth-1))
    need(len(returns)==len(monthly),'F2R_EVIDENCE_MONTH_COUNT')
    for derived,source in zip(returns,monthly):
        need(derived['month']==source['month'] and source['is_partial'] is False and number(source['return']) and abs(derived['primary']-source['return'])<=1e-10,'F2R_EVIDENCE_MONTH_RETURN')
        derived['primary']=source['return']
    keys={'cagr':'cagr','annVol':'ann_vol','sharpe':'sharpe_rf0','mdd':'max_drawdown','calmar':'calmar'}
    need(all(number(metrics[k]) for k in (*keys.values(),'terminal_wealth')) and abs(metrics['terminal_wealth']-prior_wealth)<=1e-10 and abs(metrics['max_drawdown']-max_dd)<=1e-10 and metrics['ann_vol']>=0,'F2R_EVIDENCE_METRICS')
    out_metrics={k:metrics[v] for k,v in keys.items()}
    out_metrics['cumulativeReturn']=metrics['terminal_wealth']-1
    return dict(schema='SLACKQUANT_LIVE_EVIDENCE_V1',system='F2R',sourceAuthority='F2R source-owned reviewed public state · completed history only',completedThrough=last,supportStart=first,supportEnd=last,primaryLabel='F2R · current canonical model',path=path,recentMonthly=returns[-12:],metrics=dict(primary=out_metrics),boundary='Completed current-model history only. Current MTD, Official decision, and Preview states are excluded.')


F2R_PROJECTED_AUTHORITY = 'F2R source-owned reviewed public state · completed history only'
F2R_LEGACY_AUTHORITY = 'F2R source-owned current-model operator state · completed history only'
F2R_PUBLIC_STATE = 'public/data/systems/f2r/public_state.json'
F2R_PUBLIC_EVIDENCE = 'public/data/systems/f2r/live_evidence.json'


def check_f2r_completed_pair(state, evidence):
    """Read-only verification of the candidate or hosted evidence contract.

    Existing operator-derived evidence is grandfathered by its explicit source
    label, not a general tolerance for newly projected histories.
    """
    p=state['completed_performance']
    cut=p['support_end']
    need(state['schema_version']=='2.0' and state['system']['short_name']=='F2R','F2R_PAIR_SCHEMA')
    need(evidence['schema']=='SLACKQUANT_LIVE_EVIDENCE_V1' and evidence['system']=='F2R','F2R_PAIR_EVIDENCE_SCHEMA')
    need(date.fromisoformat(cut).isoformat()==cut==p['as_of_date']==evidence['completedThrough']==evidence['supportEnd'],'F2R_PAIR_CLOCK')
    authority=evidence['sourceAuthority']
    need(authority in (F2R_LEGACY_AUTHORITY,F2R_PROJECTED_AUTHORITY),'F2R_PAIR_AUTHORITY')
    if authority==F2R_PROJECTED_AUTHORITY:
        need(evidence==f2r_completed_evidence(state,evidence),'F2R_PAIR_COMPLETED_CONTENT')
    return cut


def f2r_check_bounded_same_cutoff_revision(previous, current):
    """Source-reviewed forward valuation revisions; keep exact model/target/support.

    The public receiver is not the source-data certifier. Reuse its existing
    completed daily/monthly/drawdown arithmetic and source review, and apply
    Equity Alpha materiality alarms only to actual changed economic paths.
    """
    from math import isfinite, prod
    tol = 0.05 / 10000
    daily_alarm, wealth_alarm, extreme_alarm = .02, .05, .30
    p, q = previous['completed_performance'], current['completed_performance']
    series = {'growth_series': 'growth', 'drawdown_series': 'drawdown',
              'monthly_returns': 'return', 'annual_returns': 'return'}
    varied = set(series) | {'metrics'}
    need(previous['schema_version'] == current['schema_version'] == '2.0'
         and previous['system'] == current['system']
         and previous['live_state']['official'] == current['live_state']['official']
         and p['support_end'] == q['support_end']
         and {k:v for k,v in p.items() if k not in varied}
             == {k:v for k,v in q.items() if k not in varied},
         'F2R_SAME_CUTOFF_REVISION_IDENTITY')
    def number(x):
        return type(x) in (int,float) and isfinite(x)
    path_changed = p['growth_series'] != q['growth_series']
    for key, value in series.items():
        before, after = p[key], q[key]
        need(len(before) == len(after) and bool(before), 'F2R_SAME_CUTOFF_REVISION_SUPPORT')
        prev_a = prev_b = 1.
        for a, b in zip(before, after):
            need({k:v for k,v in a.items() if k != value}
                 == {k:v for k,v in b.items() if k != value},
                 'F2R_SAME_CUTOFF_REVISION_SUPPORT')
            x, y = a[value], b[value]
            need(number(x) and number(y), 'F2R_SAME_CUTOFF_REVISION_NUMBER')
            if key == 'growth_series':
                need(x > 0 and y > 0, 'F2R_SAME_CUTOFF_REVISION_MATERIAL')
                old_ret=x/prev_a-1;new_ret=y/prev_b-1
                need(abs(y/x-1) <= wealth_alarm and abs(new_ret-old_ret)<=daily_alarm
                     and (abs(new_ret)<=extreme_alarm or new_ret==old_ret),
                     'F2R_SAME_CUTOFF_REVISION_MATERIAL')
                prev_a, prev_b = x, y
            else:
                need(abs(y-x) <= (wealth_alarm if path_changed else tol),
                     'F2R_SAME_CUTOFF_REVISION_MATERIAL')
    need(set(p['metrics']) == set(q['metrics']), 'F2R_SAME_CUTOFF_REVISION_METRICS')
    for key, x in p['metrics'].items():
        y = q['metrics'][key]
        need(number(x) and number(y), 'F2R_SAME_CUTOFF_REVISION_NUMBER')
        if key in ('daily_observations','months'):
            need(x == y, 'F2R_SAME_CUTOFF_REVISION_METRICS')
        elif key == 'terminal_wealth':
            need(x > 0 and y > 0 and abs(y/x-1) <= (wealth_alarm if path_changed else tol),
                 'F2R_SAME_CUTOFF_REVISION_MATERIAL')
        elif not path_changed:
            need(abs(y-x) <= tol, 'F2R_SAME_CUTOFF_REVISION_MATERIAL')
        else:
            # These fields remain source-owned. This is a broad REVIEW alarm,
            # not a substitute for projection arithmetic or source QA.
            need(abs(y-x) <= wealth_alarm*max(1.,abs(x)), 'F2R_SAME_CUTOFF_REVISION_MATERIAL')
    if path_changed:
        # Reconcile the complete candidate's daily/monthly path and annual
        # returns, including genuine near-zero month sign changes.
        dummy=dict(schema='SLACKQUANT_LIVE_EVIDENCE_V1',system='F2R',
                   completedThrough=q['support_end'],supportEnd=q['support_end'])
        f2r_completed_evidence(current,dummy)
        groups={}
        for r in q['monthly_returns']:
            groups.setdefault(r['month'][:4],[]).append(r['return'])
        need(len(groups)==len(q['annual_returns']),'F2R_SAME_CUTOFF_ANNUAL_SUPPORT')
        for (year,rr),a in zip(groups.items(),q['annual_returns']):
            need(a['period'][:4]==year and abs(prod(1+r for r in rr)-1-a['return'])<=1e-10,
                 'F2R_SAME_CUTOFF_ANNUAL_PARITY')
        rr=q['monthly_returns']
        need(abs(q['metrics']['positive_months']-sum(r['return']>0 for r in rr)/len(rr))<=1e-10,
             'F2R_SAME_CUTOFF_POSITIVE_MONTH_PARITY')
    return 'BOUNDED_SOURCE_REVIEWED_REVISION'


def check_f2r_evidence_transition(main, proposed, read_blob):
    """Before public merge, independently reread exact candidate-tree blobs."""
    paths=(F2R_PUBLIC_STATE,F2R_PUBLIC_EVIDENCE)
    need(all(k in main and k in proposed for k in paths),'F2R_PAIR_MISSING_FILE')
    if all(main[k]==proposed[k] for k in paths):
        return 'UNCHANGED'
    old_state,old_evidence=(json.loads(read_blob(main[k])) for k in paths)
    new_state,new_evidence=(json.loads(read_blob(proposed[k])) for k in paths)
    old=check_f2r_completed_pair(old_state,old_evidence)
    new=check_f2r_completed_pair(new_state,new_evidence)
    need(new>=old,'F2R_PAIR_CLOCK_REGRESSION')
    if new==old:
        if old_state['completed_performance'] == new_state['completed_performance']:
            need(main[F2R_PUBLIC_EVIDENCE]==proposed[F2R_PUBLIC_EVIDENCE],
                 'F2R_SAME_CUTOFF_EVIDENCE_REVIEW_REQUIRED')
            return 'SAME_COMPLETED_CLOSE'
        need(old_evidence['sourceAuthority']==new_evidence['sourceAuthority']==F2R_PROJECTED_AUTHORITY,
             'F2R_SAME_CUTOFF_EVIDENCE_REVIEW_REQUIRED')
        f2r_check_bounded_same_cutoff_revision(old_state,new_state)
        need(new_evidence==f2r_completed_evidence(new_state,old_evidence),
             'F2R_PAIR_SOURCE_PROJECTION_MISMATCH')
        return 'BOUNDED_SAME_CUTOFF_REVISION'
    need(all(main[k]!=proposed[k] for k in paths),'F2R_PAIR_ATOMIC_ROLLOVER_REQUIRED')
    need(new_evidence['sourceAuthority']==F2R_PROJECTED_AUTHORITY,'F2R_PAIR_PROJECTED_AUTHORITY_REQUIRED')
    need(new_evidence==f2r_completed_evidence(new_state,old_evidence),'F2R_PAIR_SOURCE_PROJECTION_MISMATCH')
    return 'COMPLETED_ROLLOVER'

ADAA_EVIDENCE = 'public/data/systems/adaa/live_evidence.json'
PDS_SUMMARY = 'src/data/pdsCanonicalSummary.ts'
CORE_MONTHLY = PDS_DATA + 'public_core_monthly_returns.csv'
CORE_PATH = PDS_DATA + 'public_core_performance_path.csv'
CORE_SUMMARY = PDS_DATA + 'public_core_performance_summary.csv'
CORE_HEADERS = {
    CORE_MONTHLY: 'period series_id display_name net_return series_role',
    CORE_PATH: 'signal_period holding_month series_id display_name net_return cumulative_wealth drawdown series_role',
    CORE_SUMMARY: 'series_id display_name months start_holding_month end_holding_month start_date end_date days cagr ann_vol sharpe_rf0 max_drawdown calmar cumulative_return terminal_wealth series_role',
}
CORE_METRIC_COLUMNS = {'cagr':'cagr','annVol':'ann_vol','sharpe':'sharpe_rf0','mdd':'max_drawdown','calmar':'calmar','cumulativeReturn':'cumulative_return'}


# A funded provider is not a performance comparison series.
V2_CORE_ROLES = {
    'PDS_ACTIVE_CORE':'ACTIVE_CORE',
    'PDS_CORE_COMMON_ADAPTIVE':'VARIANT_COMMON_SUPPORT',
    'PDS_ADAPTIVE':'VARIANT_COMMON_SUPPORT',
    'SPY_AGG_60_40':'REFERENCE',
    'BIL_CASH':'CASH_COMPARATOR',
    'PDS_BLEND_USD':'MONITORING_COMPOSITE',
}
V2_FX_SERIES = {'CORE_USD','DYNAMIC_COSTED','CORE_DYNAMIC_ADAPTIVE_COMMON',
                'ADAPTIVE_DYNAMIC_COSTED','BLEND_DYNAMIC_COSTED','UNHEDGED_KRW','FIXED50_COSTED'}


def check_v2_core_rows(rows, key, *, complete=False):
    need(rows and all(None not in r and all(v is not None for v in r.values())
        and r.get('series_id') in V2_CORE_ROLES and r.get('series_role')==V2_CORE_ROLES[r['series_id']] for r in rows),
        'PDS_V2_COMPARISON_ROLE')
    ids={r['series_id'] for r in rows}
    need('PDS_ACTIVE_CORE' in ids and (not complete or ids==set(V2_CORE_ROLES)),'PDS_V2_COMPARISON_COVERAGE')
    keys=[(r['series_id'],r[key]) if key else (r['series_id'],) for r in rows]
    need(len(keys)==len(set(keys)),'PDS_V2_COMPARISON_DUPLICATE')
    return [r for r in rows if r['series_id']=='PDS_ACTIVE_CORE']


def check_v2_fx_rows(rows, key):
    need(rows and all(None not in r and all(v is not None for v in r.values())
         and r.get('series_id') in V2_FX_SERIES and r.get('layer_status')=='HISTORICAL_DELAYED_NON_CANONICAL_SPOT_SENSITIVITY' for r in rows),'PDS_V2_FX_COMPARISON_ROLE')
    need({r['series_id'] for r in rows}==V2_FX_SERIES,'PDS_V2_FX_COMPARISON_COVERAGE')
    keys=[(r['series_id'],r[key]) if key else (r['series_id'],) for r in rows]
    need(len(keys)==len(set(keys)),'PDS_V2_FX_COMPARISON_DUPLICATE')


def check_integrated_public_evidence(tree, meta, binding, line, read_blob):
    """Validate the completed USD Core across the two public surfaces.

    The source receiver independently qualifies rights and daily-ledger bytes.
    The receiver-generated TS summary is pinned by the final binding receipt,
    which is written *after* generation; the summary never hashes the receipt.
    No performance is recomputed from model inputs or from prospective marks.
    """
    import csv
    import io
    from math import isfinite
    require_tree_binding(tree, meta, ADAA_ASSETS | {ADAA_EVIDENCE})
    require_tree_binding(tree, binding, {PDS_DATA+x for x in DATA_NAMES} | {PDS_SUMMARY})
    def raw(path):
        need(path in tree, 'PAIR_EVIDENCE_MISSING_PATH')
        return read_blob(tree[path])
    def numeric(x):
        need(type(x) in (int,float) and isfinite(x), 'PAIR_EVIDENCE_NONFINITE')
        return x
    def close(a,b):
        a,b=numeric(a),numeric(b)
        return abs(a-b)<=1e-10*max(1,abs(b))
    def csv_number(x):
        return numeric(float(x))
    def day(x):
        return isinstance(x,str) and date.fromisoformat(x).isoformat()==x
    def table(path):
        r=csv.DictReader(io.StringIO(raw(path).decode('utf-8-sig')))
        need(r.fieldnames==CORE_HEADERS[path].split(), 'PAIR_EVIDENCE_CSV_HEADER')
        rows=list(r)
        key={CORE_MONTHLY:'period',CORE_PATH:'holding_month',CORE_SUMMARY:None}[path]
        return check_v2_core_rows(rows,key)
    e=json.loads(raw(ADAA_EVIDENCE))
    need(set(e)=={'schema','system','sourceAuthority','completedThrough','supportStart','supportEnd','primaryLabel','path','recentMonthly','metrics','boundary'},'PAIR_ADAA_EVIDENCE_SCOPE')
    need(e['schema']=='SLACKQUANT_LIVE_EVIDENCE_V1' and e['system']=='ADAA' and e['sourceAuthority']=='ADAA source-owned integrated USD Core · completed history only' and e['primaryLabel']=='ADAA Core · USD','PAIR_ADAA_EVIDENCE_IDENTITY')
    need(e['boundary']=='Completed current-definition USD Core history only. PDS owns investor currency implementation. Current MTD, Official decision, and Preview are excluded.','PAIR_ADAA_EVIDENCE_BOUNDARY')
    start,cut=e['supportStart'],e['supportEnd']
    need(day(start) and day(cut) and start<=cut==e['completedThrough'] and cut[:7]==line['completed_holding_month_cutoff'] and cut<=line['market_through'],'PAIR_ADAA_EVIDENCE_CLOCK')
    ms=table(CORE_MONTHLY);ps=table(CORE_PATH);ss=table(CORE_SUMMARY)
    need(len(ss)==1,'PAIR_EVIDENCE_SUMMARY_COUNT');stat=ss[0]
    months=[r['period'] for r in ms]
    need(months and months==[r['holding_month'] for r in ps] and months==sorted(set(months)) and all(date.fromisoformat(m+'-01').isoformat()==m+'-01' for m in months) and all(month_after(a)==b for a,b in zip(months,months[1:])) and months[-1]==cut[:7],'PAIR_EVIDENCE_MONTH_SUPPORT')
    need(stat['start_date']==start and stat['end_date']==cut and stat['start_holding_month']==months[0] and stat['end_holding_month']==months[-1] and int(stat['months'])==len(months),'PAIR_EVIDENCE_SUMMARY_CLOCK')
    points=e['path'];need(isinstance(points,list) and len(points)>=2 and all(set(r)=={'date','primary'} and day(r['date']) and numeric(r['primary'])>0 for r in points),'PAIR_ADAA_EVIDENCE_PATH')
    ds=[r['date'] for r in points];pm=[d[:7] for d in ds]
    need(ds==sorted(set(ds)) and ds[0]>=start and ds[-1]==cut and pm==sorted(set(pm)),'PAIR_ADAA_EVIDENCE_PATH_CLOCK')
    wealth=1.
    if pm!=months:
        need(pm==[start[:7]]+months and month_after(start[:7])==months[0],'PAIR_ADAA_EVIDENCE_SEED')
        # Initial incomplete-month wealth is retained by the independently
        # qualified daily evidence; completed-month return tables omit it.
        wealth=points[0]['primary'];points=points[1:]
    else:need(months[0]==start[:7],'PAIR_ADAA_EVIDENCE_SEED')
    by_month={}
    for m,r,p in zip(months,ms,ps):
        ret=csv_number(r['net_return']);need(ret>-1 and close(ret,csv_number(p['net_return'])),'PAIR_EVIDENCE_MONTH_RETURN')
        wealth*=1+ret;value=csv_number(p['cumulative_wealth'])
        need(value>0 and close(value,wealth),'PAIR_EVIDENCE_WEALTH_PATH');by_month[m]=(ret,value)
    need(all(close(r['primary'],by_month[m][1]) for r,m in zip(points,months)),'PAIR_ADAA_EVIDENCE_PATH_PARITY')
    recent=e['recentMonthly'];need([r['month'] for r in recent]==months[-12:] and all(set(r)=={'month','primary'} and close(r['primary'],by_month[r['month']][0]) for r in recent),'PAIR_ADAA_EVIDENCE_RECENT_PARITY')
    need(set(e['metrics'])=={'primary'} and set(e['metrics']['primary'])==set(CORE_METRIC_COLUMNS),'PAIR_ADAA_EVIDENCE_METRIC_SCOPE')
    metrics=e['metrics']['primary']
    need(all(close(metrics[k],csv_number(stat[v])) for k,v in CORE_METRIC_COLUMNS.items()) and close(csv_number(stat['terminal_wealth']),wealth) and close(metrics['cumulativeReturn'],wealth-1),'PAIR_ADAA_EVIDENCE_METRIC_PARITY')
    sraw=raw(PDS_SUMMARY).decode('utf-8-sig')
    match=re.search(r'export const pdsCanonicalSummary: PdsCanonicalSummary = (.*?) as PdsCanonicalSummary;\s*$',sraw,re.S)
    need(match is not None,'PAIR_PDS_SUMMARY_PARSE');s=json.loads(match.group(1))
    need(s['contract']=='PDS_CANONICAL_PLATFORM_SUMMARY_V1' and s['coreProviders']==['ADAA'] and s['coreVersionId']==line['version_id'] and s['coreSharedViewSha256']==line['shared_view_sha256'],'PAIR_PDS_SUMMARY_VERSION')
    need(s['officialSignal']==line['signal_period'] and s['markThrough']==line['market_through'] and s['executionClose']==line['effective_execution_close'] and s['completedThrough']==cut,'PAIR_PDS_SUMMARY_CLOCK')
    core=[r for r in s['performance'] if r['label']=='PDS Core']
    need(len(core)==1 and core[0]['supportStart']==start and core[0]['supportEnd']==cut and all(close(core[0][k],metrics[k]) for k in CORE_METRIC_COLUMNS),'PAIR_PDS_SUMMARY_CORE_PARITY')
    chart=s['cumulativePath'];cm=[r['holdingMonth'] for r in chart]
    need(cm and cm==months[-len(cm):],'PAIR_PDS_SUMMARY_CHART_SUPPORT')
    value=1.
    for r in chart:
        value*=1+by_month[r['holdingMonth']][0]
        need(close(r['coreWealth'],value),'PAIR_PDS_SUMMARY_CHART_PARITY')
    return cut

PDS_CLOCK_RECEIPT = PDS_DATA + 'PDS_PERFORMANCE_CLOCK_RECEIPT.json'
PDS_SOURCE_MANIFEST = PDS_DATA + 'public_export_manifest.json'
PDS_DISCLOSURE = PDS_DATA + 'public_disclosure_state.json'
PDS_IDENTITY = PDS_DATA + 'public_system_identity.json'
PDS_HTML = 'public/assets/systems/pds/Portfolio_Decision_System_Public.html'
PDS_XLSX = 'public/assets/systems/pds/PDS_Portfolio_History_Current_Definition.xlsx'
PDS_V2_TRANSPORT = 'PDS_HOSTED_ARTIFACT_INTAKE_PROPOSAL_V2'
PDS_V2_SOURCE_PATHS = {PDS_DATA+x for x in DATA_NAMES} | PDS_ASSETS | {PDS_MARK}


def git_blob_id(raw):
    import hashlib
    return hashlib.sha1(b'blob '+str(len(raw)).encode()+b'\0'+raw).hexdigest()


def byte_sha256(raw):
    import hashlib
    return hashlib.sha256(raw).hexdigest()


def check_pds_v2_source(records):
    """Check the public source contract BEFORE existing receiver writes.

    This is not a substitute for the pinned private source receipt, leakage
    scan, full dashboard validation, or independent portfolio admission.
    The source supplies the clock receipt; the platform never invents it.
    """
    import csv
    import io
    need(set(records)==PDS_V2_SOURCE_PATHS, 'PDS_V2_SOURCE_SCOPE')
    need(all(type(v) is bytes and v for v in records.values()), 'PDS_V2_SOURCE_BYTES')
    export, disclosure, identity, mark, clock=(decode(records[p],p) for p in (PDS_SOURCE_MANIFEST,PDS_DISCLOSURE,PDS_IDENTITY,PDS_MARK,PDS_CLOCK_RECEIPT))
    line=mark.get(KEY)
    need(isinstance(line,dict) and line.get('contract')=='SLACKQUANT_SHARED_CORE_LINEAGE_V2' and all(x.get(KEY)==line for x in (export,disclosure,identity,clock)), 'PDS_V2_SOURCE_LINEAGE')
    check_lineage_clock(line)
    need(line['architecture']==ARCH and type(line['separate_f2r_capital']) in (int,float) and line['separate_f2r_capital']==0 and line['adaa_fx_applied'] is False, 'PDS_V2_SOURCE_ARCHITECTURE')
    need(isinstance(line['version_id'],str) and re.fullmatch(r'[A-Za-z0-9_.-]{1,80}',line['version_id']), 'PDS_V2_SOURCE_VERSION')
    need(export.get('contract_id')=='PDS_PUBLIC_EXPORT_CONTRACT_V4_INTEGRATED_RECIPE_PROTECTED' and export.get('platform_deployment_authorized') is False and export.get('authority')=='PUBLIC_RESEARCH_NO_PORTFOLIO_AUTHORITY' and export.get('no_private_leakage_scan')==export.get('recipe_protection_scan')=='PASS', 'PDS_V2_SOURCE_AUTHORITY')
    need(disclosure.get('public_component_identity')=='ADAA' and disclosure.get('current_decision_state')=='WITHHELD_BY_POLICY' and disclosure.get('intramonth_preview')=='PRIVATE_NOT_EXPORTED' and disclosure.get('completed_holding_month_cutoff')==export.get('completed_holding_month_cutoff')==line['completed_holding_month_cutoff'], 'PDS_V2_SOURCE_DISCLOSURE')
    core=identity.get('active_core',{})
    need(core.get('compact_label')=='ADAA' and core.get('composition_disclosure')=='RECIPE_PROTECTED', 'PDS_V2_SOURCE_IDENTITY')
    names=DATA_NAMES-{'public_export_manifest.json','PDS_PERFORMANCE_CLOCK_RECEIPT.json'}
    need(export.get('files_sha256')=={n:byte_sha256(records[PDS_DATA+n]) for n in names}, 'PDS_V2_SOURCE_EXPORT_HASH')
    need(export.get('performance_clock_receipt_sha256')==byte_sha256(records[PDS_CLOCK_RECEIPT]), 'PDS_V2_SOURCE_CLOCK_HASH')
    need(clock.get('schema_version')=='2.0' and clock.get('status')=='PASS' and clock.get('public_authority')=='PUBLIC_RESEARCH_NO_PORTFOLIO_AUTHORITY' and clock.get('performance_clock',{}).get('public_performance_key')=='realized holding month' and clock.get('protected_current_state') is True, 'PDS_V2_SOURCE_CLOCK_RECEIPT')
    need(mark.get('status')=='PASS' and mark.get('artifact')=='PDS_PUBLIC_CANONICAL_MIRROR_V2' and mark.get('official_mark_through')==line['market_through'] and mark.get('official_signal_period')==line['signal_period'] and mark.get('environment_specific_values_embedded') is False, 'PDS_V2_SOURCE_MARK')
    need(mark.get('html_sha256')==byte_sha256(records[PDS_HTML]) and mark.get('portfolio_history_xlsx_sha256')==byte_sha256(records[PDS_XLSX]), 'PDS_V2_SOURCE_MIRROR_HASH')
    need(mark.get('public_git_blobs')=={p:git_blob_id(records[p]) for p in PDS_ASSETS}, 'PDS_V2_SOURCE_MIRROR_PINS')
    roster=csv.DictReader(io.StringIO(records[PDS_DATA+'public_core_strategy_roster.csv'].decode('utf-8-sig')))
    rows=list(roster)
    need(roster.fieldnames and 'public_strategy_id' in roster.fieldnames and len(rows)==1 and rows[0]['public_strategy_id']=='ADAA', 'PDS_V2_SOURCE_ROSTER')
    html=records[PDS_HTML].decode('utf-8-sig')
    marker='window.PDL_DATA=';start=html.find(marker);end=html.find(';</script>',start+len(marker))
    need(html.count(marker)==1 and start>=0 and end>start and 'window.PDS_PUBLIC_SURFACE=true' in html, 'PDS_V2_SOURCE_HTML')
    payload=json.loads(html[start+len(marker):end])
    need(payload.get('meta',{}).get(KEY)==line, 'PDS_V2_SOURCE_HTML_LINEAGE')
    return line


def seal_pds_v2_binding(records, provisional, summary_raw):
    """Seal the EXISTING binder receipt after the existing summary is built.

    Pure, deterministic and no filesystem writes. Caller must use exact
    source-owned records and canonical binder output in the review workspace.
    No receipt self-hash, no release authorization, no extra public artifact.
    """
    line=check_pds_v2_source(records)
    need(isinstance(provisional,dict) and provisional.get('status')=='PDS_SLACKQUANT_PUBLIC_BINDING_PASS' and provisional.get('authority')=='PUBLIC_RESEARCH_NO_PORTFOLIO_AUTHORITY' and provisional.get('active_core_public_identity')=='ADAA' and provisional.get(KEY)==line and provisional.get('completed_holding_month_cutoff')==line['completed_holding_month_cutoff'], 'PDS_V2_BINDING_PROVISIONAL')
    need(provisional.get('source_export_manifest_sha256')==byte_sha256(records[PDS_SOURCE_MANIFEST]), 'PDS_V2_BINDING_SOURCE_HASH')
    names=DATA_NAMES-{'PDS_PERFORMANCE_CLOCK_RECEIPT.json'}
    need(provisional.get('bound_files_sha256')=={n:byte_sha256(records[PDS_DATA+n]) for n in names}, 'PDS_V2_BINDING_SOURCE_BYTES')
    match=re.search(r'export const pdsCanonicalSummary: PdsCanonicalSummary = (.*?) as PdsCanonicalSummary;\s*$',summary_raw.decode('utf-8-sig'),re.S)
    need(match is not None, 'PDS_V2_BINDING_SUMMARY_PARSE')
    s=json.loads(match.group(1))
    need(s.get('contract')=='PDS_CANONICAL_PLATFORM_SUMMARY_V1' and s.get('coreProviders')==['ADAA'] and s.get('coreVersionId')==line['version_id'] and s.get('coreSharedViewSha256')==line['shared_view_sha256'], 'PDS_V2_BINDING_SUMMARY_IDENTITY')
    completed=s.get('completedThrough','')
    need(isinstance(completed,str) and date.fromisoformat(completed).isoformat()==completed and completed[:7]==line['completed_holding_month_cutoff'] and completed<=line['market_through'] and s.get('markThrough')==line['market_through'] and s.get('officialSignal')==line['signal_period'] and s.get('executionClose')==line['effective_execution_close'], 'PDS_V2_BINDING_SUMMARY_CLOCK')
    result=dict(provisional)
    result['bound_files_sha256']={n:byte_sha256(records[PDS_DATA+n]) for n in DATA_NAMES}
    result['public_git_blobs']={PDS_DATA+n:git_blob_id(records[PDS_DATA+n]) for n in DATA_NAMES}
    result['public_git_blobs'][PDS_SUMMARY]=git_blob_id(summary_raw)
    return result

ADAA_V2_TRANSPORT = 'ADAA_HOSTED_INTAKE_PROPOSAL_V2'
ADAA_V2_FILES = {'app.R','bundle_manifest.json','www/index.html','www/adaa-theme.css','www/dashboard.js','www/snapshot.js','www/ADAA_Portfolio_Target_History.xlsx','www/live_evidence.json'}
ADAA_TICKERS = set('AGG BIL DBC EEM EFA EWY GLD HYG IEF IWM LQD QQQ SHY SPY TIP TLT VGK VNQ'.split())




# Public roles are descriptive, not portfolio capital or strategy parameters.
COMPONENT_CATALOG = (
    ('HAA','HAA','Published-rule adaptation','Momentum and defensive market signals',None),
    ('BAA','BAA Aggressive','Published-rule adaptation','Regime-sensitive offensive and defensive asset selection',None),
    ('ADM','ADM','Published-rule adaptation','Accelerating momentum and relative opportunity selection',None),
    ('FAA','FAA','Published-rule adaptation','Momentum, volatility and correlation perspectives',None),
    ('LAA','LAA','Published-rule adaptation','Persistent, slow-moving allocation complement',None),
    ('RAMA','Risk-Aware Momentum Allocation','Independent SlackQuant research','Momentum selection and risk-aware portfolio sizing','/systems/rama/'),
    ('F2R','Forecast-to-Rank Allocation','Independent SlackQuant research','Machine-learning forecast ranking and return enhancement','/systems/f2r/'),
)


def component_roster(line, ids):
    """Exact public descriptive roster for this qualified V2 candidate family."""
    need(set(ids)=={r[0] for r in COMPONENT_CATALOG} and len(ids)==len(COMPONENT_CATALOG),'ADAA_COMPONENT_SET')
    return dict(version_id=line['version_id'],shared_view_sha256=line['shared_view_sha256'],
                entries=[dict(id=i,name=n,origin=o,role=r,system_url=u) for i,n,o,r,u in COMPONENT_CATALOG])


def check_component_roster(meta,line):
    roster=meta.get('component_roster')
    need(isinstance(roster,dict) and roster==component_roster(line,[r[0] for r in COMPONENT_CATALOG]),'ADAA_COMPONENT_ROSTER')
    return roster


def check_adaa_completed_returns(snap):
    """Completed-month and calendar-year presentation; never include MTD."""
    from math import isfinite, prod
    e=snap['performance'];r=snap['completed_returns']
    need(set(r)=={'monthly','annual'},'ADAA_V2_RETURN_SCOPE')
    monthly=r['monthly'];annual=r['annual'];months=[x['month'] for x in monthly]
    def num(x):return type(x) in (int,float) and isfinite(x)
    def close(a,b):return num(a) and abs(a-b)<=1e-10*max(1,abs(b))
    need(months and months==sorted(set(months)) and months[-1]==e['supportEnd'][:7] and all(month_after(a)==b for a,b in zip(months,months[1:])) and all(set(x)=={'month','net_return'} and num(x['net_return']) and x['net_return']>-1 for x in monthly),'ADAA_V2_MONTHLY_SUPPORT')
    points=e['path'];pm=[x['date'][:7] for x in points]
    start=e['supportStart'][:7]
    need(all(num(x['primary']) and x['primary']>0 for x in points),'ADAA_V2_MONTHLY_PATH_VALUE')
    need((pm==months and months[0]==start) or (pm==[start]+months and month_after(start)==months[0]),'ADAA_V2_MONTHLY_SEED')
    wealth=1. if pm==months else points[0]['primary']
    lookup={x['date'][:7]:x['primary'] for x in points};groups={}
    for row in monthly:
        m=row['month'];v=row['net_return'];wealth*=1+v
        need(close(lookup[m],wealth),'ADAA_V2_MONTHLY_WEALTH')
        groups.setdefault(m[:4],[]).append(v)
    need(e['recentMonthly']==[dict(month=x['month'],primary=x['net_return']) for x in monthly[-12:]],'ADAA_V2_RECENT_PARITY')
    need([x['year'] for x in annual]==sorted(groups) and all(set(x)=={'year','net_return','months_observed'} and type(x['months_observed']) is int and x['months_observed']==len(groups[x['year']]) and close(x['net_return'],prod(1+v for v in groups[x['year']])-1) for x in annual),'ADAA_V2_ANNUAL_PARITY')

def check_adaa_v2_snapshot(snap, evidence, line):
    """Check aggregate-only public schema; no strategy recipe or FX overlay."""
    from math import isfinite, fsum
    check_lineage_clock(line)
    need(line['contract']=='SLACKQUANT_SHARED_CORE_LINEAGE_V2' and line['architecture']==ARCH and type(line['separate_f2r_capital']) in (int,float) and line['separate_f2r_capital']==0 and line['adaa_fx_applied'] is False,'ADAA_V2_ARCHITECTURE')
    need(set(snap)=={'snapshot_meta','decision_clock','decision_monitor','portfolio_state','portfolio_history_display','performance','completed_returns'},'ADAA_V2_SNAPSHOT_SCOPE')
    meta=snap['snapshot_meta'];clock=snap['decision_clock'];monitor=snap['decision_monitor'];ready=line['decision_state']=='TARGET_READY'
    need(set(meta)=={'contract_id','snapshot_class','validation_status','canonical_calculation_source','final_decision_asset_count','market_data_through','official_signal_month',KEY,'public_git_blobs','component_roster'},'ADAA_V2_META_SCOPE')
    need(meta['contract_id']=='ADAA_VIEW_SNAPSHOT_V2_0' and meta['snapshot_class']=='PUBLIC_SAFE' and meta['validation_status']=='PASS_RAW_PARITY' and meta['canonical_calculation_source']=='CANONICAL_ADAA_CALCULATION_AUTHORITY' and meta['final_decision_asset_count']==18 and meta[KEY]==line,'ADAA_V2_META')
    check_component_roster(meta,line)
    need(meta['market_data_through']==line['market_through'] and meta['official_signal_month']==line['signal_period'],'ADAA_V2_META_CLOCK')
    pending=not ready and clock.get('preview_status')=='NOT_ACTIVE'
    clock_fields={'official_signal_month','executable_common_close','market_data_through','canonical_performance_support_end','decision_state','ready_execution_close'}
    monitor_fields={'market_data_through','current_mtd_usd','current_mtd_through'}
    if pending:
        need(clock.get('preview_pending_dependency')=='UNRATE_LAA_INFORMATION_STATE'
             and clock.get('preview_signal_month') is None and monitor.get('intramonth_preview_active') is False,'ADAA_V2_PENDING_SCOPE')
        clock_fields|={'preview_status','preview_pending_dependency','preview_signal_month'}
        monitor_fields.add('intramonth_preview_active')
    need(set(clock)==clock_fields and clock['official_signal_month']==line['signal_period'] and clock['executable_common_close']==line['effective_execution_close'] and clock['market_data_through']==line['market_through'] and clock['decision_state']==line['decision_state'] and clock['ready_execution_close']==line['ready_execution_close'],'ADAA_V2_CLOCK')
    need(set(monitor)==monitor_fields and monitor['market_data_through']==line['market_through'],'ADAA_V2_MONITOR')
    def num(v):return type(v) in (int,float) and isfinite(v)
    mt=monitor['current_mtd_usd']
    need((mt is None and monitor['current_mtd_through'] is None) if ready else (num(mt) and mt>-1 and monitor['current_mtd_through']==line['market_through']),'ADAA_V2_MTD')
    rows=snap['portfolio_state'];field='Target_Ready' if ready else 'Preview_Target';delta='Ready_Delta' if ready else 'Preview_Delta'
    need(len(rows)==18 and {r['Asset'] for r in rows}==ADAA_TICKERS and all(set(r)=={'Asset','Official_Target','Current_Drift',field,delta} for r in rows),'ADAA_V2_PORTFOLIO_SCOPE')
    def check_book(book):
        need(set(book)==ADAA_TICKERS and all(num(v) and v>=0 for v in book.values()) and abs(fsum(book.values())-1)<=1e-10,'ADAA_V2_BOOK')
    def hash_book(book):return byte_sha256(json.dumps(book,sort_keys=True,separators=(',',':'),allow_nan=False).encode('utf-8'))
    books={k:{r['Asset']:r[k] for r in rows} for k in ('Official_Target','Current_Drift',field)}
    for key in (('Official_Target','Current_Drift') if pending else books):check_book(books[key])
    if pending:
        need(all(r[field] is r[delta] is None for r in rows),'ADAA_V2_PENDING_BOOK')
    else:
        need(all(num(r[delta]) and abs(r[delta]-(r[field]-r['Official_Target']))<=1e-10 for r in rows),'ADAA_V2_TARGET_DELTA')
    need(hash_book(books['Official_Target'])==line['core_target_sha256'] and (not ready or hash_book(books[field])==line['ready_target_sha256']),'ADAA_V2_TARGET_PIN')
    hist=snap['portfolio_history_display'];states=[r['Status'] for r in hist];prospective='TARGET_READY' if ready else 'PREVIEW'
    tail=['OFFICIAL'] if pending else ['OFFICIAL',prospective]
    need(len(hist)>=len(tail) and states==['HISTORY']*(len(hist)-len(tail))+tail,'ADAA_V2_HISTORY_STATES')
    months=[r['Holding Month'] for r in hist]
    need(months==sorted(set(months)) and all(month_after(a)==b for a,b in zip(months,months[1:])) and months[-len(tail)]==line['effective_execution_close'][:7] and (pending or months[-1]==month_after(months[-2])),'ADAA_V2_HISTORY_CLOCK')
    for r in hist:
        need(set(r)==ADAA_TICKERS|{'Status','Signal Month','Holding Month'} and month_after(r['Signal Month'])==r['Holding Month'],'ADAA_V2_HISTORY_SCOPE')
        check_book({a:r[a] for a in ADAA_TICKERS})
    need(all(hist[-len(tail)][a]==books['Official_Target'][a] and (pending or hist[-1][a]==books[field][a]) for a in ADAA_TICKERS),'ADAA_V2_HISTORY_PARITY')
    need(snap['performance']==evidence and set(evidence)=={'schema','system','sourceAuthority','completedThrough','supportStart','supportEnd','primaryLabel','path','recentMonthly','metrics','boundary'},'ADAA_V2_EVIDENCE_SCOPE')
    need(evidence['schema']=='SLACKQUANT_LIVE_EVIDENCE_V1' and evidence['system']=='ADAA' and evidence['sourceAuthority']=='ADAA source-owned integrated USD Core · completed history only' and evidence['primaryLabel']=='ADAA Core · USD' and evidence['boundary']=='Completed current-definition USD Core history only. PDS owns investor currency implementation. Current MTD, Official decision, and Preview are excluded.','ADAA_V2_EVIDENCE_IDENTITY')
    end=evidence['completedThrough'];start=evidence['supportStart']
    need(date.fromisoformat(start).isoformat()==start and date.fromisoformat(end).isoformat()==end and start<=end==evidence['supportEnd']==clock['canonical_performance_support_end'] and end[:7]==line['completed_holding_month_cutoff'] and end<=line['market_through'],'ADAA_V2_EVIDENCE_CLOCK')
    points=evidence['path'];ds=[r['date'] for r in points]
    need(len(ds)>=2 and ds==sorted(set(ds)) and ds[0]>=start and ds[-1]==end and all(set(r)=={'date','primary'} and date.fromisoformat(r['date']).isoformat()==r['date'] and num(r['primary']) and r['primary']>0 for r in points),'ADAA_V2_EVIDENCE_PATH')
    recent=evidence['recentMonthly'];ms=[r['month'] for r in recent]
    need(1<=len(ms)<=12 and ms==sorted(set(ms)) and ms[-1]==end[:7] and all(month_after(a)==b for a,b in zip(ms,ms[1:])) and all(set(r)=={'month','primary'} and num(r['primary']) and r['primary']>-1 for r in recent),'ADAA_V2_EVIDENCE_MONTHS')
    metrics=evidence['metrics'];need(set(metrics)=={'primary'} and set(metrics['primary'])==set(CORE_METRIC_COLUMNS) and all(num(v) for v in metrics['primary'].values()) and abs(metrics['primary']['cumulativeReturn']-(points[-1]['primary']-1))<=1e-10*max(1,points[-1]['primary']),'ADAA_V2_EVIDENCE_METRICS')
    check_adaa_completed_returns(snap)
    return line


def check_adaa_v2_source(files, proposal, previous=None):
    """Existing hosted receiver V2 branch; independent approval stays external."""
    need(set(files)==ADAA_V2_FILES and proposal.get('contract')==ADAA_V2_TRANSPORT,'ADAA_V2_SOURCE_SCOPE')
    bundle=decode(files['bundle_manifest.json'],'bundle_manifest.json')
    line=proposal.get(KEY)
    need(bundle.get('bundle_id')=='ADAA_THIN_SHINY_PARALLEL_CANDIDATE_V2_0' and bundle.get('status')=='PARALLEL_NOT_PRODUCTION' and bundle.get('production_cutover_authorized') is False and bundle.get('public_snapshot_validation')=='PASS_RAW_PARITY' and set(bundle.get('files',[]))==ADAA_V2_FILES-{'bundle_manifest.json'} and bundle.get(KEY)==line,'ADAA_V2_BUNDLE')
    match=re.fullmatch(r'\s*window\.ADAA_SNAPSHOT\s*=\s*(\{.*\})\s*;\s*',files['www/snapshot.js'].decode('utf-8-sig'),re.S)
    need(match is not None,'ADAA_V2_SNAPSHOT_PARSE')
    snap=json.loads(match.group(1));evidence=decode(files['www/live_evidence.json'],'live_evidence.json')
    check_adaa_v2_snapshot(snap,evidence,line)
    pins={p:git_blob_id(files['www/'+p.rsplit('/',1)[-1]]) for p in ADAA_ASSETS|{ADAA_EVIDENCE}}
    need(snap['snapshot_meta']['public_git_blobs']==pins,'ADAA_V2_PUBLIC_PINS')
    need(proposal.get('market_data_through')==line['market_through'],'ADAA_V2_PROPOSAL_CLOCK')
    if previous is not None:
        meta=previous['snapshot_meta'];need(line['market_through']>=meta['market_data_through'],'ADAA_V2_CLOCK_REGRESSION')
        if KEY in meta:check_lineage_transition(meta[KEY],line)
    return {'market_data_through':line['market_through'],'official_signal_month':line['signal_period'],'source_commit':proposal['source_commit'],'files':len(files),'publication_authorized':False,KEY:line}


# V3 additive source compatibility. Old V1/V2 validation is preserved.
ARCH_V3='ADAA_INTEGRATED_USD_V3'
LINEAGE_V3='SLACKQUANT_SHARED_CORE_LINEAGE_V3'
VERSION_V3='ADAA_INTEGRATED_USD_V3_0'
ADAA_TICKERS_V3=set('AGG BIL PDBC USDU EEM EFA EWY GLD HYG IEF IWM LQD QQQ SHY SPY TIP TLT VGK VNQ'.split())
PUBLIC_MODEL_POLICY_V3='scripts/adaa-pds-public-model-v3-policy.json'
_v2_clock=check_lineage_clock
_v2_transition=check_lineage_transition
_v2_read_state=read_state
_v2_admit=admit
_v2_public_policy=check_public_model_policy
_v2_pds_source=check_pds_v2_source
_v2_seal_binding=seal_pds_v2_binding
_v2_adaa_source=check_adaa_v2_source

def integrated_lineage(line):
    return isinstance(line,dict) and ((line.get('contract')=='SLACKQUANT_SHARED_CORE_LINEAGE_V2' and line.get('architecture')==ARCH) or (line.get('contract')==LINEAGE_V3 and line.get('architecture')==ARCH_V3 and line.get('version_id')==VERSION_V3))

def check_lineage_clock(line):
    if isinstance(line,dict) and line.get('contract')==LINEAGE_V3:
        need(integrated_lineage(line),'V3_ARCHITECTURE')
        return _v2_clock(dict(line,contract='SLACKQUANT_SHARED_CORE_LINEAGE_V2'))
    return _v2_clock(line)

def check_lineage_transition(old,new):
    if old.get('contract')==LINEAGE_V3:
        need(new.get('contract')==LINEAGE_V3 and integrated_lineage(new),'V3_DOWNGRADE')
        return _v2_transition(dict(old,contract='SLACKQUANT_SHARED_CORE_LINEAGE_V2'),dict(new,contract='SLACKQUANT_SHARED_CORE_LINEAGE_V2'))
    return _v2_transition(old,new)

def check_component_roster_v3(meta,line):
    roster=component_roster(line,[r[0] for r in COMPONENT_CATALOG])
    roster['entries'].append(dict(id='DF_USDU',name='Defense First',origin='Published-rule adaptation',role='Defensive allocation among Treasury bonds, gold, commodities and US dollar exposure.',system_url=None))
    need(meta.get('component_roster')==roster,'V3_ROSTER')

def _v3_snapshot(raw):
    m=re.fullmatch(r'\s*window\.ADAA_SNAPSHOT\s*=\s*(\{.*\})\s*;\s*',raw.decode('utf-8-sig'),re.S)
    need(m is not None,'V3_SNAPSHOT_PARSE')
    return json.loads(m.group(1))

from math import isfinite
from collections import defaultdict
from datetime import date

DAILY_CONTRACT='ADAA_DAILY_CHART_EVIDENCE_V1'
REFS=('CORE_USD','SPY_AGG_60_40','BIL_CASH')

def close(a,b):
    return isinstance(a,(float,int)) and isinstance(b,(float,int)) and isfinite(a) and isfinite(b) and abs(a-b)<=1e-10*max(1,abs(b))

def validated_rows(series):
    rows=series['completed_daily']
    dates=[r['date'] for r in rows]
    need(len(dates)>=2 and dates==sorted(set(dates)) and dates[0]==series['start'] and dates[-1]==series['end'],'DAILY_SUPPORT')
    wealth=peak=1.
    for row in rows:
        need(date.fromisoformat(row['date']).isoformat()==row['date'],'DAILY_DATE')
        ret=row['net_return']
        need(isinstance(ret,(int,float)) and isfinite(ret) and ret>-1,'DAILY_RETURN')
        wealth*=1+ret;peak=max(peak,wealth)
        need(close(row['wealth'],wealth) and close(row['drawdown'],wealth/peak-1),'DAILY_LEDGER')
    need(close(wealth,series['metrics']['terminal']) and close(min(r['drawdown'] for r in rows),series['metrics']['mdd']),'DAILY_METRICS')
    return rows

def build_daily_evidence(snapshot,payload):
    line=snapshot['snapshot_meta'][KEY]
    need(line==payload['meta'][KEY] and line['contract']=='SLACKQUANT_SHARED_CORE_LINEAGE_V3','DAILY_V3_PAIR')
    c=payload['cockpit'];e=snapshot['performance'];core=c['full']['CORE_USD']
    daily=validated_rows(core)
    need(core['start']==e['supportStart'] and core['end']==e['supportEnd'] and core['end'][:7]==line['completed_holding_month_cutoff'],'DAILY_COMPLETED_CLOCK')
    need(close(core['metrics']['terminal']-1,e['metrics']['primary']['cumulativeReturn']) and close(core['metrics']['mdd'],e['metrics']['primary']['mdd']),'DAILY_ADAA_METRICS')
    ends={r['date'][:7]:r for r in daily}
    for row in e['path']:
        d=ends[row['date'][:7]]
        need(row['date']==d['date'] and close(row['primary'],d['wealth']),'DAILY_MONTH_END_PARITY')
    groups=defaultdict(lambda:1.)
    for row in daily:groups[row['date'][:7]]*=1+row['net_return']
    for row in snapshot['completed_returns']['monthly']:
        need(close(groups[row['month']]-1,row['net_return']),'DAILY_MONTH_RETURN')
    refs=c['references']['full']
    need(set(refs)==set(REFS),'DAILY_REFERENCE_SET')
    ref={k:validated_rows(refs[k]) for k in REFS}
    dates=[r['date'] for r in ref['CORE_USD']]
    need(all([r['date'] for r in rows]==dates for rows in ref.values()),'DAILY_REFERENCE_DATES')
    lookup={r['date']:r for r in daily}
    need(dates==[r['date'] for r in daily if r['date']>=dates[0]] and all(close(row['net_return'],lookup[row['date']]['net_return']) and close(row['wealth'],lookup[row['date']]['wealth']) for row in ref['CORE_USD']),'DAILY_REFERENCE_CORE_PARITY')
    # The native Core and reference wealth basis is preserved. Reference
    # dates begin after the zero-return Core establishment close.
    primary=[dict(date=r['date'],wealth=r['wealth'],drawdown=r['drawdown']) for r in daily]
    comparison=[dict(date=d,**{k:ref[k][i]['wealth'] for k in REFS}) for i,d in enumerate(dates)]
    return dict(contract=DAILY_CONTRACT,frequency='DAILY',authority='DERIVED_COMPLETED_CHART_ONLY',
        version_id=line['version_id'],shared_view_sha256=line['shared_view_sha256'],
        support_start=core['start'],support_end=core['end'],comparison_start=dates[0],
        primary=primary,comparison=comparison)


def check_adaa_v3_snapshot(snap, evidence, line):
    """Check V3 aggregate-only private review schema; no public approval."""
    from math import isfinite, fsum
    check_lineage_clock(line)
    need(line['contract']=='SLACKQUANT_SHARED_CORE_LINEAGE_V3' and line['architecture']==ARCH_V3 and type(line['separate_f2r_capital']) in (int,float) and line['separate_f2r_capital']==0 and line['adaa_fx_applied'] is False,'ADAA_V3_ARCHITECTURE')
    need(set(snap)=={'snapshot_meta','decision_clock','decision_monitor','portfolio_state','portfolio_history_display','performance','completed_returns','daily_chart'},'ADAA_V3_SNAPSHOT_SCOPE')
    meta=snap['snapshot_meta'];clock=snap['decision_clock'];monitor=snap['decision_monitor'];ready=line['decision_state']=='TARGET_READY'
    need(set(meta)=={'contract_id','snapshot_class','validation_status','canonical_calculation_source','final_decision_asset_count','market_data_through','official_signal_month',KEY,'public_git_blobs','component_roster'},'ADAA_V3_META_SCOPE')
    need(meta['contract_id']=='ADAA_VIEW_SNAPSHOT_V3_0' and meta['snapshot_class']=='PUBLIC_SAFE' and meta['validation_status']=='PASS_RAW_PARITY' and meta['canonical_calculation_source']=='CANONICAL_ADAA_CALCULATION_AUTHORITY' and meta['final_decision_asset_count']==19 and meta[KEY]==line,'ADAA_V3_META')
    check_component_roster_v3(meta,line)
    need(meta['market_data_through']==line['market_through'] and meta['official_signal_month']==line['signal_period'],'ADAA_V3_META_CLOCK')
    pending=not ready and clock.get('preview_status')=='NOT_ACTIVE'
    clock_fields={'official_signal_month','executable_common_close','market_data_through','canonical_performance_support_end','decision_state','ready_execution_close'}
    monitor_fields={'market_data_through','current_mtd_usd','current_mtd_through'}
    if pending:
        need(clock.get('preview_pending_dependency')=='UNRATE_LAA_INFORMATION_STATE'
             and clock.get('preview_signal_month') is None and monitor.get('intramonth_preview_active') is False,'ADAA_V3_PENDING_SCOPE')
        clock_fields|={'preview_status','preview_pending_dependency','preview_signal_month'}
        monitor_fields.add('intramonth_preview_active')
    need(set(clock)==clock_fields and clock['official_signal_month']==line['signal_period'] and clock['executable_common_close']==line['effective_execution_close'] and clock['market_data_through']==line['market_through'] and clock['decision_state']==line['decision_state'] and clock['ready_execution_close']==line['ready_execution_close'],'ADAA_V3_CLOCK')
    need(set(monitor)==monitor_fields and monitor['market_data_through']==line['market_through'],'ADAA_V3_MONITOR')
    def num(v):return type(v) in (int,float) and isfinite(v)
    mt=monitor['current_mtd_usd']
    need((mt is None and monitor['current_mtd_through'] is None) if ready else (num(mt) and mt>-1 and monitor['current_mtd_through']==line['market_through']),'ADAA_V3_MTD')
    rows=snap['portfolio_state'];field='Target_Ready' if ready else 'Preview_Target';delta='Ready_Delta' if ready else 'Preview_Delta'
    need(len(rows)==19 and {r['Asset'] for r in rows}==ADAA_TICKERS_V3 and all(set(r)=={'Asset','Official_Target','Current_Drift',field,delta} for r in rows),'ADAA_V3_PORTFOLIO_SCOPE')
    def check_book(book):
        need(set(book)==ADAA_TICKERS_V3 and all(num(v) and v>=0 for v in book.values()) and abs(fsum(book.values())-1)<=1e-10,'ADAA_V3_BOOK')
    def hash_book(book):return byte_sha256(json.dumps(book,sort_keys=True,separators=(',',':'),allow_nan=False).encode('utf-8'))
    books={k:{r['Asset']:r[k] for r in rows} for k in ('Official_Target','Current_Drift',field)}
    for key in (('Official_Target','Current_Drift') if pending else books):check_book(books[key])
    if pending:
        need(all(r[field] is r[delta] is None for r in rows),'ADAA_V3_PENDING_BOOK')
    else:
        need(all(num(r[delta]) and abs(r[delta]-(r[field]-r['Official_Target']))<=1e-10 for r in rows),'ADAA_V3_TARGET_DELTA')
    need(hash_book(books['Official_Target'])==line['core_target_sha256'] and (not ready or hash_book(books[field])==line['ready_target_sha256']),'ADAA_V3_TARGET_PIN')
    hist=snap['portfolio_history_display'];states=[r['Status'] for r in hist];prospective='TARGET_READY' if ready else 'PREVIEW'
    tail=['OFFICIAL'] if pending else ['OFFICIAL',prospective]
    need(len(hist)>=len(tail) and states==['HISTORY']*(len(hist)-len(tail))+tail,'ADAA_V3_HISTORY_STATES')
    months=[r['Holding Month'] for r in hist]
    need(months==sorted(set(months)) and all(month_after(a)==b for a,b in zip(months,months[1:])) and months[-len(tail)]==line['effective_execution_close'][:7] and (pending or months[-1]==month_after(months[-2])),'ADAA_V3_HISTORY_CLOCK')
    for r in hist:
        need(set(r)==ADAA_TICKERS_V3|{'Status','Signal Month','Holding Month'} and month_after(r['Signal Month'])==r['Holding Month'],'ADAA_V3_HISTORY_SCOPE')
        check_book({a:r[a] for a in ADAA_TICKERS_V3})
    need(all(hist[-len(tail)][a]==books['Official_Target'][a] and (pending or hist[-1][a]==books[field][a]) for a in ADAA_TICKERS_V3),'ADAA_V3_HISTORY_PARITY')
    need(snap['performance']==evidence and set(evidence)=={'schema','system','sourceAuthority','completedThrough','supportStart','supportEnd','primaryLabel','path','recentMonthly','metrics','boundary'},'ADAA_V3_EVIDENCE_SCOPE')
    need(evidence['schema']=='SLACKQUANT_LIVE_EVIDENCE_V1' and evidence['system']=='ADAA' and evidence['sourceAuthority']=='ADAA source-owned integrated USD Core · completed history only' and evidence['primaryLabel']=='ADAA Core · USD' and evidence['boundary']=='Completed current-definition USD Core history only. PDS owns investor currency implementation. Current MTD, Official decision, and Preview are excluded.','ADAA_V3_EVIDENCE_IDENTITY')
    end=evidence['completedThrough'];start=evidence['supportStart']
    need(date.fromisoformat(start).isoformat()==start and date.fromisoformat(end).isoformat()==end and start<=end==evidence['supportEnd']==clock['canonical_performance_support_end'] and end[:7]==line['completed_holding_month_cutoff'] and end<=line['market_through'],'ADAA_V3_EVIDENCE_CLOCK')
    points=evidence['path'];ds=[r['date'] for r in points]
    need(len(ds)>=2 and ds==sorted(set(ds)) and ds[0]>=start and ds[-1]==end and all(set(r)=={'date','primary'} and date.fromisoformat(r['date']).isoformat()==r['date'] and num(r['primary']) and r['primary']>0 for r in points),'ADAA_V3_EVIDENCE_PATH')
    recent=evidence['recentMonthly'];ms=[r['month'] for r in recent]
    need(1<=len(ms)<=12 and ms==sorted(set(ms)) and ms[-1]==end[:7] and all(month_after(a)==b for a,b in zip(ms,ms[1:])) and all(set(r)=={'month','primary'} and num(r['primary']) and r['primary']>-1 for r in recent),'ADAA_V3_EVIDENCE_MONTHS')
    metrics=evidence['metrics'];need(set(metrics)=={'primary'} and set(metrics['primary'])==set(CORE_METRIC_COLUMNS) and all(num(v) for v in metrics['primary'].values()) and abs(metrics['primary']['cumulativeReturn']-(points[-1]['primary']-1))<=1e-10*max(1,points[-1]['primary']),'ADAA_V3_EVIDENCE_METRICS')
    check_adaa_completed_returns(snap)
    return line

def check_pds_v3_source(records):
    """Check the public source contract BEFORE existing receiver writes.

    This is not a substitute for the pinned private source receipt, leakage
    scan, full dashboard validation, or independent portfolio admission.
    The source supplies the clock receipt; the platform never invents it.
    """
    import csv
    import io
    need(set(records)==PDS_V2_SOURCE_PATHS, 'PDS_V2_SOURCE_SCOPE')
    need(all(type(v) is bytes and v for v in records.values()), 'PDS_V2_SOURCE_BYTES')
    export, disclosure, identity, mark, clock=(decode(records[p],p) for p in (PDS_SOURCE_MANIFEST,PDS_DISCLOSURE,PDS_IDENTITY,PDS_MARK,PDS_CLOCK_RECEIPT))
    line=mark.get(KEY)
    need(isinstance(line,dict) and line.get('contract')==LINEAGE_V3 and all(x.get(KEY)==line for x in (export,disclosure,identity,clock)), 'PDS_V2_SOURCE_LINEAGE')
    check_lineage_clock(line)
    need(line['architecture']==ARCH_V3 and type(line['separate_f2r_capital']) in (int,float) and line['separate_f2r_capital']==0 and line['adaa_fx_applied'] is False, 'PDS_V2_SOURCE_ARCHITECTURE')
    need(isinstance(line['version_id'],str) and re.fullmatch(r'[A-Za-z0-9_.-]{1,80}',line['version_id']), 'PDS_V2_SOURCE_VERSION')
    need(export.get('contract_id')=='PDS_PUBLIC_EXPORT_CONTRACT_V4_INTEGRATED_RECIPE_PROTECTED' and export.get('platform_deployment_authorized') is False and export.get('authority')=='PUBLIC_RESEARCH_NO_PORTFOLIO_AUTHORITY' and export.get('no_private_leakage_scan')==export.get('recipe_protection_scan')=='PASS', 'PDS_V2_SOURCE_AUTHORITY')
    need(disclosure.get('public_component_identity')=='ADAA' and disclosure.get('current_decision_state')=='WITHHELD_BY_POLICY' and disclosure.get('intramonth_preview')=='PRIVATE_NOT_EXPORTED' and disclosure.get('completed_holding_month_cutoff')==export.get('completed_holding_month_cutoff')==line['completed_holding_month_cutoff'], 'PDS_V2_SOURCE_DISCLOSURE')
    core=identity.get('active_core',{})
    need(core.get('compact_label')=='ADAA' and core.get('composition_disclosure')=='RECIPE_PROTECTED', 'PDS_V2_SOURCE_IDENTITY')
    names=DATA_NAMES-{'public_export_manifest.json','PDS_PERFORMANCE_CLOCK_RECEIPT.json'}
    need(export.get('files_sha256')=={n:byte_sha256(records[PDS_DATA+n]) for n in names}, 'PDS_V2_SOURCE_EXPORT_HASH')
    need(export.get('performance_clock_receipt_sha256')==byte_sha256(records[PDS_CLOCK_RECEIPT]), 'PDS_V2_SOURCE_CLOCK_HASH')
    need(clock.get('schema_version')=='2.0' and clock.get('status')=='PASS' and clock.get('public_authority')=='PUBLIC_RESEARCH_NO_PORTFOLIO_AUTHORITY' and clock.get('performance_clock',{}).get('public_performance_key')=='realized holding month' and clock.get('protected_current_state') is True, 'PDS_V2_SOURCE_CLOCK_RECEIPT')
    need(mark.get('status')=='PASS' and mark.get('artifact')=='PDS_PUBLIC_CANONICAL_MIRROR_V2' and mark.get('official_mark_through')==line['market_through'] and mark.get('official_signal_period')==line['signal_period'] and mark.get('environment_specific_values_embedded') is False, 'PDS_V2_SOURCE_MARK')
    need(mark.get('html_sha256')==byte_sha256(records[PDS_HTML]) and mark.get('portfolio_history_xlsx_sha256')==byte_sha256(records[PDS_XLSX]), 'PDS_V2_SOURCE_MIRROR_HASH')
    need(mark.get('public_git_blobs')=={p:git_blob_id(records[p]) for p in PDS_ASSETS}, 'PDS_V2_SOURCE_MIRROR_PINS')
    roster=csv.DictReader(io.StringIO(records[PDS_DATA+'public_core_strategy_roster.csv'].decode('utf-8-sig')))
    rows=list(roster)
    need(roster.fieldnames and 'public_strategy_id' in roster.fieldnames and len(rows)==1 and rows[0]['public_strategy_id']=='ADAA', 'PDS_V2_SOURCE_ROSTER')
    html=records[PDS_HTML].decode('utf-8-sig')
    marker='window.PDL_DATA=';start=html.find(marker);end=html.find(';</script>',start+len(marker))
    need(html.count(marker)==1 and start>=0 and end>start and 'window.PDS_PUBLIC_SURFACE=true' in html, 'PDS_V2_SOURCE_HTML')
    payload=json.loads(html[start+len(marker):end])
    need(payload.get('meta',{}).get(KEY)==line, 'PDS_V2_SOURCE_HTML_LINEAGE')
    return line

def seal_pds_v3_binding(records, provisional, summary_raw):
    """Seal the EXISTING binder receipt after the existing summary is built.

    Pure, deterministic and no filesystem writes. Caller must use exact
    source-owned records and canonical binder output in the review workspace.
    No receipt self-hash, no release authorization, no extra public artifact.
    """
    line=check_pds_v3_source(records)
    need(isinstance(provisional,dict) and provisional.get('status')=='PDS_SLACKQUANT_PUBLIC_BINDING_PASS' and provisional.get('authority')=='PUBLIC_RESEARCH_NO_PORTFOLIO_AUTHORITY' and provisional.get('active_core_public_identity')=='ADAA' and provisional.get(KEY)==line and provisional.get('completed_holding_month_cutoff')==line['completed_holding_month_cutoff'], 'PDS_V2_BINDING_PROVISIONAL')
    need(provisional.get('source_export_manifest_sha256')==byte_sha256(records[PDS_SOURCE_MANIFEST]), 'PDS_V2_BINDING_SOURCE_HASH')
    names=DATA_NAMES-{'PDS_PERFORMANCE_CLOCK_RECEIPT.json'}
    need(provisional.get('bound_files_sha256')=={n:byte_sha256(records[PDS_DATA+n]) for n in names}, 'PDS_V2_BINDING_SOURCE_BYTES')
    match=re.search(r'export const pdsCanonicalSummary: PdsCanonicalSummary = (.*?) as PdsCanonicalSummary;\s*$',summary_raw.decode('utf-8-sig'),re.S)
    need(match is not None, 'PDS_V2_BINDING_SUMMARY_PARSE')
    s=json.loads(match.group(1))
    need(s.get('contract')=='PDS_CANONICAL_PLATFORM_SUMMARY_V1' and s.get('coreProviders')==['ADAA'] and s.get('coreVersionId')==line['version_id'] and s.get('coreSharedViewSha256')==line['shared_view_sha256'], 'PDS_V2_BINDING_SUMMARY_IDENTITY')
    completed=s.get('completedThrough','')
    need(isinstance(completed,str) and date.fromisoformat(completed).isoformat()==completed and completed[:7]==line['completed_holding_month_cutoff'] and completed<=line['market_through'] and s.get('markThrough')==line['market_through'] and s.get('officialSignal')==line['signal_period'] and s.get('executionClose')==line['effective_execution_close'], 'PDS_V2_BINDING_SUMMARY_CLOCK')
    result=dict(provisional)
    result['bound_files_sha256']={n:byte_sha256(records[PDS_DATA+n]) for n in DATA_NAMES}
    result['public_git_blobs']={PDS_DATA+n:git_blob_id(records[PDS_DATA+n]) for n in DATA_NAMES}
    result['public_git_blobs'][PDS_SUMMARY]=git_blob_id(summary_raw)
    return result

def check_adaa_v3_source(files, proposal, previous=None):
    """Existing hosted receiver V2 branch; independent approval stays external."""
    need(set(files)==ADAA_V2_FILES and proposal.get('contract')=='ADAA_HOSTED_INTAKE_PROPOSAL_V3','ADAA_V2_SOURCE_SCOPE')
    bundle=decode(files['bundle_manifest.json'],'bundle_manifest.json')
    line=proposal.get(KEY)
    need(bundle.get('bundle_id')=='ADAA_THIN_SHINY_PARALLEL_CANDIDATE_V3_0' and bundle.get('status')=='PARALLEL_NOT_PRODUCTION' and bundle.get('production_cutover_authorized') is False and bundle.get('public_snapshot_validation')=='PASS_RAW_PARITY' and set(bundle.get('files',[]))==ADAA_V2_FILES-{'bundle_manifest.json'} and bundle.get(KEY)==line,'ADAA_V2_BUNDLE')
    match=re.fullmatch(r'\s*window\.ADAA_SNAPSHOT\s*=\s*(\{.*\})\s*;\s*',files['www/snapshot.js'].decode('utf-8-sig'),re.S)
    need(match is not None,'ADAA_V2_SNAPSHOT_PARSE')
    snap=json.loads(match.group(1));evidence=decode(files['www/live_evidence.json'],'live_evidence.json')
    check_adaa_v3_snapshot(snap,evidence,line)
    pins={p:git_blob_id(files['www/'+p.rsplit('/',1)[-1]]) for p in ADAA_ASSETS|{ADAA_EVIDENCE}}
    need(snap['snapshot_meta']['public_git_blobs']==pins,'ADAA_V2_PUBLIC_PINS')
    need(proposal.get('market_data_through')==line['market_through'],'ADAA_V2_PROPOSAL_CLOCK')
    if previous is not None:
        meta=previous['snapshot_meta'];need(line['market_through']>=meta['market_data_through'],'ADAA_V2_CLOCK_REGRESSION')
        if KEY in meta and meta[KEY]['contract']==LINEAGE_V3:check_lineage_transition(meta[KEY],line)
    return {'market_data_through':line['market_through'],'official_signal_month':line['signal_period'],'source_commit':proposal['source_commit'],'files':len(files),'publication_authorized':False,KEY:line}

def read_state_v3(tree, read_blob):
    need(all(path in tree for path in PATHS), 'PAIR_MISSING_RECEIPT')
    mark, binding, meta = (decode(read_blob(tree[path]), path) for path in PATHS)
    need(mark.get('status') == 'PASS' and binding.get('status') == 'PDS_SLACKQUANT_PUBLIC_BINDING_PASS'
         and meta.get('validation_status') == 'PASS_RAW_PARITY', 'PAIR_SOURCE_STATUS')
    present = [KEY in x for x in (mark, binding, meta)]
    if not any(present):
        need(mark.get('artifact') == 'PDS_PUBLIC_CANONICAL_MIRROR_V1'
             and binding.get('active_core_public_identity') == 'ADAA + F2R'
             and meta.get('contract_id') == 'ADAA_VIEW_SNAPSHOT_V1_0', 'PAIR_UNRECOGNIZED_LEGACY')
        return dict(architecture=LEGACY, lineage=None)
    need(all(present), 'PAIR_PARTIAL_VERSION')
    line = mark[KEY]
    need(isinstance(line, dict) and line == binding[KEY] == meta[KEY], 'PAIR_LINEAGE_MISMATCH')
    check_lineage_clock(line)
    need(line['architecture'] == ARCH_V3
         and isinstance(line['version_id'], str) and re.fullmatch(r'[A-Za-z0-9_.-]{1,80}', line['version_id']) is not None,
         'PAIR_VERSION_CONTRACT')
    need(type(line['separate_f2r_capital']) in (int, float) and line['separate_f2r_capital'] == 0
         and line['adaa_fx_applied'] is False, 'PAIR_DOUBLE_FUNDING_OR_FX')
    d = line['market_through']
    need(isinstance(d, str) and date.fromisoformat(d).isoformat() == d
         and d == mark['official_mark_through'] == meta['market_data_through'], 'PAIR_MARK_CLOCK')
    for k in ('signal_period', 'completed_holding_month_cutoff'):
        need(isinstance(line[k], str) and date.fromisoformat(line[k]+'-01').isoformat() == line[k]+'-01', 'PAIR_MONTH_CLOCK')
    need(line['signal_period'] == mark['official_signal_period'] == meta['official_signal_month']
         and line['completed_holding_month_cutoff'] == binding['completed_holding_month_cutoff'], 'PAIR_COMPLETED_CLOCK')
    need(binding.get('active_core_public_identity') == 'ADAA' and meta.get('contract_id') == 'ADAA_VIEW_SNAPSHOT_V3_0', 'PAIR_ARCHITECTURE_LABEL')
    need(meta.get('snapshot_class') == 'PUBLIC_SAFE' and meta.get('canonical_calculation_source') == 'CANONICAL_ADAA_CALCULATION_AUTHORITY'
         and meta.get('final_decision_asset_count') == 19 and binding.get('authority') == 'PUBLIC_RESEARCH_NO_PORTFOLIO_AUTHORITY'
         and mark.get('environment_specific_values_embedded') is False, 'PAIR_PUBLIC_AUTHORITY')
    # Git tree IDs bind the complete public deliverables without downloading every
    # large artifact. Independent source receivers still validate SHA256/semantics.
    require_tree_binding(tree, mark, PDS_ASSETS)
    scope = {k for k in tree if k.startswith(('public/assets/systems/adaa/', 'public/assets/systems/pds/', PDS_DATA))}
    need(scope == set(PATHS)|ADAA_ASSETS|PDS_ASSETS|{PDS_DATA+x for x in DATA_NAMES}, 'PAIR_UNBOUND_PUBLIC_PATH')
    if line['contract']==LINEAGE_V3:
        check_component_roster_v3(meta,line)
        check_integrated_public_evidence(tree, meta, binding, line, read_blob)
        snap=_v3_snapshot(read_blob(tree[ADAA_SNAPSHOT]))
        evidence=json.loads(read_blob(tree[ADAA_EVIDENCE]))
        check_adaa_v3_snapshot(snap,evidence,line)
        pds={k:read_blob(tree[k]) for k in PDS_V2_SOURCE_PATHS}
        need(check_pds_v3_source(pds)==line,'V3_PUBLIC_PDS_LINEAGE')
        html=pds[PDS_HTML].decode('utf-8-sig');marker='window.PDL_DATA=';start=html.index(marker)+len(marker);end=html.index(';</script>',start)
        need(snap['daily_chart']==build_daily_evidence(snap,json.loads(html[start:end])),'V3_PUBLIC_DAILY_PARITY')
    else:
        # Earlier research-only OPEN contract remains readable for regression.
        require_tree_binding(tree, meta, ADAA_ASSETS)
        require_tree_binding(tree, binding, {PDS_DATA+x for x in DATA_NAMES})
    return dict(architecture=ARCH_V3, lineage=line)

def read_state(tree,read_blob):
    need(all(k in tree for k in PATHS),'PAIR_MISSING_RECEIPT')
    line=decode(read_blob(tree[ADAA_SNAPSHOT]),ADAA_SNAPSHOT).get(KEY,{})
    return read_state_v3(tree,read_blob) if line.get('contract')==LINEAGE_V3 else _v2_read_state(tree,read_blob)

def check_pds_v2_source(records):
    mark=decode(records[PDS_MARK],PDS_MARK)
    return check_pds_v3_source(records) if mark.get(KEY,{}).get('contract')==LINEAGE_V3 else _v2_pds_source(records)

def seal_pds_v2_binding(records,provisional,summary_raw):
    mark=decode(records[PDS_MARK],PDS_MARK)
    return seal_pds_v3_binding(records,provisional,summary_raw) if mark.get(KEY,{}).get('contract')==LINEAGE_V3 else _v2_seal_binding(records,provisional,summary_raw)

def check_adaa_v2_source(files,proposal,previous=None):
    return check_adaa_v3_source(files,proposal,previous) if proposal.get('contract')=='ADAA_HOSTED_INTAKE_PROPOSAL_V3' else _v2_adaa_source(files,proposal,previous)

def _v3_policy(tree,read_blob,*,initial=False):
    need(PUBLIC_MODEL_POLICY_V3 in tree,'V3_TRUSTED_POLICY_MISSING')
    policy=decode(read_blob(tree[PUBLIC_MODEL_POLICY_V3]),PUBLIC_MODEL_POLICY_V3)
    line=read_state_v3(tree,read_blob)['lineage']
    need(policy.get('contract')=='SLACKQUANT_PAIRED_PUBLIC_MODEL_V3' and policy.get('architecture')==ARCH_V3 and policy.get('version_id')==VERSION_V3 and policy.get('authority')=='PUBLIC_RESEARCH_NO_PORTFOLIO_AUTHORITY' and policy.get('approved_from')=='ADAA_INTEGRATED_USD_V2_0' and policy.get('release_scope')=='PUBLIC_RESEARCH_ONLY' and policy.get('operational_install_authorized') is False and line['market_through']>=policy.get('initial_market_through','9999'),'V3_POLICY_SCOPE')
    need(all(isinstance(policy.get(k),str) and HASH.fullmatch(policy[k]) for k in ('initial_shared_view_sha256','prior_shared_view_sha256','owner_final_approval_sha256','final_source_sha256')),'V3_POLICY_PINS')
    if initial or line['market_through']==policy['initial_market_through']:
        scope={k for k in tree if k.startswith(('public/assets/systems/adaa/','public/assets/systems/pds/','public/data/systems/adaa/',PDS_DATA)) or k in ('src/data/pdsCanonicalSummary.ts','src/data/pdsPublicSnapshot.ts')}
        pins=policy['initial_blobs']
        need(set(pins)==scope and all(tree[k]==v for k,v in pins.items()) and line['shared_view_sha256']==policy['initial_shared_view_sha256'] and line['market_through']==policy['initial_market_through'],'V3_INITIAL_EXACT_BYTES')
    return dict(architecture=ARCH_V3,lineage=line)

def check_public_model_policy(tree,read_blob,*,initial=False):
    state=read_state(tree,read_blob)
    if state['architecture']==ARCH_V3:return _v3_policy(tree,read_blob,initial=initial)
    return _v2_public_policy(tree,read_blob,initial=initial)

def admit(main,overlay,read_blob):
    need(not ({POLICY,PUBLIC_MODEL_POLICY,PUBLIC_MODEL_POLICY_V3}&set(overlay)),'PAIR_POLICY_SELF_APPROVAL')
    old=read_state(main,read_blob);merged={**main,**overlay};new=read_state(merged,read_blob)
    if new['architecture']!=ARCH_V3:
        need(old['architecture']!=ARCH_V3,'V3_DOWNGRADE')
        return _v2_admit(main,overlay,read_blob)
    initial=old['architecture']!=ARCH_V3
    state=_v3_policy(merged,read_blob,initial=initial)
    line=state['lineage'];prior=old['lineage']
    need(prior is not None and line['market_through']>=prior['market_through'],'V3_STALE_MARK')
    if initial:
        policy=decode(read_blob(main[PUBLIC_MODEL_POLICY_V3]),PUBLIC_MODEL_POLICY_V3)
        need(prior['version_id']==policy['approved_from'] and prior['shared_view_sha256']==policy['prior_shared_view_sha256'],'V3_PRIOR_MODEL_PIN')
    else:check_lineage_transition(prior,line)
    if old!=state:need(all(k in overlay and overlay[k]!=main.get(k) for k in PATHS),'V3_ATOMIC_RECEIPTS')
    return state
