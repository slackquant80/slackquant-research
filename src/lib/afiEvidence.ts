import fs from "node:fs";
import path from "node:path";
type AfiState = {schema:string;synthetic:boolean;through:string;completedThrough:string;dates:string[];official:{signal:string;execution:string;target:Record<string,number>;holdings:Record<string,number>};series:Record<string,Record<string,number[]>>};
export function getAfiEvidence() {
  const raw=fs.readFileSync(path.join(process.cwd(),"public/assets/systems/afi/index.html"),"utf8");
  const marker="const D=";
  const start=raw.indexOf(marker)+marker.length, end=raw.indexOf(";\nconst $=",start);
  if(raw.indexOf(marker)<0 || end<start) throw new Error("AFI data boundary");
  const d=JSON.parse(raw.slice(start,end)) as AfiState;
  if(d.schema!=="AFI_DERIVED_READER_V2" || d.synthetic!==false || d.dates.at(-1)!==d.through || !d.dates.includes(d.completedThrough)) throw new Error("AFI publication state");
  const points=d.dates.slice(0,d.dates.indexOf(d.completedThrough)+1).map((date,i)=>({date,primary:d.series["10"].AFI[i],benchmark:d.series["10"].AGG[i]}));
  if(points.length<2||points.some((x,i)=>!Number.isFinite(x.primary)||!Number.isFinite(x.benchmark)||x.primary<=0||x.benchmark<=0||(i>0&&x.date<=points[i-1].date)))throw new Error("AFI completed daily performance");
  return {through:d.through,completedThrough:d.completedThrough,signal:d.official.signal,execution:d.official.execution,points};
}
