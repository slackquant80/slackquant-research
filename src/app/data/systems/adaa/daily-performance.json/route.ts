import fs from "node:fs";
import path from "node:path";
import { assertAdaaCoreEvidence, getLiveSystemEvidence, getPublishedCoreVersion } from "@/lib/liveSystemEvidence";

export const dynamic = "force-static";

type Daily = {date:string;wealth:number;net_return:number;drawdown:number};
type Series = {start:string;end:string;completed_daily:Daily[];metrics:Record<string,number>};
function requireDaily(ok:unknown, reason:string):asserts ok {if(!ok)throw new Error("ADAA_DAILY_DISPLAY_"+reason);}
const close=(a:number,b:number)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=1e-10*Math.max(1,Math.abs(a),Math.abs(b));

// Build-time read-only projection of the already admitted shared Core ledger.
// No pricing request, new accounting, persisted data copy or model execution.
export function GET(){
 const version=getPublishedCoreVersion();
 if(!version.integrated)return Response.json(null);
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
 return Response.json({schema:"ADAA_COMPLETED_DAILY_DISPLAY_V1",sharedView:line.shared_view_sha256,dates,series});
}
