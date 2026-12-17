import fs from "node:fs/promises";
import {pathToFileURL} from "node:url";
import path from "node:path";
export const DAILY_SYSTEM_ROUTES=["/systems/equity-alpha/","/systems/tfaa/","/systems/mvar/","/systems/adaa/","/systems/pds/","/systems/afi/","/systems/balanced-6040/"];
const requireOk=(ok,msg)=>{if(!ok)throw Error("SYSTEM_DAILY_CHART "+msg)};
const parseAssignment=(s,marker,suffix)=>JSON.parse(s.split(marker)[1].split(suffix)[0]);
export function dailySourceReader(read){
 const cache=new Map();
 const once=(key,fn)=>{if(!cache.has(key))cache.set(key,Promise.resolve().then(fn));return cache.get(key)};
 return async route=>{
  if(route==="/systems/balanced-6040/"){
   const d=JSON.parse(await once("balanced",()=>read("/data/systems/balanced-6040/model_state.json")));
   requireOk(d.schema==="BALANCED_6040_PUBLIC_V2"&&d.releaseAuthorized===true&&d.funded===false,"BALANCED PUBLIC SCOPE");
   return d.historical.dates.map((date,i)=>({date,primary:d.historical.books.EA_AFI["10"].nav[i],benchmark:d.historical.books.ACWI_AGG["10"].nav[i]}));
  }
  if(route==="/systems/afi/"){
   const raw=await once("afi",()=>read("/assets/systems/afi/index.html"));
   const d=JSON.parse(raw.match(/<script type="application\/json" id="afi-chart-data">([\s\S]*?)<\/script>/)[1]).completed;
   return d.dates.map((date,i)=>({date,primary:d.nav[0][i]/100,benchmark:d.nav[1][i]/100}));
  }
  if(route==="/systems/equity-alpha/"){
   const raw=await once("eq",()=>read("/dashboards/equity-alpha/data/dashboard_data.js"));
   const d=JSON.parse(raw.slice(raw.indexOf("=",raw.indexOf("window.EA_HISTORY_DATA"))+1).trim().replace(/;$/,""));
   return d.globalFinalDaily.map(x=>({date:x.date,primary:x.portfolio_wealth,benchmark:x.benchmark_wealth}));
  }
  if(route==="/systems/tfaa/"){
   const raw=await once("tfaa",()=>read("/assets/systems/rama/index.html"));
   const d=parseAssignment(raw,"<script>const D=",",K=['GMV','EW','STATIC60_40']");
   const cutoff=d.ready?.signalClose??d.signal;
   const marks=p=>new Map([...p.daily.map(x=>[x[0],x[1]]),...p.currentDaily.map(x=>[x[0],x[1]])].filter(x=>x[0]<=cutoff));
   const a=marks(d.policies.GMV),b=marks(d.policies.EW);
   requireOk(a.size===b.size&&[...a.keys()].every(x=>b.has(x)),"TFAA common support");
   return [...a].sort(([a],[b])=>a.localeCompare(b)).map(([date,primary])=>({date,primary,benchmark:b.get(date)}));
  }
  if(route==="/systems/mvar/"){
   const raw=await once("mvar",()=>read("/data/systems/f2r/public_state.json"));
   const d=JSON.parse(raw).completed_performance;
   requireOk(d.growth_frequency==="DAILY"&&d.growth_series.length===d.metrics.daily_observations,"MVAR authority");
   return d.growth_series.map(x=>({date:x.date,primary:x.growth}));
  }
  const raw=await once("pds",()=>read("/assets/systems/pds/Portfolio_Decision_System_Public.html"));
  const d=JSON.parse(raw.match(/<script>\s*window\.PDL_DATA\s*=\s*(\{[\s\S]*?\})\s*;\s*<\/script>/)[1]);
  const core=d.cockpit.full.CORE_USD.completed_daily;
  const other=route==="/systems/pds/"?d.cockpit.full.CORE_DYNAMIC_KRW.completed_daily:d.cockpit.references.full.SPY_AGG_60_40.completed_daily;
  const values=new Map(other.map(x=>[x.date,x.wealth]));
  requireOk(route!=="/systems/pds/"||core.length===other.length&&core.every(x=>values.has(x.date)),"PDS common support");
  return core.map(x=>route==="/systems/pds/"?{date:x.date,primary:values.get(x.date),benchmark:x.wealth}:{date:x.date,primary:x.wealth,benchmark:values.get(x.date)});
 };
}
export function checkDailyChart(route,expected,actual){
 requireOk(expected.length>252&&expected.every((p,i)=>/^\d{4}-\d{2}-\d{2}$/.test(p.date)&&(!i||p.date>expected[i-1].date)&&Number.isFinite(p.primary)&&p.primary>0),"source support "+route);
 requireOk(actual?.frequency==="daily"&&Number(actual.observations)===expected.length&&actual.first===expected[0].date&&actual.last===expected.at(-1).date,"frequency/count/dates "+route);
 const lo=Number(actual.lo),hi=Number(actual.hi);
 requireOk(Number.isFinite(lo)&&Number.isFinite(hi)&&hi>lo,"axis "+route);
 const first=Date.parse(expected[0].date),last=Date.parse(expected.at(-1).date);
 for(const key of ["primary","benchmark"]){
  const valid=expected.map((p,i)=>({p,i})).filter(({p})=>Number.isFinite(p[key]));
  const d=actual[key]??"";
  const vertices=[...d.matchAll(/([ML])(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g)];
  requireOk(vertices.length===valid.length,"vertex count "+route+" "+key+" expected "+valid.length+" got "+vertices.length);
  for(let k=0;k<valid.length;k++){
   const {p,i}=valid[k],x=58+(Date.parse(p.date)-first)/(last-first)*778,y=26+(1-(p[key]-lo)/(hi-lo))*260;
   const [_,command,px,py]=vertices[k],expectedCommand=k===0||i!==valid[k-1].i+1?"M":"L";
   requireOk(command===expectedCommand&&p[key]>=lo-1e-9&&p[key]<=hi+1e-9&&Math.abs(Number(px)-x)<=.011&&Math.abs(Number(py)-y)<=.011,"vertex/date/value parity "+route+" "+key+" "+p.date);
  }
 }
 return {observations:expected.length,first:expected[0].date,last:expected.at(-1).date,primary:expected.length,benchmark:expected.filter(x=>Number.isFinite(x.benchmark)).length};
}
function readBuiltChart(html){
 const svg=html.match(/<svg\b[^>]*\bclass="live-performance-svg"[^>]*>[\s\S]*?<\/svg>/)?.[0];
 requireOk(svg,"missing static chart");
 const head=svg.slice(0,svg.indexOf(">")+1),attr=(s,k)=>s?.match(new RegExp("\\b"+k+'="([^"]*)"'))?.[1];
 const d=k=>attr(svg.match(new RegExp('<path\\b[^>]*class="live-chart-line '+k+'"[^>]*>'))?.[0],"d");
 return {frequency:attr(head,"data-sq-frequency"),observations:attr(head,"data-observations"),first:attr(head,"data-first-date"),last:attr(head,"data-last-date"),lo:attr(head,"data-y-min"),hi:attr(head,"data-y-max"),primary:d("primary"),benchmark:d("benchmark")};
}
async function main(){
 const root=path.resolve("out"),read=p=>fs.readFile(path.join(root,p),"utf8"),source=dailySourceReader(read);
 for(const route of DAILY_SYSTEM_ROUTES){
  const expected=await source(route);
  console.log("SYSTEM_DAILY_CHART_BUILT_PASS",route,JSON.stringify(checkDailyChart(route,expected,readBuiltChart(await read(route+"index.html")))));
 }
 const route=DAILY_SYSTEM_ROUTES[0],expected=await source(route),actual=readBuiltChart(await read(route+"index.html"));
 let rejected=false;try{checkDailyChart(route,expected,{...actual,primary:actual.primary.replace(/ L[^ ]+/,"")})}catch{rejected=true}
 requireOk(rejected,"negative fixture: dropped daily mark was accepted");
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href)await main();
