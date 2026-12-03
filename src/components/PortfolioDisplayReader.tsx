"use client";

import { useEffect, useRef } from "react";

type ChartSeries = { d:string[]; y:number[] };
type ChartWindow = Window & {
  chart?: (id:string, series:ChartSeries[], fmt:(v:number)=>string)=>void;
  drawCharts?:()=>void;
  ADAA_SNAPSHOT?:{
    performance?:{path?:{date:string;primary:number}[];supportEnd?:string};
    decision_clock?:{market_data_through?:string};
    decision_monitor?:{current_mtd_usd?:number|null;current_mtd_through?:string|null};
    portfolio_state?:{Asset:string;Official_Target:number;Current_Drift:number;Preview_Target?:number|null;Target_Ready?:number|null}[];
  };
};
type Kind="adaa"|"tfaa";

// This reader belongs to the platform, not the source-owned portfolio artifacts.
// A data refresh does not regenerate or overwrite this presentation code.
function calendarIndices(dates:string[],maxTicks:number):{i:number;label:string}[] {
  if(dates.length<2||dates.some((d,i)=>!/^\d{4}-\d{2}(?:-\d{2})?$/.test(d)||(i>0&&d<=dates[i-1])))return [];
  const first=Date.parse(dates[0]),last=Date.parse(dates[dates.length-1]);
  if(!Number.isFinite(first)||!Number.isFinite(last)||last<=first)return [];
  const a=new Date(first),b=new Date(last),years=b.getUTCFullYear()-a.getUTCFullYear(),days=(last-first)/86400000;
  const anchors:{t:number;label:string}[]=[];
  if(days<65){
    const step=Math.max(1,Math.ceil(days/Math.max(1,maxTicks-1)));
    for(let i=0;i<=days;i+=step){const t=first+i*86400000;anchors.push({t,label:new Date(t).toISOString().slice(5,10)});}
  }else if(years>=2){
    const stride=Math.max(1,Math.ceil((years+1)/maxTicks));
    for(let y=Math.ceil(a.getUTCFullYear()/stride)*stride;y<=b.getUTCFullYear();y+=stride){
      const t=Date.UTC(y,0,1);if(t>=first&&t<=last)anchors.push({t,label:String(y)});
    }
  }else{
    const count=(b.getUTCFullYear()-a.getUTCFullYear())*12+b.getUTCMonth()-a.getUTCMonth(),step=Math.max(1,Math.ceil((count+1)/maxTicks));
    for(let i=0;i<=count;i+=step){const t=Date.UTC(a.getUTCFullYear(),a.getUTCMonth()+i,1);if(t>=first&&t<=last)anchors.push({t,label:new Date(t).toISOString().slice(0,7)});}
  }
  const result:{i:number;label:string}[]=[];
  for(const a of anchors){
    const i=dates.findIndex(d=>Date.parse(d)>=a.t);
    if(i>=0&&(!result.length||i-result[result.length-1].i>=Math.max(1,Math.floor((dates.length-1)/(maxTicks+1)))))result.push({i,label:days<65?dates[i].slice(5,10):a.label});
  }
  if(!result.length)return [{i:0,label:dates[0].slice(0,7)},{i:dates.length-1,label:dates[dates.length-1].slice(0,7)}];
  return result;
}

function addText(svg:SVGSVGElement,x:number,y:number,label:string,color:string,anchor="middle",before?:Element) {
  const n=svg.ownerDocument.createElementNS("http://www.w3.org/2000/svg","text");
  for(const [k,v] of Object.entries({x:String(x),y:String(y),fill:color,"font-size":"11","text-anchor":anchor}))n.setAttribute(k,v);
  n.textContent=label;svg.insertBefore(n,before??null);
}
function addAdaaAllocation(doc:Document,w:ChartWindow){
  const host=doc.getElementById("portfolio-state"),rows=w.ADAA_SNAPSHOT?.portfolio_state;
  if(!host||!rows?.length||host.querySelector("[data-sq-exposure]"))return;
  const classes=[["Equity",["QQQ","SPY","IWM","EEM","EFA","EWY","VGK"],"#315e88"],["Fixed Income",["AGG","TIP","IEF","TLT","LQD","HYG","SHY"],"#668f9c"],["Real Assets",["DBC","VNQ","GLD"],"#c89b61"],["Cash",["BIL"],"#a9b8c9"]] as const;
  const set=new Set(classes.flatMap(c=>[...c[1]] as string[]));
  if(rows.length!==set.size||new Set(rows.map(r=>r.Asset)).size!==set.size||!rows.every(r=>set.has(r.Asset)&&Number.isFinite(r.Official_Target)&&Number.isFinite(r.Current_Drift)&&r.Official_Target>=0&&r.Current_Drift>=0))return;
  if(["Official_Target","Current_Drift"].some(k=>Math.abs(rows.reduce((s,r)=>s+r[k as "Official_Target"|"Current_Drift"],0)-1)>1e-7))return;
  const box=doc.createElement("div");box.dataset.sqExposure="true";box.className="sq-adaa-exposure";
  const same=rows.every(r=>Math.abs(r.Official_Target-r.Current_Drift)<1e-10);
  const variants:[string,"Official_Target"|"Current_Drift"][]=same?[["Effective target and current exposure","Official_Target"]]:[["Effective target","Official_Target"],["Current exposure","Current_Drift"]];
  for(const [label,key] of variants){
    const title=doc.createElement("strong");title.textContent=label;box.append(title);
    const bar=doc.createElement("div");bar.className="sq-adaa-exposure-bar";bar.setAttribute("role","img");
    const values=classes.map(([name,assets,color])=>({name,color,value:rows.filter(r=>(assets as readonly string[]).includes(r.Asset)).reduce((s,r)=>s+r[key],0)}));
    bar.setAttribute("aria-label",values.map(v=>v.name+" "+(100*v.value).toFixed(1)+"%").join(", "));
    const legend=doc.createElement("div");legend.className="sq-adaa-exposure-legend";
    for(const v of values){if(v.value>1e-10){const block=doc.createElement("i");block.style.flexGrow=String(v.value);block.style.background=v.color;block.title=v.name+" "+(100*v.value).toFixed(1)+"%";bar.append(block);}
      const item=doc.createElement("span"),dot=doc.createElement("i");dot.style.background=v.color;item.append(dot,doc.createTextNode(v.name+" "+(100*v.value).toFixed(1)+"%"));legend.append(item);}
    box.append(bar,legend);
  }
  host.prepend(box);
  const style=doc.createElement("style");style.textContent=".sq-adaa-exposure{padding:4px 0 12px}.sq-adaa-exposure>strong{display:block;color:#52657a;font-size:11px;margin:5px 0}.sq-adaa-exposure-bar{display:flex;height:14px;overflow:hidden;border-radius:4px;background:#e5eaf0;gap:1px}.sq-adaa-exposure-bar i{flex-basis:0;min-width:0}.sq-adaa-exposure-legend{display:flex;flex-wrap:wrap;gap:5px 12px;margin:6px 0 10px;font-size:11px;color:#52657a}.sq-adaa-exposure-legend span{display:inline-flex;align-items:center;gap:4px}.sq-adaa-exposure-legend i{width:8px;height:8px;border-radius:2px;display:inline-block}";
  doc.head.append(style);
}

// Keep the completed performance comparison prominent without changing the
// source-owned chart, benchmark series, tables or model calculations.
function arrangeAdaaOverview(doc:Document) {
  const overview=doc.getElementById("tab-overview"),grid=overview?.querySelector<HTMLElement>(".overview-grid");
  const performance=grid?.querySelector<HTMLElement>(".performance-card"),framework=grid?.querySelector<HTMLElement>(".framework-card");
  const architecture=overview?.querySelector<HTMLElement>('article[aria-label="ADAA investment process"]');
  const tabs=doc.getElementById("performance-subtabs"),table=doc.getElementById("performance-table")?.closest<HTMLElement>("article");
  if(!overview||!grid||!performance||!framework||!architecture||!tabs||!table||overview.dataset.sqOverviewLayout)return;
  overview.dataset.sqOverviewLayout="true";
  performance.classList.add("sq-adaa-performance-wide");
  // Move the existing nodes, preserving their IDs, tab controls and event listeners.
  tabs.before(performance);
  overview.append(architecture,grid);
  grid.classList.add("sq-adaa-framework-wide");
  architecture.classList.add("sq-adaa-architecture");
  const related=doc.createElement("div");related.className="sq-adaa-related";
  for(const [href,label] of [["/research/adaa/","ADAA foundation research"],["/systems/tfaa/dashboard/","TFAA performance"],["/systems/mvar/dashboard/","MVAR performance"],["/systems/pds/dashboard/","PDS portfolio monitoring"]]){
    const link=doc.createElement("a");link.href=href;link.textContent=label;link.target="_blank";link.rel="noopener";related.append(link);
  }
  architecture.append(related);

  const style=doc.createElement("style");
  style.textContent=`
    #tab-overview[data-sq-overview-layout] .sq-adaa-performance-wide{margin-top:12px;padding:18px 20px}
    #tab-overview[data-sq-overview-layout] .sq-adaa-performance-wide .chart{height:clamp(320px,36vw,480px)}
    #tab-overview[data-sq-overview-layout] .sq-adaa-performance-wide .chart-line.line-unhedged{stroke-width:2.6}
    #tab-overview[data-sq-overview-layout] .sq-adaa-performance-wide .chart-line:not(.line-unhedged){stroke-width:1.8}
    #tab-overview[data-sq-overview-layout] .sq-adaa-performance-wide .legend{font-size:12px;gap:8px 18px}
    #tab-overview[data-sq-overview-layout] .result-card{margin-bottom:12px}
    #tab-overview[data-sq-overview-layout] .sq-adaa-framework-wide{display:block;margin-top:12px}
    #tab-overview[data-sq-overview-layout] .sq-adaa-framework-wide ul{max-width:100ch}
    .sq-adaa-architecture{margin-top:12px}
    .sq-adaa-architecture>div[aria-hidden="true"]{color:#6483a6;font-weight:700;line-height:1.2}
    .sq-adaa-architecture>div:not([aria-hidden]) strong{color:#173d61}
    .sq-adaa-architecture>div:not([aria-hidden]) p{margin:5px 0 0}
    .sq-adaa-architecture>div:not([aria-hidden]) a{color:#2457a6}
    .sq-adaa-related{display:flex;flex-wrap:wrap;gap:7px 18px;padding:10px 0 0;margin:10px 0 0;border-top:1px solid #dfe5ec;font-size:12px;font-weight:650}
    .sq-adaa-related a{text-decoration:none}
    .sq-adaa-related a:hover,.sq-adaa-related a:focus-visible{text-decoration:underline}

    #tab-overview[data-sq-overview-layout] #performance-table td{font-variant-numeric:tabular-nums}
    #allocation-history th:first-child,#allocation-history td:first-child,#portfolio-state th:first-child,#portfolio-state td:first-child{position:sticky;left:0;background:#fff;z-index:1}
    #allocation-history th:first-child,#portfolio-state th:first-child{background:#eef3f8;z-index:2}
    #allocation-history tr.adaa-preview-row td:first-child{background:#fff9ed}
    @media(max-width:767px){
      #tab-overview[data-sq-overview-layout] .sq-adaa-performance-wide{padding:12px}
      #tab-overview[data-sq-overview-layout] .sq-adaa-performance-wide .chart{height:320px}
      #tab-overview[data-sq-overview-layout] .sq-adaa-performance-wide .legend{font-size:11px;gap:5px 10px}
      #tab-overview[data-sq-overview-layout] .sq-adaa-performance-wide .chart-label{font-size:11px}
    }
  `;
  doc.head.append(style);
}

function polishAdaa(doc:Document,w:ChartWindow) {
  const snapshot=w.ADAA_SNAPSHOT,path=snapshot?.performance?.path;
  if(!path?.length||!snapshot?.decision_monitor)return false;
  const primary=doc.getElementById("kpi-primary"),clock=doc.getElementById("decision-clock");
  if(!primary||!clock)return false;
  addAdaaAllocation(doc,w);
  arrangeAdaaOverview(doc);
  const mtd=Array.from(primary.querySelectorAll<HTMLElement>(".kpi")).find(n=>n.querySelector(".kpi-label")?.textContent==="Current MTD · USD");
  const ytd=Array.from(clock.querySelectorAll<HTMLElement>(".contract-row")).find(n=>n.querySelector("span")?.textContent==="Current YTD · USD");
  if(mtd&&ytd&&!primary.querySelector("[data-current-ytd]")){
    const copy=mtd.cloneNode(true) as HTMLElement;
    const label=copy.querySelector(".kpi-label"),value=copy.querySelector(".kpi-value"),sub=copy.querySelector(".kpi-sub");
    const through=snapshot.decision_monitor.current_mtd_through,cut=snapshot.performance?.supportEnd??"",market=snapshot.decision_clock?.market_data_through??cut,mark=snapshot.decision_monitor.current_mtd_usd;
    const nextMonth=/^\d{4}-\d{2}-\d{2}$/.test(cut)?new Date(Date.UTC(Number(cut.slice(0,4)),Number(cut.slice(5,7)),1)).toISOString().slice(0,7):"";
    const hasMtd=typeof mark==="number"&&Number.isFinite(mark)&&mark>-1&&typeof through==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(through)&&through>cut&&through<=market&&through.slice(0,7)===nextMonth;
    const validYear=(hasMtd?through!:cut).slice(0,4)===market.slice(0,4);
    if(label&&value&&sub){
      label.textContent="Current YTD · USD";value.textContent=validYear&&(hasMtd||mark==null)?ytd.querySelector("strong")?.textContent??"—":"—";
      sub.textContent=value.textContent==="—"?"Current-year valuation unavailable":(hasMtd?through:cut)+(hasMtd?" · includes MTD":" · completed valuation");
      if(!hasMtd&&mark!=null){const v=mtd.querySelector(".kpi-value"),n=mtd.querySelector(".kpi-sub");if(v)v.textContent="—";if(n)n.textContent="Current-month mark unavailable";}
      const periodNote=clock.querySelector("p.note");if(periodNote)periodNote.textContent="Current MTD: prior month-end close to latest valid mark. Current YTD: prior year-end close to latest valid current-year valuation, including current MTD when available. Completed performance excludes current MTD."
      copy.dataset.currentYtd="true";mtd.after(copy);ytd.remove();
      const style=doc.createElement("style");style.textContent="@media(min-width:1101px){#kpi-primary{grid-template-columns:repeat(6,minmax(0,1fr))}#kpi-primary .kpi{padding:13px 12px}#kpi-primary .kpi-value{font-size:22px}.overview-grid{grid-template-columns:minmax(0,.85fr) minmax(0,1.15fr)}}";doc.head.append(style);
    }
  }
  return true;
}
function polishAdaaAxes(doc:Document,w:ChartWindow) {
  const svg=doc.querySelector<SVGSVGElement>('#performance-chart svg[aria-label="ADAA Core and aligned USD market references"]'),dates=w.ADAA_SNAPSHOT?.performance?.path?.map(x=>x.date);
  if(!svg||svg.dataset.sqCalendarAxis||!dates||dates.length<2)return;
  const [x0,y0,W,H]=(svg.getAttribute("viewBox")??"").split(/\s+/).map(Number);
  if(x0!==0||y0!==0||!Number.isFinite(W)||!Number.isFinite(H))return;
  const texts=Array.from(svg.querySelectorAll("text")).filter(n=>Math.abs(Number(n.getAttribute("y"))-(H-5))<.01);
  if(!texts.length||!texts.every(n=>/^\d{4}-\d{2}$/.test(n.textContent??"")))return;
  const ticks=calendarIndices(dates,W<520?3:6);
  if(!ticks.length)return;
  texts.forEach(n=>n.remove());
  ticks.forEach(t=>addText(svg,48+(W-60)*t.i/(dates.length-1),H-5,t.label,"#667085",t.i===0?"start":t.i===dates.length-1?"end":"middle"));
  svg.dataset.sqCalendarAxis="true";
  const card=svg.closest("article"),title=card?.querySelector(".eyebrow");if(title)title.textContent="USD CORE · COMPLETED MONTH-END WEALTH";
}

function niceDomain(lo:number,hi:number) {
  if(lo===hi){const gap=Math.max(Math.abs(lo)*.02,.0001);lo-=gap;hi+=gap;}
  const rough=(hi-lo)/5,mag=10**Math.floor(Math.log10(rough));
  const step=([1,2,2.5,5,10].find(n=>n*mag>=rough)??10)*mag;
  const lower=Math.floor(lo/step+1e-10),upper=Math.max(lower+1,Math.ceil(hi/step-1e-10));
  return {step,lower,upper,mag};
}
function polishTfaaChart(doc:Document,id:string,series:ChartSeries[]) {
  const host=doc.getElementById(id),svg=host?.querySelector("svg");
  if(!svg||!series.length||series[0].d.length<2)return;
  const dates=series[0].d,n=dates.length;
  if(!series.every(s=>s.y.length===n&&s.d.length===n&&s.d.every((d,i)=>d===dates[i])&&s.y.every(Number.isFinite)))return;
  const [x0,y0,W,H]=(svg.getAttribute("viewBox")??"").split(/\s+/).map(Number);
  if(x0!==0||y0!==0||!Number.isFinite(W)||!Number.isFinite(H))return;
  const paths=Array.from(svg.querySelectorAll("path")),texts=Array.from(svg.querySelectorAll("text"));
  const L=50,R=W-14,T=14,B=H-28;
  const grids=Array.from(svg.querySelectorAll("line")).filter(line=>Number(line.getAttribute("x1"))===L&&Number(line.getAttribute("x2"))===R&&line.getAttribute("y1")===line.getAttribute("y2"));
  if(paths.length!==series.length||grids.length!==5||texts.length<5)return;
  let lo=Math.min(...series.flatMap(s=>s.y)),hi=Math.max(...series.flatMap(s=>s.y));
  if(id==="drawdown"||id==="current-chart"){lo=Math.min(lo,0);hi=Math.max(hi,0);}
  const {step,lower,upper,mag}=niceDomain(lo,hi);
  if(!Number.isFinite(step)||upper-lower>12)return;
  const x=(i:number)=>L+(R-L)*i/(n-1),y=(v:number)=>T+(B-T)*(upper*step-v)/((upper-lower)*step);
  const percentage=id==="drawdown"||id==="current-chart"||id==="rolling",digits=Math.min(6,Math.max(0,Math.ceil(-Math.log10(step*(percentage?100:1)))+(Math.abs(step/mag-2.5)<1e-9?1:0)));
  const fmt=(v:number)=>(v*(percentage?100:1)).toFixed(digits)+(percentage?"%":"×");
  // Preserve the native horizontal observation index and its keyboard / pointer
  // inspection handlers. Only the vertical display scale is changed.
  for(let j=0;j<paths.length;j++)paths[j].setAttribute("d",series[j].y.map((v,i)=>(i?"L":"M")+x(i).toFixed(2)+" "+y(v).toFixed(2)).join(" "));
  grids.forEach(g=>g.remove());texts.forEach(t=>t.remove());
  for(let k=lower;k<=upper;k++){
    const v=k*step,yy=y(v),line=doc.createElementNS("http://www.w3.org/2000/svg","line");
    for(const [key,value] of Object.entries({x1:L,x2:R,y1:yy,y2:yy,stroke:"#2a3c4e"}))line.setAttribute(key,String(value));
    svg.insertBefore(line,paths[0]);addText(svg,L-6,yy+4,fmt(v),"#9fb1c3","end",paths[0]);
  }
  for(const t of calendarIndices(dates,W<450?3:Math.min(7,Math.floor((R-L)/65)))){
    addText(svg,x(t.i),H-6,t.label,"#9fb1c3",t.i===0?"start":t.i===n-1?"end":"middle");
  }
  svg.dataset.sqCalendarAxis="true";
}
// The source matrix can switch between calendar and execution-to-execution
// periods. Only a contiguous, incomplete calendar year is Completed YTD.
function polishTfaaCalendarTables(doc:Document,completedThrough:string) {
  const mode=doc.getElementById("period-mode") as HTMLSelectElement|null;
  if(mode?.value!=="calendar"||!/^\d{4}-\d{2}-\d{2}$/.test(completedThrough))return;
  const year=completedThrough.slice(0,4),month=Number(completedThrough.slice(5,7));
  if(month<1||month>=12)return;
  const row=Array.from(doc.querySelectorAll<HTMLTableRowElement>("#matrix tbody tr")).find(r=>r.cells[0]?.textContent?.trim()===year);
  if(!row||row.cells.length!==14)return;
  const months=Array.from(row.cells).slice(1,13);
  if(!months.every((cell,i)=>i<month
    ? /^[+-]?\d+(?:\.\d+)?%$/.test(cell.textContent?.trim()??"")&&!cell.querySelector(".partial-mark")
    : cell.textContent?.trim()==="—"))return;
  const annual=Array.from(doc.querySelectorAll<HTMLTableRowElement>("#annual tbody tr")).find(r=>r.cells[0]?.textContent?.trim()===year);
  if(!annual||annual.cells[annual.cells.length-1]?.textContent?.trim()!=="Partial")return;
  annual.cells[annual.cells.length-1].textContent="Completed YTD";
  const note=doc.getElementById("annual-note");
  if(note)note.textContent="Completed calendar-year returns; Completed YTD through "+completedThrough+" excludes current MTD. Partial first years retain their actual coverage.";
}

function polishTfaa(doc:Document,w:ChartWindow,through:string,completedThrough:string,ready:boolean) {
  const kpis=doc.getElementById("kpis");
  if(!kpis||!w.chart||!w.drawCharts)return false;
  const normalize=(label:string)=>label==="Calendar YTD"?"Current YTD":label==="MTD"?"Current MTD":label;
  for(const kpi of Array.from(kpis.querySelectorAll(".kpi"))){
    const smalls=kpi.querySelectorAll("small");if(!smalls.length)continue;
    const label=smalls[0].textContent??"",updated=normalize(label);
    smalls[0].textContent=updated;
    if(smalls.length>=2&&updated==="Current YTD")smalls[smalls.length-1].textContent="Through "+(ready?completedThrough:through)+(ready?" · completed valuation":" · includes MTD");
    if(smalls.length>=2&&updated==="Current MTD")smalls[smalls.length-1].textContent="Prior month-end → "+through;
  }
  for(const row of Array.from(doc.querySelectorAll("#comparison tbody tr"))){
    const cell=row.querySelector("td:first-child");if(cell)cell.textContent=normalize(cell.textContent??"");
  }
  if(doc.documentElement.dataset.sqTfaaReader==="true")return true;
  const style=doc.createElement("style");
  style.textContent=`
    #overview-wealth svg,#wealth svg,#drawdown svg{max-width:100%}
    #comparison td,#annual td,#recent td{font-variant-numeric:tabular-nums}
    #comparison th:first-child,#comparison td:first-child,#annual th:first-child,#annual td:first-child{position:sticky;left:0;background:#142333;z-index:1}
    #comparison th:first-child,#annual th:first-child{background:#1d3042;z-index:2}
    @media(min-width:571px) and (max-width:1100px){
      #overview>.grid.two,#performance>.grid.two{grid-template-columns:minmax(0,1fr)}
    }
  `;
  doc.head.append(style);
  polishTfaaCalendarTables(doc,completedThrough);
  for(const id of ["matrix-policy","period-mode"]){
    doc.getElementById(id)?.addEventListener("change",()=>polishTfaaCalendarTables(doc,completedThrough));
  }
  const original=w.chart;
  w.chart=function(id,series,fmt){original.call(w,id,series,fmt);polishTfaaChart(doc,id,series);};
  doc.documentElement.dataset.sqTfaaReader="true";
  w.drawCharts();
  return true;
}
export function PortfolioDisplayReader({src,title,kind,through="",completedThrough="",ready=false}:{src:string;title:string;kind:Kind;through?:string;completedThrough?:string;ready?:boolean}) {
  const frame=useRef<HTMLIFrameElement>(null),applied=useRef<Document|null>(null),observer=useRef<MutationObserver|null>(null);
  function apply(){
    const doc=frame.current?.contentDocument,w=frame.current?.contentWindow as ChartWindow|null;
    if(!doc||!w||applied.current===doc||!doc.head)return;
    if(kind==="adaa"){
      if(!polishAdaa(doc,w))return;
      const host=doc.getElementById("performance-chart");
      if(host){observer.current?.disconnect();observer.current=new MutationObserver(()=>polishAdaaAxes(doc,w));observer.current.observe(host,{childList:true,subtree:true});polishAdaaAxes(doc,w);}
    }else if(!polishTfaa(doc,w,through,completedThrough,ready))return;
    applied.current=doc;
  }
  useEffect(()=>{apply();return()=>{observer.current?.disconnect();applied.current=null;};},[src]);
  return <iframe ref={frame} src={src} title={title} loading="eager" referrerPolicy="no-referrer" onLoad={apply}/>;
}
