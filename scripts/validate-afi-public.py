"""Read-only AFI first-admission/refresh validation; no model calculation or publication."""
import datetime as dt,json,math,re
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
def need(x,m):
    if not x:raise SystemExit("AFI_PUBLIC_BOUNDARY_FAIL "+m)
def read(p):return (ROOT/p).read_text(encoding="utf-8")
def payload(s,ident):
    a=re.findall(r'<script type="application/json" id="'+ident+r'">(.*?)</script>',s,re.S)
    need(len(a)==1,ident);return json.loads(a[0])
s=read("public/assets/systems/afi/index.html")
p=payload(s,"afi-chart-data");h=payload(s,"history-data")
need(p["version"]=="AFI_DASHBOARD_V2" and p["preview"] is False and p["forward"] is None,"authority")
d=p["completed"];dates=d["dates"];n=len(dates)
need(n>252 and dates==sorted(set(dates)) and all(dt.date.fromisoformat(x).isoformat()==x for x in dates),"daily support")
need(len(d["nav"])==len(d["drawdown"])==4,"series count")
for a,b in zip(d["nav"],d["drawdown"]):
    need(len(a)==len(b)==n and abs(a[0]-100)<1e-8,"series support")
    peak=0
    for v,dd in zip(a,b):
        need(math.isfinite(v) and v>0 and math.isfinite(dd),"finite")
        peak=max(peak,v);need(abs(dd-(v/peak-1))<1e-10,"daily drawdown")
c=re.search(r'<div class="clocks"><div><small>Completed performance</small><b>([^<]+)</b></div><div><small>Market data through</small><b>([^<]+)</b></div><div><small>Model signal</small><b>([^<]+)</b></div><div><small>Model execution</small><b>([^<]+)</b>',s)
if c is None:
    c=re.search(r'<div class="clocks"><div><small>Completed through</small><b>([^<]+)</b></div><div><small>Market data through</small><b>([^<]+)</b></div><div><small>Effective signal</small><b>([^<]+)</b></div><div><small>Effective execution</small><b>([^<]+)</b>',s)
need(c is not None,"clock fields");completed,mark,signal,execution=c.groups()
need(all(dt.date.fromisoformat(x).isoformat()==x for x in c.groups()) and completed==dates[-1] and completed<=mark and signal<execution<=mark,"clocks")
assets="AGG TLT HYG LQD TIP BIL IEF SHY MBB EMB VCSH VTIP BNDX".split()
need(bool(h) and [r[0] for r in h]==sorted(set(r[0] for r in h)) and h[-1][0]==signal,"history clocks")
for day,w,a in h:
    need(dt.date.fromisoformat(day).isoformat()==day and a==assets and len(w)==13 and all(math.isfinite(x) and 0<=x<=100 for x in w) and abs(sum(w)-100)<1e-8,"history weights")
need(not any(x in s for x in ("Private review of proposed public reader","URL.createObjectURL","Download exact daily chart values","prices.csv","rates.csv","source_evidence","ROUTINE_CURRENT","_LOCAL_RUNTIME","H60 shadow","public_release_authorized")),"scope")
for route in ("research/afi","systems/afi","systems/afi/dashboard"):
    need((ROOT/"src/app"/route/"page.tsx").is_file(),"route "+route)
sys=read("src/data/systems.ts");res=read("src/data/research.ts")
need('slug: "afi"' in sys and 'slug: "afi"' in res and 'publicDashboard: "/systems/afi/dashboard/"' in sys and 'operationalDashboard: "/systems/afi/dashboard/"' in res and 'relatedResearch: "/research/afi/"' in sys,"paired registry")
need('/assets/systems/afi/index.html' in read("src/app/systems/afi/dashboard/page.tsx"),"wrapper")
need('afi: () => {const e=getAfiEvidence();return completedAndMarket(e.completedThrough,e.through);}' in read("src/lib/systemPresentation.ts") and 'assertSystemPresentationCoverage()' in read("src/app/systems/page.tsx"),"catalog clock")
print("AFI_PUBLIC_BOUNDARY_PASS",n,len(h),completed,mark)
