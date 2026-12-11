import fs from "node:fs";
import path from "node:path";
import { assertAdaaCoreEvidence, getLiveSystemEvidence, getPublishedCoreVersion } from "@/lib/liveSystemEvidence";

type Daily = {date:string;wealth:number;net_return:number;drawdown:number};
type Series = {start:string;end:string;completed_daily:Daily[];metrics:Record<string,number>};
function requireDaily(ok:unknown, reason:string):asserts ok {if(!ok)throw new Error("ADAA_DAILY_DISPLAY_"+reason);}
const close=(a:number,b:number)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=1e-10*Math.max(1,Math.abs(a),Math.abs(b));

// Build-time read-only projection of the already admitted shared Core ledger.
// No pricing request, new accounting, persisted data copy or model execution.
export function getAdaaDailyDisplay(){
 const version=getPublishedCoreVersion();
 if(!version.integrated)return null;
 const evidence=getLiveSystemEvidence("adaa");assertAdaaCoreEvidence(version,evidence);
 const html=fs.readFileSync(path.join(process.cwd(),"public/assets/systems/pds/Portfolio_Decision_System_Public.html"),"utf8");
 const match=html.match(/<script>\s*window\.PDL_DATA\s*=\s*(\{[\s\S]*?\})\s*;\s*<\/script>/);
 requireDaily(match,"LEDGER_PARSE");
 const data=JSON.parse(match[1]),line=data.meta?.portfolio_version_lineage;
 requireDaily(line?.shared_view_sha256===version.lineage.shared_view_sha256&&line.version_id===version.lineage.version_id&&line.architecture===version.lineage.architecture,"LINEAGE");
 const core:Series=data.cockpit?.full?.CORE_USD,ref=data.cockpit?.references?.full;
 const sources:Series[]=[core,ref?.SPY_AGG_60_40,ref?.BIL_CASH];
 requireDaily(sources.every(s=>s&&Array.isArray(s.completed_daily)&&s.completed_daily.length>=2&&s.completed_daily.every((p,i)=>/^\d{4}-\d{2}-\d{2}$/.test(p.date)&&(!i||p.date>s.completed_daily[i-1].date)&&Number.isFinite(p.wealth)&&p.wealth>0&&Number.isFinite(p.net_return)&&p.net_return>-1&&Number.isFinite(p.drawdown))),"SCHEMA");
 const dates=core.completed_daily.map(p=>p.date),by=new Map(core.completed_daily.map(p=>[p.date,p.wealth]));
 requireDaily(dates[0]===evidence.supportStart&&dates.at(-1)===evidence.supportEnd&&evidence.path.every(p=>by.has(p.date)&&close(by.get(p.date)!,p.primary)),"MONTH_END_PARITY");
 const metrics=evidence.metrics.primary;
 requireDaily(close(core.completed_daily.at(-1)!.wealth,1+metrics.cumulativeReturn)&&close(core.metrics.cagr,metrics.cagr)&&close(core.metrics.ann_vol,metrics.annVol)&&close(core.metrics.sharpe,metrics.sharpe)&&close(core.metrics.mdd,metrics.mdd)&&close(core.metrics.calmar,metrics.calmar),"CORE_METRICS");
 const referenceCore:Series=ref?.CORE_USD;
 requireDaily(referenceCore&&referenceCore.completed_daily.length===sources[1].completed_daily.length&&referenceCore.completed_daily.every(p=>by.has(p.date)&&close(by.get(p.date)!,p.wealth)),"REFERENCE_CORE_PARITY");
 const refDates=referenceCore.completed_daily.map(p=>p.date),dateSet=new Set(dates);
 requireDaily(refDates.every(d=>dateSet.has(d))&&refDates.at(-1)===dates.at(-1)&&sources.slice(1).every(s=>s.completed_daily.length===refDates.length&&s.completed_daily.every((p,i)=>p.date===refDates[i])&&close(s.completed_daily.at(-1)!.wealth,s.metrics.terminal)),"REFERENCE_SUPPORT");
 const names=["ADAA Core · USD","SPY/AGG 60/40","BIL cash"];
 const series=sources.map((s,i)=>{const lookup=new Map(s.completed_daily.map(p=>[p.date,p.wealth]));return {label:names[i],values:dates.map(d=>lookup.get(d)??null)};});
 return {schema:"ADAA_COMPLETED_DAILY_DISPLAY_V1",sharedView:line.shared_view_sha256,dates,series};
}

export function getAdaaDailyChartPath(){
 const d=getAdaaDailyDisplay();
 if(!d)return null;
 return d.dates.map((date,i)=>({date,primary:d.series[0].values[i]!,benchmark:d.series[1].values[i]??undefined}));
}

// Exact admitted daily ledger, no repricing, interpolation, or copied snapshot.
export function getPdsDailyChartPath(state: import("@/data/pdsCanonicalSummary").PdsCanonicalSummary){
 const version=getPublishedCoreVersion();
 if(!version.integrated)return null;
 const html=fs.readFileSync(path.join(process.cwd(),"public/assets/systems/pds/Portfolio_Decision_System_Public.html"),"utf8");
 const match=html.match(/<script>\s*window\.PDL_DATA\s*=\s*(\{[\s\S]*?\})\s*;\s*<\/script>/);
 requireDaily(match,"PDS_LEDGER_PARSE");
 const d=JSON.parse(match[1]),line=d.meta?.portfolio_version_lineage;
 requireDaily(line?.shared_view_sha256===version.lineage.shared_view_sha256&&line.version_id===version.lineage.version_id&&line.architecture===version.lineage.architecture,"PDS_LINEAGE");
 const usd:Series=d.cockpit?.full?.CORE_USD,krw:Series=d.cockpit?.full?.CORE_DYNAMIC_KRW;
 const a=usd?.completed_daily,b=krw?.completed_daily;
 requireDaily(a&&b&&a.length>=2&&a.length===b.length&&a.every((p,i)=>/^\d{4}-\d{2}-\d{2}$/.test(p.date)&&(!i||p.date>a[i-1].date)&&p.date===b[i].date&&Number.isFinite(p.wealth)&&p.wealth>0&&Number.isFinite(b[i].wealth)&&b[i].wealth>0)&&a.at(-1)!.date===state.completedThrough,"PDS_SUPPORT");
 for(const [label,source] of [["PDS Core",usd],["PDS Core + Dynamic FX",krw]] as const){
  const row=state.performance.find(r=>r.label===label);
  requireDaily(row&&row.supportStart===source.completed_daily[0].date&&row.supportEnd===source.completed_daily.at(-1)!.date&&close(1+row.cumulativeReturn,source.completed_daily.at(-1)!.wealth)&&close(row.cagr,source.metrics.cagr)&&close(row.annVol,source.metrics.ann_vol)&&close(row.sharpe,source.metrics.sharpe)&&close(row.mdd,source.metrics.mdd)&&close(row.calmar,source.metrics.calmar),"PDS_METRIC_PARITY");
 }
 const am=new Map(a.map(p=>[p.date.slice(0,7),p.wealth])),bm=new Map(b.map(p=>[p.date.slice(0,7),p.wealth]));
 const initial=a[0].date.slice(0,7),av=am.get(initial)!,bv=bm.get(initial)!;
 requireDaily(av>0&&bv>0&&state.cumulativePath.every(p=>close(am.get(p.holdingMonth)!/av,p.coreWealth)&&close(bm.get(p.holdingMonth)!/bv,p.coreDynamicFxWealth)),"PDS_MONTH_END_PARITY");
 return a.map((p,i)=>({date:p.date,primary:b[i].wealth,benchmark:p.wealth}));
}

export function getMvarDailyChartPath(evidence:import("@/lib/liveSystemEvidence").LiveSystemEvidence){
 const raw=fs.readFileSync(path.join(process.cwd(),"public/data/systems/f2r/public_state.json"),"utf8");
 const p=JSON.parse(raw).completed_performance;
 const a:{date:string;growth:number}[]=p?.growth_series;
 requireDaily(p?.identity==="CURRENT_CANONICAL_MODEL_PORTFOLIO"&&p.version_splice===false&&p.growth_frequency==="DAILY"&&p.drawdown_frequency==="DAILY"&&Array.isArray(a)&&a.length>=2&&a.length===p.metrics.daily_observations&&a.every((x,i)=>/^\d{4}-\d{2}-\d{2}$/.test(x.date)&&(!i||x.date>a[i-1].date)&&Number.isFinite(x.growth)&&x.growth>0)&&a[0].date===evidence.supportStart&&a.at(-1)!.date===evidence.supportEnd&&evidence.supportEnd===evidence.completedThrough,"MVAR_SUPPORT");
 const lookup=new Map(a.map(x=>[x.date,x.growth])),q=evidence.metrics.primary;
 requireDaily(evidence.path.every(x=>lookup.has(x.date)&&close(lookup.get(x.date)!,x.primary))&&close(a.at(-1)!.growth,1+q.cumulativeReturn)&&close(p.metrics.cagr,q.cagr)&&close(p.metrics.ann_vol,q.annVol)&&close(p.metrics.sharpe_rf0,q.sharpe)&&close(p.metrics.max_drawdown,q.mdd)&&close(p.metrics.calmar,q.calmar),"MVAR_PARITY");
 return a.map(x=>({date:x.date,primary:x.growth}));
}
