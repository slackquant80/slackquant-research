export const bookKeys = ["EA_AFI", "ACWI_AGG", "EA_AGG", "ACWI_AFI"] as const;
export const costKeys = ["10", "25", "50"] as const;
export type Book = typeof bookKeys[number];
export type Cost = typeof costKeys[number];
export const labels: Record<Book, string> = { EA_AFI: "EA / AFI 60:40", ACWI_AGG: "ACWI / AGG 60:40", EA_AGG: "EA / AGG 60:40", ACWI_AFI: "ACWI / AFI 60:40" };
type Metrics = { cagr: number; vol: number; mdd: number; sharpe: number; turn: number };
type Series = { nav: number[]; metrics: Metrics; annual: Record<string, number> };
export type BalancedEvidence = {
  schema: "BALANCED_6040_REVIEW_V2" | "BALANCED_6040_PUBLIC_V2";
  releaseAuthorized: boolean; funded: false;
  historical: { dates: string[]; books: Record<Book, Record<Cost, Series>> };
  portfolio: { signal: string; execution: string; through: string; positions: { ticker: string; target: number; drift: number }[] };
  shadow: { provenance: {date: string; kind: "ANCHOR" | "DIRECT_APPEND" | "RECOVERED_MARK" | "REVALUED_EVENT"; source_observed_through: string}[]; dates: string[]; books: Record<Cost, { portfolio: number[]; benchmark: number[] }>; direct: number; recovered: number; trailingDirect: number };
};
function need(ok: unknown, reason: string): asserts ok { if (!ok) throw new Error("Balanced evidence: " + reason); }
function keys(x: object, allowed: readonly string[]) { need(x && typeof x === "object" && Object.keys(x).sort().join("|") === [...allowed].sort().join("|"), "field scope"); }
function date(x: string) { return typeof x === "string" && /^\d{4}-\d{2}-\d{2}$/.test(x) && Number.isFinite(Date.parse(x)) && new Date(x).toISOString().slice(0,10) === x; }
function dates(x: string[]) { need(Array.isArray(x) && x.length > 0 && x.every((d,i) => date(d) && (!i || d > x[i-1])), "date support"); }
function finite(x: number) { return typeof x === "number" && Number.isFinite(x); }
function nav(x: number[], n: number) { need(Array.isArray(x) && x.length === n && x[0] === 1 && x.every(v => finite(v) && v > 0), "wealth support"); }
function near(a: number,b: number) { need(finite(a) && finite(b) && Math.abs(a-b)<1e-9,"metric parity"); }
export function monthly(d: string[], v: number[]) {
  const out: Record<string,number> = {}; let prior=v[0];
  d.forEach((day,i)=>{ if(i===d.length-1 || day.slice(0,7)!==d[i+1].slice(0,7)){ out[day.slice(0,7)]=v[i]/prior-1; prior=v[i]; } });
  return out;
}
export function parseBalancedEvidence(raw: unknown, mode: "review" | "public"): BalancedEvidence {
  const x=raw as BalancedEvidence; keys(x,["schema","releaseAuthorized","funded","historical","portfolio","shadow"]);
  need(x.funded===false && (mode==="review" ? x.schema==="BALANCED_6040_REVIEW_V2" && x.releaseAuthorized===false : x.schema==="BALANCED_6040_PUBLIC_V2" && x.releaseAuthorized===true),"admission scope");
  keys(x.historical,["dates","books"]); const d=x.historical.dates; dates(d);
  need(d.length===1968 && d[0]==="2019-02-01" && d.at(-1)==="2026-11-30","frozen support");
  keys(x.historical.books,bookKeys); const years=(Date.parse(d.at(-1)!)-Date.parse(d[0]))/86400000/365.2425;
  for(const k of bookKeys){ keys(x.historical.books[k],costKeys); for(const c of costKeys){
    const s=x.historical.books[k][c]; keys(s,["nav","metrics","annual"]); nav(s.nav,d.length); keys(s.metrics,["cagr","vol","mdd","sharpe","turn"]);
    const r=s.nav.slice(1).map((v,i)=>v/s.nav[i]-1); const mean=r.reduce((a,b)=>a+b,0)/r.length;
    let peak=1,mdd=0; for(const v of s.nav){ peak=Math.max(peak,v);mdd=Math.min(mdd,v/peak-1); }
    near(s.metrics.cagr,s.nav.at(-1)!**(1/years)-1);near(s.metrics.vol,Math.sqrt(r.reduce((a,b)=>a+(b-mean)**2,0)/(r.length-1))*Math.sqrt(252));near(s.metrics.mdd,mdd);
    need(finite(s.metrics.sharpe)&&finite(s.metrics.turn)&&s.metrics.turn>=0,"retained metric scope");
    const a:Record<string,number>={};let prior=1;d.forEach((day,i)=>{if(i===d.length-1||day.slice(0,4)!==d[i+1].slice(0,4)){a[day.slice(0,4)]=s.nav[i]/prior-1;prior=s.nav[i];}});
    keys(s.annual,Object.keys(a));for(const y in a) near(s.annual[y],a[y]);
  }}
  const p=x.portfolio;keys(p,["signal","execution","through","positions"]);need([p.signal,p.execution,p.through].every(date)&&p.signal<p.execution&&p.execution<=p.through,"portfolio clock");
  need(Array.isArray(p.positions)&&p.positions.length>0&&new Set(p.positions.map(q=>q.ticker)).size===p.positions.length,"position support");
  for(const q of p.positions){keys(q,["ticker","target","drift"]);need(/^[A-Z0-9.-]{1,12}$/.test(q.ticker)&&finite(q.target)&&q.target>=0&&finite(q.drift)&&q.drift>=0,"position weight");}
  near(p.positions.reduce((a,b)=>a+b.target,0),1);near(p.positions.reduce((a,b)=>a+b.drift,0),1);
  const z=x.shadow;keys(z,["dates","books","direct","recovered","trailingDirect","provenance"]);dates(z.dates);need(z.dates[0]==="2026-12-14"&&z.dates.at(-1)===p.through,"shadow clock");
  need([z.direct,z.recovered,z.trailingDirect].every(v=>Number.isInteger(v)&&v>=0)&&z.direct+z.recovered===z.dates.length-1&&z.trailingDirect<=z.direct,"shadow counts");
  need(Array.isArray(z.provenance)&&z.provenance.length===z.dates.length,"provenance support");
  let direct=0,recovered=0,trailing=0,endpoint:string|null=null;
  z.provenance.forEach((p,i)=>{
    keys(p,["date","kind","source_observed_through"]);need(p.date===z.dates[i]&&date(p.source_observed_through),"provenance clock");
    if(!i){need(p.kind==="ANCHOR"&&p.source_observed_through===p.date,"anchor provenance");return;}
    if(p.kind==="DIRECT_APPEND"){need(endpoint===null&&p.source_observed_through===p.date,"direct provenance");direct++;trailing++;}
    // A corrected recorded event can cross a month boundary; it is not a missing monthly trade or a new live execution witness.
    else if(p.kind==="REVALUED_EVENT"){need(endpoint===null&&p.date<=p.source_observed_through&&z.dates.includes(p.source_observed_through),"revaluation provenance");recovered++;trailing=0;}
    else{
      const observed=p.source_observed_through;
      need(p.kind==="RECOVERED_MARK"&&p.date<=observed&&z.dates.includes(observed)&&p.date.slice(0,7)===observed.slice(0,7)&&p.date.slice(0,7)===z.dates[i-1].slice(0,7),"recovery provenance");
      if(endpoint===null){need(p.date<observed,"recovery singleton");endpoint=observed;}
      need(endpoint===observed,"recovery endpoint");if(p.date===endpoint)endpoint=null;
      recovered++;trailing=0;
    }
  });
  need(endpoint===null&&direct===z.direct&&recovered===z.recovered&&trailing===z.trailingDirect,"provenance counts");
  keys(z.books,costKeys);for(const c of costKeys){keys(z.books[c],["portfolio","benchmark"]);nav(z.books[c].portfolio,z.dates.length);nav(z.books[c].benchmark,z.dates.length);}
  return x;
}
export function comparison(e:BalancedEvidence,c:Cost){
  const a=e.historical.books.EA_AFI[c],b=e.historical.books.ACWI_AGG[c];const am=monthly(e.historical.dates,a.nav),bm=monthly(e.historical.dates,b.nav);
  return {points:e.historical.dates.map((date,i)=>({date,primary:a.nav[i],benchmark:b.nav[i]})),recentMonthly:Object.keys(am).slice(-12).map(month=>({month,primary:am[month],benchmark:bm[month]})),metrics:a.metrics,benchmark:b.metrics};
}
