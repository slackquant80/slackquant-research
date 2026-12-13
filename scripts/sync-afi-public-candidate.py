"""AFI bounded artifact intake; no model, data acquisition or deployment."""
import argparse,hashlib,json,math,os,tempfile,types
from datetime import date
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
TARGET=ROOT/'public/assets/systems/afi/index.html'
SCHEMA='AFI_DERIVED_READER_V2'
REVISION='3.0'
SCOPES=['daily_model_and_comparator_wealth','executed_asset_targets_and_model_drift','aggregate_cost_risk_and_balanced_comparison']
NAMES=['AFI','AGG','Short EW']
SHELL_SHA='4c5407763a7009c52484c35601299ef73ca8185b0c5a7f50eb42469dae283160'
ASSETS='AGG TLT HYG LQD TIP BIL IEF SHY MBB EMB VCSH VTIP BNDX'.split()
GROUPS=dict(zip(ASSETS,'aggregate treasury high_yield investment_grade inflation cash treasury treasury mortgage em_usd investment_grade inflation international_hedged'.split()))
COSTS=[0,3,5,10,25,50]
METRICS='cagr vol mdd turnover sharpe_excess_BIL'.split()
def require(ok,why):
    if not ok:raise ValueError(why)
def sha(b):return hashlib.sha256(b).hexdigest()
def blob(b):return hashlib.sha1(b'blob '+str(len(b)).encode()+b'\0'+b).hexdigest()
def canonical(d):return json.dumps(d,allow_nan=False,separators=(',',':'),sort_keys=True).encode('utf-8')
def strict(raw):
    def pairs(items):
        d={}
        for k,v in items:require(k not in d,'DUPLICATE_KEY');d[k]=v
        return d
    def bad(x):raise ValueError('NONFINITE_JSON')
    return json.loads(raw,object_pairs_hook=pairs,parse_constant=bad)
def read(p):return strict(p.read_bytes())
def fields(d,n):require(isinstance(d,dict) and set(d)==set(n.split()),'FIELDS:'+n)
def finite(x):return type(x) in (float,int) and math.isfinite(x)
def iso(x):require(isinstance(x,str) and date.fromisoformat(x).isoformat()==x,'DATE');return x
def weight(w):
    require(isinstance(w,dict) and set(w)==set(ASSETS),'WEIGHT_ASSETS')
    require(all(finite(x) and 0<=x<=1 for x in w.values()) and abs(sum(w.values())-1)<1e-10,'WEIGHTS')
def numeric_metrics(m):
    require(all(finite(x) for x in m.values()),'METRIC_VALUES')
    require(m['cagr']>-1 and m['vol']>=0 and -1<m['mdd']<=0 and m['turnover']>=0,'METRIC_BOUNDS')

v1=types.SimpleNamespace(ASSETS=ASSETS,GROUPS=GROUPS,COSTS=COSTS,fields=fields,iso=iso,finite=finite,numeric_metrics=numeric_metrics,weight=weight)
def validate(d):
    v1.fields(d,'schema synthetic through completedThrough dates assets groups costs series metrics mixed official history')
    require(d['schema']==SCHEMA and type(d['synthetic']) is bool,'SCHEMA')
    require(d['assets']==v1.ASSETS and d['groups']==v1.GROUPS and d['costs']==v1.COSTS,'IDENTITIES')
    ds=d['dates'];require(len(ds)>250 and ds==sorted(set(map(v1.iso,ds))) and ds[0]=='2014-07-01' and ds[-1]==d['through'] and d['completedThrough'] in ds,'CLOCK')
    years=(date.fromisoformat(ds[-1])-date.fromisoformat(ds[0])).days/365.2425
    require(set(d['series'])==set(d['metrics'])==set(d['mixed'])==set(map(str,v1.COSTS)),'COSTS')
    for bp in d['series']:
        require(set(d['series'][bp])==set(d['metrics'][bp])==set(d['mixed'][bp])==set(NAMES),'SERIES')
        for n,a in d['series'][bp].items():
            require(len(a)==len(ds) and a[0]==1 and all(v1.finite(x) and x>0 for x in a),'NAV')
            m=d['metrics'][bp][n];v1.fields(m,' '.join(METRICS));v1.numeric_metrics(m)
            r=[b/a-1 for a,b in zip(a,a[1:])];avg=sum(r)/len(r);peak=1.;mdd=0.
            for x in a:peak=max(peak,x);mdd=min(mdd,x/peak-1)
            check={'cagr':a[-1]**(1/years)-1,'vol':math.sqrt(sum((x-avg)**2 for x in r)/(len(r)-1)*252),'mdd':mdd}
            require(max(abs(m[k]-v) for k,v in check.items())<1e-9,'METRICS')
            q=d['mixed'][bp][n];v1.fields(q,' '.join(METRICS));v1.numeric_metrics(q)
    o=d['official'];v1.fields(o,'signal execution target holdings');v1.weight(o['target']);v1.weight(o['holdings'])
    require(v1.iso(o['signal'])<v1.iso(o['execution'])<=d['through'] and o['signal']<=d['completedThrough']<=d['through'],'OFFICIAL_CLOCK')
    require(d['completedThrough']==o['signal'] or d['completedThrough']==d['through'],'COMPLETED_CLOCK')
    idx={x:i for i,x in enumerate(ds)};prev=None
    for h in d['history']:
        v1.fields(h,'signal execution weights');v1.weight(h['weights']);require(v1.iso(h['signal'])<v1.iso(h['execution'])<=d['through'] and h['execution'] in idx,'HISTORY')
        if prev:require(h['signal']>prev['signal'] and h['execution']>prev['execution'] and idx[h['execution']]==idx[h['signal']]+1,'NEXT_CLOSE')
        else:require(h['execution']==ds[0],'INITIAL')
        prev=h
    require(prev is not None and prev['signal']==o['signal'] and prev['execution']==o['execution'] and prev['weights']==o['target'],'TARGET_PARITY')
    return d


def embedded(html):
    s=html.decode('utf-8');marker='const D=';require(s.count(marker)==1,'EMBED_MARKER')
    before,after=s.split(marker,1);_,end=json.JSONDecoder().raw_decode(after)
    require(sha((before+marker+after[end:]).encode())==SHELL_SHA,'READER_SHELL')
    return validate(strict(after[:end].encode()))
def approved(candidate,approval,approval_hash,rights_record):
    # Approval is supplied by the same governed release owner as other systems.
    # This validates artifact scope and identity, not an independent vendor licence.
    raw=approval.read_bytes();require(sha(raw)==approval_hash,'APPROVAL_HASH');a=strict(raw);m=read(candidate/'PRIVATE_REVIEW_RECEIPT.json')
    fields(a,'schema status rights rightsEvidenceSha256 candidateReceiptSha256 scope artifacts through readerRevision')
    require(a['schema']==m['schema']==SCHEMA and a['readerRevision']==m['readerRevision']==REVISION and a['status']=='APPROVED_PUBLIC_RELEASE' and a['rights']=='APPROVED' and m['status']=='HOLD_RIGHTS_AND_RELEASE_APPROVAL' and m['synthetic'] is False,'APPROVAL')
    e=read(rights_record);fields(e,'schema status source scope reviewer evidenceReference')
    require(sha(rights_record.read_bytes())==a['rightsEvidenceSha256'] and e['schema']=='AFI_RIGHTS_REVIEW_V1' and e['status']=='APPROVED' and e['scope']==SCOPES and all(isinstance(e[k],str) and e[k].strip() for k in ('source','reviewer','evidenceReference')),'EXISTING_OWNER_APPROVAL_RECORD')
    require(a['candidateReceiptSha256']==sha((candidate/'PRIVATE_REVIEW_RECEIPT.json').read_bytes()) and a['scope']==m['scope']==SCOPES and a['artifacts']==m['artifacts'] and a['through']==m['through'],'APPROVAL_BINDING')
    html=(candidate/'index.html').read_bytes();state=(candidate/'public_state.json').read_bytes()
    require(a['artifacts']=={'index.html':sha(html),'public_state.json':sha(state)},'ARTIFACT_HASH')
    d=validate(strict(state));require(d['synthetic'] is False and embedded(html)==d and d['through']==m['through'] and d['completedThrough']==m['completedThrough'],'ARTIFACT_PARITY')
    return html,d
def sync(candidate,approval,approval_hash,rights_record,write=False,target=TARGET):
    html,d=approved(candidate,approval,approval_hash,rights_record)
    if target.exists():
        old=embedded(target.read_bytes());require(old['through']<=d['through'] and old['completedThrough']<=d['completedThrough'],'CLOCK_REGRESSION')
    changed=not target.exists() or target.read_bytes()!=html
    if write and changed:
        target.parent.mkdir(parents=True,exist_ok=True)
        fd,name=tempfile.mkstemp(prefix='.afi-',dir=target.parent)
        try:
            with os.fdopen(fd,'wb') as f:f.write(html);f.flush();os.fsync(f.fileno())
            os.replace(name,target)
        finally:
            if os.path.exists(name):os.unlink(name)
    return {'status':'AFI_PUBLIC_ARTIFACT_PASS','changed':changed,'through':d['through'],'completedThrough':d['completedThrough'],'sha256':sha(html)}
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--candidate',type=Path,required=True);p.add_argument('--approval',type=Path,required=True);p.add_argument('--approval-sha256',required=True);p.add_argument('--rights-record',type=Path,required=True)
    m=p.add_mutually_exclusive_group(required=True);m.add_argument('--check',action='store_true');m.add_argument('--write',action='store_true');a=p.parse_args()
    print(json.dumps(sync(a.candidate,a.approval,a.approval_sha256,a.rights_record,a.write),indent=2))
