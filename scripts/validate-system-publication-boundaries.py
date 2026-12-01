#!/usr/bin/env python3
from pathlib import Path
import re
import json
import math
ROOT=Path(__file__).resolve().parents[1]

def need(cond,msg):
    if not cond: raise SystemExit(f'SYSTEM_PUBLICATION_BOUNDARY_FAIL: {msg}')
def txt(rel):
    p=ROOT/rel
    need(p.is_file(),f'missing {rel}')
    return p.read_text(encoding='utf-8-sig')

pds=txt('scripts/publish-pds-public.ps1')
need('PDS_SOURCE_OWNED_RELEASE_DELEGATE_V1' in pds,'PDS compatibility publisher is not delegated')
need('PDS_RELEASE.ps1' in pds and '-Action refresh-publish' in pds,'PDS compatibility publisher does not call canonical source controller')
for forbidden in ['sync-pds-public.ps1','npm.cmd run typecheck','npm.cmd run build','validate-adaa-system.ps1','git push origin main']:
    need(forbidden not in pds,f'PDS compatibility publisher contains duplicate release logic: {forbidden}')

release=txt('scripts/validate-release.mjs')
need('validate-system-publication-boundaries.py' in release,'canonical release gate does not include publication-boundary audit')
doc=txt('docs/SYSTEM_PUBLICATION_BOUNDARIES.md')
for token in ['PDS','Equity Alpha','F2R','ADAA','Scenario Stress Lab','npm run validate:release']:
    need(token in doc,f'boundary document missing {token}')

systems=txt('src/data/systems.ts')
for slug in ['pds','adaa','f2r','equity-alpha','scenario-stress-lab']:
    need(f'slug: "{slug}"' in systems,f'system registry missing {slug}')

need((ROOT/'src/app/systems/pds/page.tsx').is_file(),'PDS page missing')
need((ROOT/'src/app/systems/equity-alpha/page.tsx').is_file(),'Equity Alpha page missing')
need((ROOT/'src/app/systems/scenario-stress-lab/page.tsx').is_file(),'Stress Lab page missing')

# Fast publication consistency checks. These read local public data only;
# never rerun a model, vendor price feed, or download live market data.
def js_payload(rel, prefix):
    raw = txt(rel).strip()
    need(raw.startswith(prefix), f'{rel}: public assignment missing')
    return json.loads(raw[len(prefix):].strip().removesuffix(';').strip())

def completed(system):
    obj = json.loads(txt(f'public/data/systems/{system}/live_evidence.json'))
    rows = obj.get('path') or []
    need(obj.get('schema') == 'SLACKQUANT_LIVE_EVIDENCE_V1' and obj.get('system') == system.upper(),
         f'{system}: invalid public evidence identity')
    need(len(rows) > 12 and all(re.fullmatch(r'\d{4}-\d{2}-\d{2}', str(r.get('date'))) for r in rows),
         f'{system}: missing or invalid completed dates')
    dates = [r['date'] for r in rows]
    need(dates == sorted(set(dates)), f'{system}: duplicate or nonmonotonic dates')
    end = dates[-1]
    need(end == obj.get('completedThrough') == obj.get('supportEnd'),
         f'{system}: platform completed cutoff does not match path')
    recent = obj.get('recentMonthly') or []
    need(bool(recent) and recent[-1].get('month') == end[:7],
         f'{system}: latest monthly return not aligned with completed month')
    need(all(math.isfinite(float(r['primary'])) for r in rows),
         f'{system}: non-finite public wealth')
    return end

# The generated PDS platform clock is a completed TRADING close, not the
# administrative calendar month-end. Enforce parity against PDS Core's own
# support end; independent systems may refresh on different days.
pds_summary = txt('src/data/pdsCanonicalSummary.ts')
pds_completed = re.search(r'"completedThrough":\s*"(\d{4}-\d{2}-\d{2})"', pds_summary)
pds_core_end = re.search(r'"label":\s*"PDS Core",\s*"supportStart":\s*"[^"]+",\s*"supportEnd":\s*"(\d{4}-\d{2}-\d{2})"', pds_summary)
need(pds_completed is not None and pds_core_end is not None
     and pds_completed.group(1) == pds_core_end.group(1),
     'PDS: platform completed-through differs from actual Core trading-close support')
# F2R's official operating viewer is first-party GitHub Pages; avoid
# accidentally reintroducing legacy Streamlit deployment claims in the UI.
f2r_system_page = txt('src/app/systems/f2r/page.tsx')
need('Streamlit' not in f2r_system_page and
     '/systems/mvar/dashboard/' in systems,
     'F2R: obsolete Streamlit description or missing official static dashboard link')

adaa_end, f2r_end = completed('adaa'), completed('f2r')
adaa = js_payload('public/assets/systems/adaa/snapshot.js', 'window.ADAA_SNAPSHOT =')
a_meta = adaa.get('snapshot_meta') or {}
a_clock = adaa.get('decision_clock') or {}
need(a_meta.get('validation_status') == 'PASS_RAW_PARITY',
     'ADAA: snapshot parity status not PASS')
need(a_clock.get('canonical_performance_support_end') == adaa_end,
     'ADAA: dashboard and platform completed cutoffs differ')
need(a_meta.get('market_data_through', '') >= adaa_end,
     'ADAA: market clock predates completed evidence')
adaa_html = txt('public/assets/systems/adaa/index.html')
need('snapshot.js' in adaa_html and 'dashboard.js' in adaa_html,
     'ADAA: dashboard asset references missing')

eq = js_payload('public/dashboards/equity-alpha/data/dashboard_data.js',
                'window.EA_HISTORY_DATA =')
live = js_payload('public/dashboards/equity-alpha/data/live_overlay.js',
                  'window.EA_LIVE_OVERLAY =')
history = eq.get('globalFinalDaily') or []
e_meta = eq.get('meta') or {}
l_meta = live.get('meta') or {}
need(len(history) > 12 and e_meta.get('performanceThroughCompletedDate') == history[-1].get('date'),
     'Equity Alpha: completed daily cutoff mismatch')
need(l_meta.get('completedCloseCutoff') == history[-1].get('date'),
     'Equity Alpha: history/current completed boundaries differ')
need(l_meta.get('marketDataThrough','') >= history[-1]['date'],
     'Equity Alpha: market clock predates completed history')
need(l_meta.get('signalMonth') == e_meta.get('latestSignalMonth') and
     l_meta.get('holdingMonth','') > l_meta.get('signalMonth',''),
     'Equity Alpha: signal/holding month mismatch')
holdings = live.get('currentHoldings') or []
need(bool(holdings) and abs(sum(float(x.get('targetWeight',0)) for x in holdings)-1) < 1e-8,
     'Equity Alpha: official target weights do not sum to 100%')
# Check public calendar accounting independently of the source-owned producer.
# Do not recompute strategy signals or the optional mixed-profile allocation rule.
def close_value(a, b):
    return math.isfinite(float(a)) and math.isfinite(float(b)) and math.isclose(float(a), float(b), rel_tol=1e-8, abs_tol=1e-9)

def dates_ordered(rows, field):
    dates = [r[field] for r in rows]
    return dates == sorted(set(dates)) and all(re.fullmatch(r'\d{4}-\d{2}-\d{2}', d) for d in dates)

def equity_calendar_parity(eq, live):
    hist = eq['globalFinalDaily']
    need(dates_ordered(hist, 'date'), 'Equity Alpha: completed daily date sequence invalid')
    monthly = {}
    prior = None
    for row in hist:
        p, b = float(row['portfolio_wealth']), float(row['benchmark_wealth'])
        pr, br = float(row['portfolio_return']), float(row['benchmark_return'])
        need(all(math.isfinite(x) for x in (p,b,pr,br)) and min(p,b,1+pr,1+br)>0,
             'Equity Alpha: invalid completed daily values')
        if prior is not None:
            need(close_value(p/prior[0]-1, pr) and close_value(b/prior[1]-1, br),
                 'Equity Alpha: daily return / cumulative wealth mismatch '+row['date'])
        else:
            need(close_value(p,1) and close_value(b,1) and close_value(pr,0) and close_value(br,0),
                 'Equity Alpha: invalid starting baseline')
        prior = (p,b)
        month = row['date'][:7]
        factors = monthly.setdefault(month, [1.,1.,row['date']])
        factors[0] *= 1+pr
        factors[1] *= 1+br
        factors[2] = row['date']
    source_months = eq['dailyPerformanceAuthority']['calendarMonthly']
    need([r['month'] for r in source_months] == list(monthly),
         'Equity Alpha: completed calendar month coverage mismatch')
    for r in source_months:
        p,b,end = monthly[r['month']]
        need(r['endDate']==end and close_value(p-1,r['alphaReturn']) and close_value(b-1,r['benchmarkReturn'])
             and close_value(p-b,r['activeReturn']),
             'Equity Alpha: completed calendar return mismatch '+r['month'])
    meta = live['meta']
    daily = live['daily']
    need(bool(daily) and dates_ordered(daily,'date') and daily[0]['date']==meta['mtdBaselineDate']==hist[-1]['date']
         and daily[-1]['date']==meta['marketDataThrough'],
         'Equity Alpha: current MTD path dates disagree')
    for row in daily:
        need(close_value(row['alphaNav']-1,row['alphaMtd']) and close_value(row['benchmarkNav']-1,row['benchmarkMtd'])
             and close_value(row['alphaMtd']-row['benchmarkMtd'],row['activeMtd']),
             'Equity Alpha: current MTD path accounting mismatch '+row['date'])
    current = live['currentPerformance']
    for key in ('alphaMtd','benchmarkMtd','activeMtd'):
        need(close_value(current[key],daily[-1][key]),'Equity Alpha: current MTD endpoint mismatch '+key)
    year = meta['holdingMonth'][:4]
    py = math.prod(v[0] for k,v in monthly.items() if k.startswith(year))*(1+current['alphaMtd'])-1
    by = math.prod(v[1] for k,v in monthly.items() if k.startswith(year))*(1+current['benchmarkMtd'])-1
    need(close_value(py,current['alphaYtd']) and close_value(by,current['benchmarkYtd'])
         and close_value(py-by,current['activeYtd']), 'Equity Alpha: current YTD mismatch')
    for label, rows in (('effective', live['currentHoldings']), ('preview', live.get('preview',{}).get('holdings',[]))):
        if label=='preview' and live.get('preview',{}).get('meta',{}).get('status')!='PREVIEW':
            need(not rows,'Equity Alpha: non-preview state has preview holdings')
            continue
        need(bool(rows) and len(rows)==len({r['ticker'] for r in rows}), 'Equity Alpha: duplicate or missing '+label+' holdings')
        need(close_value(sum(r['targetWeight'] for r in rows),1),'Equity Alpha: '+label+' weight total mismatch')
        for r in rows:
            parts=[r[k] for k in ('a0Contribution','regionalContribution','alphaContribution')]
            need(all(math.isfinite(float(x)) and x>=-1e-12 for x in [r['targetWeight'],*parts])
                 and close_value(sum(parts),r['targetWeight']),
                 'Equity Alpha: '+label+' layer contribution mismatch '+r['ticker'])
    need(close_value(sum(r['currentWeight'] for r in live['currentHoldings']),1),
         'Equity Alpha: marked weight total mismatch')

equity_calendar_parity(eq, live)

rank = live.get('currentUniverseRanks') or []
need(bool(rank) and len(rank) == len(set(str(x.get('ticker')) for x in rank)),
     'Equity Alpha: current universe empty or contains duplicates')
eq_app = txt('public/dashboards/equity-alpha/assets/app.js')
need('Current universe (' in eq_app and 'latest.length' in eq_app,
     'Equity Alpha: current universe displayed count is not live-bound')
need('Completed YTD' in eq_app and 'Current YTD' in eq_app,
     'Equity Alpha: current/completed YTD labels missing')
eq_html = txt('public/dashboards/equity-alpha/index.html')
need(all(t in eq_html for t in ('data/dashboard_data.js','data/live_overlay.js','assets/app.js')),
     'Equity Alpha: dashboard asset references missing')
need('"/systems/mvar/dashboard/"' in systems and
     '"/systems/adaa/dashboard/"' in systems and
     '"/dashboards/equity-alpha/"' in systems,
     'SlackQuant: canonical dashboard links missing')
index = txt('src/app/systems/page.tsx')
need('getLiveSystemEvidence("adaa").completedThrough' in index and
     'getLiveSystemEvidence("f2r").completedThrough' in index and
     'getEquityAlphaEvidence().supportEnd' in index and
     'pdsCanonicalSummary.markThrough' in index,
     'SlackQuant systems index: independently published clocks not bound')
# F2R candidate static viewer remains additive until accepted; validates only the
# source-owned public snapshot and platform-completed history (no vendor re-pricing).
static_state = json.loads(txt('public/data/systems/f2r/public_state.json'))
need(static_state.get('schema_version') == '2.0' and static_state.get('system',{}).get('short_name') == 'F2R',
     'F2R static: invalid source-owned snapshot schema/system')
p = static_state.get('completed_performance') or {}
need(p.get('as_of_date') == p.get('support_end') == f2r_end,
     'F2R static: completed cutoff disagrees with the existing platform evidence')
official = (static_state.get('live_state') or {}).get('official') or {}
selection = official.get('holdings') or []
need(len(selection) == 4 and len({h.get('asset') for h in selection}) == 4 and
     abs(sum(float(h.get('target_weight', 0)) for h in selection)-1) < 1e-8,
     'F2R static: current official selection/weight invalid')
need(official.get('signal_period','') < official.get('holding_month',''),
     'F2R static: official signal/holding clock invalid')
need(len(p.get('growth_series') or []) > 100 and len(p.get('drawdown_series') or []) > 100,
     'F2R static: completed performance series missing')
# A source-owned return series must agree with its own published wealth and
# annual totals. Do not reconstruct the model or assume an execution schedule.
def mvar_calendar_parity(state):
    p=state['completed_performance']
    months=p['monthly_returns']
    keys=[r['month'] for r in months]
    need(bool(keys) and keys==sorted(set(keys)) and keys[-1]==p['support_end'][:7],
         'MVAR: completed calendar month coverage mismatch')
    need(all(math.isfinite(float(r['return'])) and r['return']>-1 for r in months),
         'MVAR: invalid monthly return')
    wealth=math.prod(1+r['return'] for r in months)
    need(close_value(wealth,p['metrics']['terminal_wealth']) and close_value(wealth,p['growth_series'][-1]['growth']),
         'MVAR: monthly cumulative wealth mismatch')
    annual=p['annual_returns']
    years=sorted({k[:4] for k in keys})
    need([r['period'][:4] for r in annual]==years, 'MVAR: annual return coverage mismatch')
    for r in annual:
        total=math.prod(1+m['return'] for m in months if m['month'].startswith(r['period'][:4]))-1
        need(close_value(total,r['return']),'MVAR: annual return mismatch '+r['period'])
    for field, rows in (('growth',p['growth_series']),('drawdown',p['drawdown_series'])):
        need(dates_ordered(rows,'date') and rows[0]['date']==p['support_start'] and rows[-1]['date']==p['support_end']
             and all(math.isfinite(float(r[field])) for r in rows),
             'MVAR: invalid '+field+' path')
    need([r['date'] for r in p['growth_series']]==[r['date'] for r in p['drawdown_series']],
         'MVAR: growth and drawdown paths disagree')

mvar_calendar_parity(static_state)

need((ROOT/'src/app/systems/f2r/dashboard/page.tsx').is_file() and
     (ROOT/'src/app/systems/mvar/dashboard/page.tsx').is_file() and
     (ROOT/'src/components/F2RStaticDashboard.tsx').is_file(),
     'F2R static: viewer source missing')

# RAMA: independent source-owned derived workspace, never a platform model.
# Pending and activated states are mutually exclusive; route/registry/artifact
# must move together. Approval itself is checked by the scoped intake receiver.
rama_system = re.search(r'(?ms)^  \{\n    slug: "rama",\n(.*?)^  \},?$', systems)
rama_research = re.search(r'(?ms)^  \{\n    slug: "rama",\n(.*?)^  \},?$', txt('src/data/research.ts'))
need(rama_system is not None and rama_research is not None, 'RAMA: paired records missing')
rama_href = '/systems/tfaa/dashboard/'
def rama_link(block, key):
    match = re.search(r'(?m)^\s*' + re.escape(key) + r':\s*"([^"]+)"', block.group(1))
    return match.group(1) if match else ''
rama_system_href = rama_link(rama_system, 'publicDashboard')
rama_research_href = rama_link(rama_research, 'operationalDashboard')
rama_route = ROOT/'src/app/systems/rama/dashboard/page.tsx'
rama_html = ROOT/'public/assets/systems/rama/index.html'
need(rama_system_href == rama_research_href and rama_system_href in ('', rama_href),
     'RAMA: research/system dashboard links disagree or are noncanonical')
if rama_system_href:
    need(rama_route.is_file() and (ROOT/'src/app/systems/tfaa/dashboard/page.tsx').is_file() and rama_html.is_file(), 'RAMA: activated dashboard route/artifact missing')
    need('/assets/systems/rama/index.html' in txt('src/app/systems/rama/dashboard/page.tsx'),
         'RAMA: dashboard wrapper points to wrong artifact')
    import runpy
    rama_receiver = runpy.run_path(str(ROOT/'scripts/sync-rama-public-candidate.py'))
    try:
        rama_state = rama_receiver['validate_state'](rama_receiver['embedded'](rama_html.read_bytes()))
    except (ValueError, KeyError, TypeError, IndexError) as exc:
        raise SystemExit(f'SYSTEM_PUBLICATION_BOUNDARY_FAIL: RAMA derived workspace: {exc}')
    print('RAMA_PUBLIC_WORKSPACE_PARITY_PASS market=' + rama_state['through'] +
          ' completed=' + rama_state['execution'])
else:
    need(not rama_route.exists() and not rama_html.exists(), 'RAMA: unlinked dashboard route/artifact present')
    print('RAMA_PUBLIC_WORKSPACE_PENDING')

print('SYSTEM_PLATFORM_DATA_PARITY_PASS ADAA=' + adaa_end +
      ' F2R=' + f2r_end + ' EquityAlpha=' + history[-1]['date'])

print('SYSTEM_PUBLICATION_BOUNDARY_PASS')
