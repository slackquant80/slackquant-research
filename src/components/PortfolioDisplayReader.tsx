"use client";

import { useEffect, useRef } from "react";

type ChartSeries = { d:string[]; y:number[] };
type ChartWindow = Window & {
  chart?: (id:string, series:ChartSeries[], fmt:(v:number)=>string)=>void;
  drawCharts?:()=>void;
  ADAA_SNAPSHOT?:{
    snapshot_meta?:{contract_id?:string;portfolio_version_lineage?:{version_id?:string;shared_view_sha256?:string}};
    daily_chart?:{contract:string;frequency:string;authority:string;version_id:string;shared_view_sha256:string;support_start:string;support_end:string;comparison_start:string;primary:{date:string;wealth:number}[];comparison:{date:string;CORE_USD:number;SPY_AGG_60_40:number;BIL_CASH:number}[]};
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
  const contract=w.ADAA_SNAPSHOT?.snapshot_meta?.contract_id;
  if(contract!=="ADAA_VIEW_SNAPSHOT_V2_0"&&contract!=="ADAA_VIEW_SNAPSHOT_V3_0")return;
  const v3=contract==="ADAA_VIEW_SNAPSHOT_V3_0";
  const classes:readonly (readonly [string,readonly string[],string])[]=[["Equity",["QQQ","SPY","IWM","EEM","EFA","EWY","VGK"],"#315e88"],["Fixed Income",["AGG","TIP","IEF","TLT","LQD","HYG","SHY"],"#668f9c"],["Real Assets",[v3?"PDBC":"DBC","VNQ","GLD"],"#c89b61"],...(v3?[["Currency",["USDU"],"#7f739f"] as const]:[]),["Cash",["BIL"],"#a9b8c9"]];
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
  const style=doc.createElement("style");
  style.textContent=`
    #tab-overview[data-sq-overview-layout] .sq-adaa-performance-wide{margin-top:12px;padding:18px 20px}
    #tab-overview[data-sq-overview-layout] .sq-adaa-performance-wide .chart{height:clamp(320px,36vw,480px)}
    #tab-overview[data-sq-overview-layout] .sq-adaa-performance-wide .chart-line.line-unhedged{stroke-width:2.6}
    #tab-overview[data-sq-overview-layout] .sq-adaa-performance-wide .chart-line:not(.line-unhedged){stroke-width:1.8}
    #tab-overview[data-sq-overview-layout] .sq-adaa-performance-wide .legend{font-size:12px;gap:8px 18px}
    main{--adaa-card-gap:16px}
    .kpi-grid{gap:12px;margin-bottom:var(--adaa-card-gap)}
    .clock-meta{margin:0 0 var(--adaa-card-gap)}
    .two-col{gap:var(--adaa-card-gap)}
    #tab-overview[data-sq-overview-layout] .result-card{margin-bottom:0}
    #tab-overview[data-sq-overview-layout] .result-card+article.card{margin-top:var(--adaa-card-gap)}
    #tab-overview[data-sq-overview-layout] .sq-adaa-framework-wide{display:block;margin-top:var(--adaa-card-gap)}
    .card>.note:last-child,.card>.disclaimer:last-child{margin-bottom:0}
    @media(max-width:767px){
      main{--adaa-card-gap:12px}
      .kpi-grid{gap:10px}
      .two-col>.card+.card{margin-top:var(--adaa-card-gap)}
    }
    #tab-overview[data-sq-overview-layout] .sq-adaa-framework-wide ul{max-width:100ch}
    #tab-overview[data-sq-overview-layout] #performance-table td{font-variant-numeric:tabular-nums}
    #allocation-history th:first-child,#allocation-history td:first-child,#portfolio-state th:first-child,#portfolio-state td:first-child{position:sticky;left:0;background:#fff;z-index:1}
    #allocation-history th:first-child,#portfolio-state th:first-child{background:#eef3f8;z-index:2}
    #allocation-history tr.adaa-preview-row td:first-child{background:#fff9ed}
    #component-roster table{table-layout:fixed;width:100%}
    #component-roster :is(th,td){text-align:left;white-space:normal;overflow-wrap:anywhere;vertical-align:top;line-height:1.45}
    #component-roster th:first-child{width:26%}
    #component-roster th:nth-child(2){width:25%}
    #component-roster p a,#tab-components a,#tab-overview a{color:#2457a6}
    .sq-adaa-calendar{min-width:0}
    .sq-adaa-calendar label{display:block;margin:0 0 10px;font-size:12px;font-weight:650;color:#475467}
    .sq-adaa-calendar select{margin-left:6px;padding:6px 8px;max-width:100%;border:1px solid #cfd9e6;border-radius:6px;background:#fff;color:#172033;font:inherit}
    .sq-adaa-calendar #sq-adaa-month-matrix{width:100%;min-width:730px;table-layout:fixed}
    .sq-adaa-calendar #sq-adaa-month-matrix :is(th,td){padding:8px 5px;font-variant-numeric:tabular-nums}
    .sq-adaa-calendar #sq-adaa-month-matrix :is(th,td):first-child{position:sticky;left:0;width:55px;text-align:left;background:#eef3f8;z-index:1}
    .sq-adaa-calendar details{margin-top:12px}
    .sq-adaa-calendar summary{cursor:pointer;color:#2457a6;font-size:12px}
    .sq-adaa-calendar details[open] .table-wrap{margin-top:9px;max-height:420px}
    @media(max-width:767px){
      nav.tabs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px;overflow:visible}
      nav.tabs>.tab{min-width:0;white-space:normal;text-align:center;line-height:1.25;padding:9px 5px}
      #portfolio-state table{table-layout:fixed;width:100%}
      #portfolio-state :is(th,td){white-space:normal;overflow-wrap:anywhere;padding:7px 3px;font-size:11px}
      #portfolio-state th:first-child{width:14%}
      #component-roster :is(th,td){padding:8px 5px;font-size:11px}
      #component-roster th:first-child{width:27%}
      #component-roster th:nth-child(2){width:27%}
      .sq-adaa-calendar label{display:flex;flex-wrap:wrap;align-items:center;gap:6px}
      .sq-adaa-calendar select{margin-left:0}
    }

    @media(max-width:767px){
      #tab-overview[data-sq-overview-layout] .sq-adaa-performance-wide{padding:12px}
      #tab-overview[data-sq-overview-layout] .sq-adaa-performance-wide .chart{height:320px}
      #tab-overview[data-sq-overview-layout] .sq-adaa-performance-wide .legend{font-size:11px;gap:5px 10px}
      #tab-overview[data-sq-overview-layout] .sq-adaa-performance-wide .chart-label{font-size:11px}
    }
  `;
  doc.head.append(style);
}


/** Calendar presentation copies published monthly cells; the original comparison is retained. */
function arrangeAdaaMonthlyReturns(doc:Document) {
  const host=doc.getElementById("performance-table");
  if(!host||!doc.querySelector('#performance-subtabs [data-subtab="monthly"].active')||host.querySelector("[data-sq-monthly-calendar]"))return;
  const table=host.querySelector("table"),wrap=table?.closest(".table-wrap");
  if(!table?.tHead?.rows[0]||!table.tBodies[0]||!wrap)return;
  const headers=Array.from(table.tHead.rows[0].cells).map(c=>c.textContent?.trim()??"");
  if(headers[0]!=="Holding month"||headers[1]!=="ADAA Core"||new Set(headers).size!==headers.length)return;
  const rows=new Map<string,HTMLTableRowElement>();
  for(const row of Array.from(table.tBodies[0].rows)){
    const month=row.cells[0]?.textContent?.trim()??"";
    if(!/^\d{4}-(?:0[1-9]|1[0-2])$/.test(month)||rows.has(month)||row.cells.length!==headers.length||!Array.from(row.cells).slice(1).every(c=>/^[+-]?\d+(?:\.\d+)?%$/.test(c.textContent?.trim()??"")))return;
    rows.set(month,row);
  }
  if(!rows.size)return;
  const years=[...new Set([...rows.keys()].map(m=>m.slice(0,4)))].sort().reverse();
  const root=doc.createElement("div");root.dataset.sqMonthlyCalendar="true";root.className="sq-adaa-calendar";
  const label=doc.createElement("label");label.textContent="Portfolio / benchmark ";
  const select=doc.createElement("select");select.setAttribute("aria-label","Monthly return series");
  headers.slice(1).forEach((name,i)=>{const opt=doc.createElement("option");opt.value=String(i+1);opt.textContent=name;select.append(opt);});
  label.append(select);
  const matrixWrap=doc.createElement("div");matrixWrap.className="table-wrap";
  const matrix=doc.createElement("table");matrix.id="sq-adaa-month-matrix";
  const h=matrix.createTHead().insertRow();
  for(const name of ["Year","Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"]){const th=doc.createElement("th");th.scope="col";th.textContent=name;h.append(th);}
  const body=matrix.createTBody();matrixWrap.append(matrix);
  const note=doc.createElement("p");note.className="note";note.textContent="Completed calendar months only. — indicates no completed observation. Annual totals are in Annual Returns.";
  const detail=doc.createElement("details");const summary=doc.createElement("summary");summary.textContent="Compare all series by month";detail.append(summary);
  const render=()=>{
    const col=Number(select.value);body.replaceChildren();matrix.setAttribute("aria-label",headers[col]+" monthly returns by year");
    for(const year of years){
      const tr=body.insertRow(),th=doc.createElement("th");th.scope="row";th.textContent=year;tr.append(th);
      for(let m=1;m<=12;m++){
        const month=year+"-"+String(m).padStart(2,"0"),source=rows.get(month)?.cells[col],td=tr.insertCell();
        td.dataset.period=month;td.textContent=source?.textContent?.trim()??"—";
        if(source){for(const cls of ["positive","negative"])if(source.classList.contains(cls))td.classList.add(cls);}
      }
    }
  };
  select.addEventListener("change",render);render();
  wrap.before(root);root.append(label,matrixWrap,note,detail);detail.append(wrap);
}

function polishAdaaComponentCopy(doc:Document) {
  const links=doc.querySelector("#component-roster > p");
  const last=links?.lastChild;if(last?.nodeType===3&&last.textContent?.trim()==="·")last.remove();
}


function refineAdaaNarrative(doc:Document) {
  const monitor=doc.getElementById("tab-monitor"),clock=doc.getElementById("decision-clock"),primary=doc.getElementById("kpi-primary");
  if(!monitor||!clock||!primary||monitor.dataset.sqNarrative==="true"||!doc.getElementById("component-roster"))return;
  monitor.dataset.sqNarrative="true";
  const copy=(selector:string,from:string,to:string)=>{
    for(const el of Array.from(doc.querySelectorAll(selector)))if(el.textContent?.trim()===from)el.textContent=to;
  };
  const kpi=(label:string)=>Array.from(primary.querySelectorAll(".kpi")).find(el=>el.querySelector(".kpi-label")?.textContent===label);
  const value=(el:Element|undefined)=>el?.querySelector(".kpi-value")?.textContent?.trim();
  const row=(label:string)=>Array.from(clock.querySelectorAll(".contract-row")).find(el=>el.querySelector("span")?.textContent===label);
  const rowValue=(label:string)=>row(label)?.querySelector("strong")?.textContent?.trim();
  const meta=doc.getElementById("clock-meta");
  const metaItems=Array.from(meta?.querySelectorAll(".clock-meta-value")??[]);
  if(metaItems.length===3&&["Effective execution","Market close","Next scheduled execution"].every((label,i)=>metaItems[i].textContent?.trim()===rowValue(label)))meta?.remove();
  const signal=kpi("Official Signal"),market=kpi("Market Through"),mtd=kpi("Current MTD · USD"),next=kpi("Next Target"),state=value(next);
  // A finalized target and its scheduled close are separate from an indicative target.
  const scheduled=row("Next scheduled execution"),scheduledValue=rowValue("Next scheduled execution");
  if(scheduled&&["PENDING","PREVIEW","TARGET READY"].includes(state??"")){
    if(state!=="TARGET READY"||!scheduledValue||!/^\d{4}-\d{2}-\d{2}$/.test(scheduledValue))scheduled.remove();
  }
  if(value(signal)&&value(signal)===rowValue("Effective signal"))row("Effective signal")?.remove();
  if(value(market)&&value(market)===rowValue("Market close"))row("Market close")?.remove();
  const mtdDate=rowValue("Current MTD through");
  if(mtdDate&&mtd?.querySelector(".kpi-sub")?.textContent?.trim().endsWith(mtdDate))row("Current MTD through")?.remove();
  if(state&&clock.querySelector(".badge.preview")?.textContent?.trim()===state&&value(signal))clock.querySelector(".status-row")?.remove();
  copy("#kpi-primary .kpi-label","Official Signal","Effective Signal");
  copy("#kpi-primary .kpi-sub","Effective target","Signal month");
  copy("#kpi-primary .kpi-label","Completed Through","Completed through");
  copy("#kpi-primary .kpi-label","Market Through","Market data through");
  copy("#kpi-primary .kpi-sub","Waiting for unemployment-rate information","Awaiting LAA unemployment data");
  const secondary=doc.getElementById("kpi-secondary"),stats=Array.from(secondary?.querySelectorAll(".kpi")??[]);
  if(stats.length===3&&stats.every(el=>el.querySelector(".kpi-label")?.textContent&&el.querySelector(".kpi-value")?.textContent)){
    const block=doc.createElement("div");block.className="sq-adaa-compact-metrics";
    const h=doc.createElement("h3");h.textContent="Completed performance · USD";block.append(h);
    const grid=doc.createElement("div");grid.className="contract-grid";
    for(const stat of stats){const r=doc.createElement("div");r.className="contract-row";const l=doc.createElement("span"),v=doc.createElement("strong");l.textContent=stat.querySelector(".kpi-label")!.textContent;v.textContent=stat.querySelector(".kpi-value")!.textContent;r.append(l,v);grid.append(r);}
    block.append(grid);clock.append(block);secondary?.remove();
  }
  const table=doc.querySelector<HTMLTableElement>("#portfolio-state table"),head=table?.tHead?.rows[0];
  if(head&&head.cells.length===5&&head.cells[1].textContent==="Official Target"&&["Preview","Target Ready"].includes(head.cells[3].textContent??"")){
    head.cells[1].textContent="Effective Target";
    const rows=Array.from(table!.tBodies[0].rows);
    const pending=state==="PENDING"&&rows.length>0&&rows.every(r=>r.cells.length===5&&r.cells[3].textContent?.trim()==="—"&&r.cells[4].textContent?.trim()==="—");
    if(pending){for(const r of Array.from(table!.rows))for(const i of [3,4])r.cells[i].hidden=true;}
    else{head.cells[3].textContent=state==="TARGET READY"?"Next Target":"Indicative Target";head.cells[4].textContent="Change (pp)";for(const r of rows){const cell=r.cells[4];if(cell&&/^[+-]?\d+(?:\.\d+)?%$/.test(cell.textContent?.trim()??""))cell.textContent=cell.textContent!.trim().replace(/%$/," pp");}}
    const note=table!.closest("article")?.querySelector("p.note");if(note?.textContent?.startsWith("Official Target is the effective executed target."))note.textContent="Effective Target is the allocation in force under the model execution rule. Current Weight reflects subsequent price-driven drift. "+(pending?"Indicative weights are not yet available.":"Indicative targets may change; finalized targets take effect at the scheduled execution close.");
  }
  const reason=clock.querySelector(".preview-reason");
  if(reason?.textContent?.startsWith("Preview pending:"))reason.textContent="The next indicative allocation is pending the unemployment-rate data required by LAA. The effective allocation remains in force.";
  else if(reason?.textContent?.startsWith("The completed next target"))reason.textContent="The finalized next target takes effect at the scheduled common ETF trading close. Until then, the existing allocation remains in force.";
  else if(reason?.textContent?.startsWith("The next target remains provisional"))reason.textContent="The next allocation is indicative and may change before the month-end signal is finalized.";
  const note=clock.querySelector("p.note");if(note?.textContent?.startsWith("Current MTD:"))note.textContent="MTD and YTD measure returns from the previous month-end and year-end closes, respectively, to the latest valid valuation. YTD includes MTD when available. Completed performance excludes the current incomplete month. All returns here are in USD; see PDS for currency-managed portfolios.";
  copy('#tab-overview article[aria-label="ADAA investment process"] strong',"Established allocation rules","Adapted published strategies");
  copy('#tab-overview article[aria-label="ADAA investment process"] a',"PDS · Portfolio Monitoring","PDS · Portfolio Decision System");
  copy('#tab-overview article[aria-label="ADAA investment process"] .note',"The diagram shows the roles of the strategies, not their capital weights. See Strategy Components for their investment approaches.","The constituent strategies provide allocation decisions for one USD Core portfolio. The diagram does not show their capital weights; see Strategy Components for their investment rules.");
  copy("#tab-overview .framework-card p","ADAA combines complementary allocation rules to reduce reliance on any one investment decision. Diversification does not guarantee protection against losses.","ADAA diversifies the allocation decision itself, not just the assets held. Combining strategies with different signals, investment horizons and allocation rules reduces dependence on any single rule. It does not eliminate the risk of loss.");
  copy("#tab-overview .framework-card h3","Complementary Allocation Decisions","Complementary Strategies");
  copy("#tab-overview .framework-card li","Market-risk filters and momentum rules respond to changing market conditions over different horizons.","HAA and BAA combine momentum with defensive signals to adjust exposure. ADM emphasizes accelerating momentum; FAA considers momentum, volatility and correlation.");
  copy("#tab-overview .framework-card li","TFAA combines momentum selection with risk-based position sizing; MVAR uses forecast-ranked cross-asset allocations.","TFAA combines a canary filter, relative momentum and minimum-variance position sizing. MVAR uses machine-learning forecasts to rank cross-asset opportunities.");
  copy("#tab-overview .framework-card li","Shorter-horizon momentum and persistent allocation rules provide distinct responses to changing market conditions.","LAA retains most of its strategic allocation, providing a slower-moving complement to the more responsive strategies.");
  if(doc.getElementById("component-roster")?.textContent?.includes("DF · Defense First")){
    const list=Array.from(doc.querySelectorAll("#tab-overview .framework-card ul")).find(x=>x.textContent?.includes("LAA retains most"));
    if(list&&!list.textContent?.includes("Defense First")){const li=doc.createElement("li");li.textContent="Defense First adds a defensive allocation approach using Treasury bonds, gold, commodities and US dollar exposure.";list.append(li);}
  }
  copy("#tab-overview .framework-card h3","Portfolio Construction & Risk Management","Portfolio Construction & Execution");
  copy("#tab-overview .framework-card li","The constituent strategies supply allocation decisions that are combined into a single ETF portfolio.","The strategy allocations are combined into a single long-only ETF target portfolio.");
  copy("#tab-overview .framework-card li","A slow-moving allocation overlay helps reduce sensitivity to short-lived market reversals.","Signals are reviewed at month-end. The new target takes effect at the next common ETF trading close; weights drift with market prices between rebalances.");
  copy("#tab-overview .framework-card li","ADAA constructs one integrated USD Core. Portfolio-level Adaptive risk control and investor-currency implementation are managed in PDS.","ADAA determines the USD Core allocation. PDS applies portfolio-level Adaptive risk control and a dynamic FX overlay for KRW investors; these controls are not included in ADAA's USD Core returns.");
  copy("#tab-overview .framework-card .disclaimer","Research use. Backtested results are hypothetical, include the stated transaction-cost assumption and may differ from live implementation.","Historical model results include the stated transaction costs and may differ from future results.");
  copy("#tab-overview .performance-card > .note","Performance period. Historical USD Core returns are simulated using the current investment rules. They are not a live track record before adoption. Current MTD and prospective targets are excluded. Investor-currency results are available in PDS.","Performance period. Historical USD Core returns are simulated using the current rules, not actual account returns. Current MTD and prospective targets are excluded. Currency-managed results are available in PDS.");
  copy("#tab-components > article > p.note","Complementary allocation decisions are combined into a single USD Core. The allocation combines established investment rules with strategies developed by SlackQuant. The descriptions explain each strategy’s investment approach, not its weight or contribution to returns.","ADAA combines adaptations of published allocation rules with independently developed strategies, TFAA and MVAR, into one USD Core portfolio. The table describes each investment approach, not its allocation weight or contribution to returns.");
  copy("#component-roster td","Persistent, slow-moving allocation complement","Mostly stable strategic allocation");
  copy("#component-roster td","Machine-learning forecast ranking and return enhancement","Machine-learning forecasts for cross-asset ranking");
  copy("#tab-allocations > article > p.note","Preview or Target Ready appears first and is excluded from realized performance until execution. Official and historical target rows follow.","Indicative or finalized next targets appear first, when available. They do not affect model performance until execution. Effective and historical targets follow.");
  const style=doc.createElement("style");style.textContent="#tab-monitor[data-sq-narrative] .two-col{align-items:start}#tab-monitor[data-sq-narrative] .sq-adaa-compact-metrics{margin-top:14px;padding-top:12px;border-top:1px solid #d7e0e9}#tab-monitor[data-sq-narrative] .sq-adaa-compact-metrics h3{font-size:13px;margin:0 0 7px}#tab-monitor[data-sq-narrative] #portfolio-state [hidden]{display:none!important}";doc.head.append(style);
}


function refineAdaaOverviewLayout(doc:Document) {
  const overview=doc.getElementById('tab-overview'),kpis=doc.getElementById('overview-kpis'),chart=overview?.querySelector<HTMLElement>('.performance-card'),tabs=doc.getElementById('performance-subtabs'),result=doc.getElementById('performance-table')?.closest<HTMLElement>('article'),architecture=overview?.querySelector<HTMLElement>('article[aria-label="ADAA investment process"]'),framework=overview?.querySelector<HTMLElement>('.framework-card');
  if(!overview||!kpis||!chart||!tabs||!result||!architecture||!framework||overview.dataset.sqOverviewFinal)return;
  const blocks=Array.from(architecture.children),heads=Array.from(framework.querySelectorAll(':scope > h3'));
  if(blocks.length!==7||heads.length!==4)return;
  overview.dataset.sqOverviewFinal='true';
  const make=(tag:string,cls:string)=>{const el=doc.createElement(tag);el.className=cls;return el;};
  const performance=make('section','card sq-adaa-performance-section'),title=make('h2','sq-adaa-section-title');title.textContent='Performance';
  const header=make('div','sq-adaa-performance-heading'),asof=doc.getElementById('performance-asof');header.append(title);if(asof)header.append(asof);
  const grid=make('div','sq-adaa-performance-grid'),comparison=make('div','sq-adaa-comparison');
  const chartTitle=chart.querySelector('h2');if(chartTitle)chartTitle.textContent='Cumulative Wealth';
  const basis=chart.querySelector(':scope > .note');
  overview.prepend(performance);performance.append(header,kpis,grid);grid.append(chart,comparison);comparison.append(tabs,result);if(basis)performance.append(basis);
  const strategy=make('section','card sq-adaa-strategy-section'),strategyHeader=make('div','sq-adaa-strategy-heading');
  const strategyTitle=make('h2','sq-adaa-section-title');strategyTitle.textContent='Strategy Framework';strategyHeader.append(strategyTitle);
  const meta=framework.querySelector('.lead-meta');if(meta)strategyHeader.append(meta);
  const lead=framework.querySelector('.lead-title'),subtitle=framework.querySelector('.lead-subtitle');lead?.remove();subtitle?.remove();framework.querySelector(':scope > h2')?.remove();
  const flow=make('div','sq-adaa-process-flow');
  for(const i of [1,2,3,4,5]){const block=blocks[i];block.removeAttribute('style');block.classList.add(i===2||i===4?'sq-adaa-process-arrow':'sq-adaa-process-stage');if(i===1){for(const child of Array.from(block.children))child.removeAttribute('style');}flow.append(block);}
  architecture.querySelector('h2')?.remove();architecture.prepend(flow);
  const groups=make('div','sq-adaa-framework-groups');
  for(const [i,heading] of heads.entries()){
    const group=make('div','sq-adaa-framework-group');const detail=heading.nextElementSibling;group.append(heading);if(detail)group.append(detail);group.dataset.section=String(i);groups.append(group);
  }
  const footer=make('div','sq-adaa-framework-footer');const source=groups.querySelector('[data-section="3"]');if(source)footer.append(source);const disclaimer=framework.querySelector('.disclaimer');if(disclaimer)footer.append(disclaimer);
  const oldGrid=framework.parentElement;
  framework.append(groups);overview.append(strategy);strategy.append(strategyHeader,architecture,framework,footer);oldGrid?.remove();
  const style=doc.createElement('style');style.textContent=`
  #tab-overview[data-sq-overview-final] .sq-adaa-performance-section,#tab-overview[data-sq-overview-final] .sq-adaa-strategy-section{padding:18px 20px;margin:0 0 16px}
  #tab-overview[data-sq-overview-final] .sq-adaa-performance-heading,#tab-overview[data-sq-overview-final] .sq-adaa-strategy-heading{display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin-bottom:12px;flex-wrap:wrap}
  #tab-overview[data-sq-overview-final] .sq-adaa-section-title{font-size:17px;margin:0}
  #tab-overview[data-sq-overview-final] .sq-adaa-performance-heading .performance-asof,#tab-overview[data-sq-overview-final] .sq-adaa-strategy-heading .lead-meta{margin:0}
  #tab-overview[data-sq-overview-final] #overview-kpis{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:0;background:#f6f8fb;border:1px solid #e0e7ef;border-radius:8px;margin:0 0 16px;overflow:hidden}
  #tab-overview[data-sq-overview-final] #overview-kpis .kpi{background:transparent;box-shadow:none;border:0;border-radius:0;min-height:0;padding:10px 13px}
  #tab-overview[data-sq-overview-final] #overview-kpis .kpi+.kpi{border-left:1px solid #e0e7ef}
  #tab-overview[data-sq-overview-final] #overview-kpis .kpi-value{font-size:21px;margin-top:4px}
  #tab-overview[data-sq-overview-final] .sq-adaa-performance-grid{display:grid;grid-template-columns:minmax(0,1.13fr) minmax(0,1fr);gap:20px;align-items:start}
  #tab-overview[data-sq-overview-final] .sq-adaa-performance-grid:has([data-subtab="monthly"].active){grid-template-columns:1fr}
  #tab-overview[data-sq-overview-final] .sq-adaa-performance-grid:has([data-subtab="monthly"].active) .performance-card{width:100%;max-width:1000px;justify-self:center}
  #tab-overview[data-sq-overview-final] .sq-adaa-performance-grid .performance-card,#tab-overview[data-sq-overview-final] .sq-adaa-comparison .result-card{box-shadow:none;border:0;background:transparent;margin:0;padding:0;border-radius:0;min-width:0}
  #tab-overview[data-sq-overview-final] .sq-adaa-performance-grid .performance-card h2{font-size:13px;margin:0 0 5px}
  #tab-overview[data-sq-overview-final] .sq-adaa-performance-grid .performance-card .eyebrow{display:none}
  #tab-overview[data-sq-overview-final] .sq-adaa-performance-grid .performance-card .chart{height:270px;min-height:0}
  #tab-overview[data-sq-overview-final] .sq-adaa-comparison{min-width:0;border-left:1px solid #e2e8f0;padding-left:18px}
  #tab-overview[data-sq-overview-final] .sq-adaa-performance-grid:has([data-subtab="monthly"].active) .sq-adaa-comparison{border-left:0;padding-left:0;border-top:1px solid #e2e8f0;padding-top:10px}
  #tab-overview[data-sq-overview-final] .sq-adaa-comparison .subtabs{margin:0 0 8px;padding:3px;border:1px solid #e0e7ef;border-radius:7px;gap:2px}
  #tab-overview[data-sq-overview-final] .sq-adaa-comparison .subtab{font-size:11px;padding:7px 9px;border-radius:5px}
  #tab-overview[data-sq-overview-final] .sq-adaa-comparison #performance-table>.note{margin:0 0 9px;font-size:11px}
  #tab-overview[data-sq-overview-final] .sq-adaa-comparison th,#tab-overview[data-sq-overview-final] .sq-adaa-comparison td{padding:7px 7px;font-size:11px}
  #tab-overview[data-sq-overview-final] .sq-adaa-performance-section>.note{border-top:1px solid #e2e8f0;padding-top:10px;margin:12px 0 0}
  #tab-overview[data-sq-overview-final] article[aria-label="ADAA investment process"]{border:0;box-shadow:none;background:transparent;padding:0;margin:0 0 14px}
  #tab-overview[data-sq-overview-final] .sq-adaa-process-flow{display:grid;grid-template-columns:minmax(0,1.3fr) 24px minmax(0,1fr) 24px minmax(0,1fr);gap:8px;align-items:stretch}
  #tab-overview[data-sq-overview-final] .sq-adaa-process-stage{border:1px solid #dce5ee;border-radius:8px;background:#f6f8fb;padding:12px;display:flex;flex-direction:column;justify-content:center;gap:4px;text-align:left;min-width:0}
  #tab-overview[data-sq-overview-final] .sq-adaa-process-stage:first-child{gap:8px}
  #tab-overview[data-sq-overview-final] .sq-adaa-process-stage:first-child>div+div{border-top:1px solid #dce5ee;padding-top:7px}
  #tab-overview[data-sq-overview-final] .sq-adaa-process-stage strong{font-size:12px}
  #tab-overview[data-sq-overview-final] .sq-adaa-process-stage p{font-size:12px;margin:3px 0;line-height:1.4}
  #tab-overview[data-sq-overview-final] .sq-adaa-process-stage:nth-child(3){background:#eaf2ff;border-color:#bed1f2}
  #tab-overview[data-sq-overview-final] .sq-adaa-process-arrow{font-size:0;display:grid;place-items:center;color:#7890ab}
  #tab-overview[data-sq-overview-final] .sq-adaa-process-arrow:before{content:'→';font-size:19px}
  #tab-overview[data-sq-overview-final] article[aria-label="ADAA investment process"]>.note{margin:8px 0 0;font-size:11px}
  #tab-overview[data-sq-overview-final] .sq-adaa-strategy-section .framework-card{padding:0;margin:0;border:0;border-radius:0;box-shadow:none;background:transparent}
  #tab-overview[data-sq-overview-final] .sq-adaa-framework-groups{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 24px;border-top:1px solid #e2e8f0;padding-top:14px}
  #tab-overview[data-sq-overview-final] .sq-adaa-framework-group[data-section="0"]{grid-column:1/-1}
  #tab-overview[data-sq-overview-final] .sq-adaa-framework-group h3{margin:0 0 6px;font-size:13px}
  #tab-overview[data-sq-overview-final] .sq-adaa-framework-group p,#tab-overview[data-sq-overview-final] .sq-adaa-framework-group ul{font-size:12px;line-height:1.55;margin:0;color:#475467}
  #tab-overview[data-sq-overview-final] .sq-adaa-framework-group ul{padding-left:17px}
  #tab-overview[data-sq-overview-final] .sq-adaa-framework-group li+li{margin-top:5px}
  #tab-overview[data-sq-overview-final] .sq-adaa-framework-footer{display:flex;align-items:start;gap:18px;border-top:1px solid #e2e8f0;margin-top:14px;padding-top:10px}
  #tab-overview[data-sq-overview-final] .sq-adaa-framework-footer .sq-adaa-framework-group{flex:0 0 auto}
  #tab-overview[data-sq-overview-final] .sq-adaa-framework-footer .disclaimer{margin:0;align-self:center}
  @media(max-width:1080px){#tab-overview[data-sq-overview-final] .sq-adaa-performance-grid{grid-template-columns:1fr}#tab-overview[data-sq-overview-final] .sq-adaa-comparison{border-left:0;padding-left:0;border-top:1px solid #e2e8f0;padding-top:12px}}
  @media(max-width:767px){
    #tab-overview[data-sq-overview-final] .sq-adaa-performance-section,#tab-overview[data-sq-overview-final] .sq-adaa-strategy-section{padding:12px;margin-bottom:12px}
    #tab-overview[data-sq-overview-final] #overview-kpis{grid-template-columns:repeat(6,minmax(0,1fr))}
    #tab-overview[data-sq-overview-final] #overview-kpis .kpi{padding:8px;grid-column:span 2}
    #tab-overview[data-sq-overview-final] #overview-kpis .kpi:nth-child(-n+2){grid-column:span 3}
    #tab-overview[data-sq-overview-final] #overview-kpis .kpi-value{font-size:17px}
    #tab-overview[data-sq-overview-final] #overview-kpis .kpi:nth-child(n+3){border-top:1px solid #e0e7ef}
    #tab-overview[data-sq-overview-final] #overview-kpis .kpi:nth-child(3){border-left:0}
    #tab-overview[data-sq-overview-final] .sq-adaa-performance-grid{gap:12px}
    #tab-overview[data-sq-overview-final] .sq-adaa-performance-grid .performance-card .chart{height:245px}
    #tab-overview[data-sq-overview-final] .sq-adaa-comparison .subtab{padding:7px 6px}
    #tab-overview[data-sq-overview-final] .sq-adaa-comparison:has([data-subtab="summary"].active) #performance-table table{table-layout:fixed;width:100%}
    #tab-overview[data-sq-overview-final] .sq-adaa-comparison:has([data-subtab="summary"].active) #performance-table :is(th,td){white-space:normal;overflow-wrap:anywhere;font-size:10px;padding:7px 4px}
    #tab-overview[data-sq-overview-final] .sq-adaa-comparison:has([data-subtab="summary"].active) #performance-table th:first-child{width:35%}
    #tab-overview[data-sq-overview-final] .sq-adaa-process-flow,#tab-overview[data-sq-overview-final] .sq-adaa-framework-groups{grid-template-columns:1fr;gap:8px}
    #tab-overview[data-sq-overview-final] .sq-adaa-process-arrow:before{content:'↓'}
    #tab-overview[data-sq-overview-final] .sq-adaa-framework-footer{display:block}
    #tab-overview[data-sq-overview-final] .sq-adaa-framework-footer .disclaimer{margin-top:10px}
  }
  `;doc.head.append(style);
  tabs.addEventListener("click",()=>doc.defaultView?.requestAnimationFrame(()=>{const event=doc.createEvent("Event");event.initEvent("resize",false,false);doc.defaultView?.dispatchEvent(event);}));
}

function polishAdaa(doc:Document,w:ChartWindow) {
  const snapshot=w.ADAA_SNAPSHOT,path=snapshot?.performance?.path;
  if(!path?.length||!snapshot?.decision_monitor)return false;
  const primary=doc.getElementById("kpi-primary"),clock=doc.getElementById("decision-clock");
  // Wait for the source script to populate the monitor before marking the reader applied.
  // The snapshot can load before dashboard.js during iframe hydration.
  if(!primary?.querySelector(".kpi")||!clock?.querySelector(".contract-row")||!doc.querySelector("#portfolio-state table"))return false;
  addAdaaAllocation(doc,w);
  arrangeAdaaOverview(doc);
  polishAdaaComponentCopy(doc);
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
  refineAdaaNarrative(doc);
  refineAdaaOverviewLayout(doc);
  return true;
}

type AdaaDailyDisplay={schema:string;sharedView:string;dates:string[];series:{label:string;values:(number|null)[]}[]};
const adaaDailyCache=new WeakMap<Document,Promise<AdaaDailyDisplay|null>>();
function enhanceAdaaDailyChart(doc:Document,w:ChartWindow,svg:SVGSVGElement) {
 const host=doc.getElementById("performance-chart"),snapshot=w.ADAA_SNAPSHOT,path=snapshot?.performance?.path;
 if(!host||!path?.length||svg.dataset.sqDaily)return;
 const v3=snapshot?.snapshot_meta?.contract_id==="ADAA_VIEW_SNAPSHOT_V3_0";
 if(svg.querySelectorAll(v3?"path.chart-line":"polyline.chart-line").length!==3)return;
 svg.dataset.sqDaily="loading";
 host.parentElement?.querySelector(":scope > .sq-adaa-daily-focus")?.remove();
 const note=host.querySelector(".note");
 if(note)note.textContent="Loading completed daily valuations…";
 let request=adaaDailyCache.get(doc);
 if(!request){
  if(v3){
   // The admitted V3 snapshot owns the native daily series. Never reuse the V2 display file.
   const d=snapshot?.daily_chart,line=snapshot?.snapshot_meta?.portfolio_version_lineage;
   const a=d?.primary,b=d?.comparison;
   const close=(x:number,y:number)=>Number.isFinite(x)&&Number.isFinite(y)&&Math.abs(x-y)<=1e-10*Math.max(1,Math.abs(y));
   let native:AdaaDailyDisplay|null=null;
   if(d&&line&&d.contract==="ADAA_DAILY_CHART_EVIDENCE_V1"&&d.frequency==="DAILY"&&d.authority==="DERIVED_COMPLETED_CHART_ONLY"&&d.version_id===line.version_id&&d.shared_view_sha256===line.shared_view_sha256&&a?.length&&b?.length&&a[0].date===d.support_start&&a.at(-1)?.date===d.support_end&&b[0].date===d.comparison_start&&b.at(-1)?.date===d.support_end){
    const suffix=a.filter(z=>z.date>=d.comparison_start);
    if(suffix.length===b.length&&b.every((z,i)=>z.date===suffix[i].date&&close(z.CORE_USD,suffix[i].wealth)&&[z.SPY_AGG_60_40,z.BIL_CASH].every(v=>Number.isFinite(v)&&v>0))){
     const refs=new Map(b.map(z=>[z.date,z]));
     native={schema:"ADAA_COMPLETED_DAILY_DISPLAY_V1",sharedView:d.shared_view_sha256,dates:a.map(z=>z.date),series:[{label:"ADAA Core · USD",values:a.map(z=>z.wealth)},{label:"SPY/AGG 60/40",values:a.map(z=>refs.get(z.date)?.SPY_AGG_60_40??null)},{label:"BIL cash",values:a.map(z=>refs.get(z.date)?.BIL_CASH??null)}]};
    }
   }
   request=Promise.resolve(native);
  }else request=w.fetch("../../../data/systems/adaa/daily-performance.json",{cache:"no-cache"}).then(r=>r.ok?r.json():null).catch(()=>null);
  adaaDailyCache.set(doc,request);
 }
 const fallback=()=>{if(svg.isConnected){svg.dataset.sqDaily="unavailable";if(note)note.textContent=v3?"Completed daily USD valuations · interactive inspection unavailable":"Month-end comparison · daily chart unavailable";}};
 void request.then(data=>{
  if(!svg.isConnected)return;
  const dates=data?.dates,series=data?.series;
  if(data?.schema!=="ADAA_COMPLETED_DAILY_DISPLAY_V1"||!dates||!series||dates.length<2||series.length!==3||series.map(s=>s.label).join("|")!=="ADAA Core · USD|SPY/AGG 60/40|BIL cash"||!dates.every((d,i)=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&(!i||d>dates[i-1]))||dates.at(-1)!==snapshot?.performance?.supportEnd||!series.every(s=>s.values.length===dates.length&&s.values.every(v=>v===null||(Number.isFinite(v)&&v>0)))||series[0].values.some(v=>v===null)){fallback();return;}
  const by=new Map(dates.map((d,i)=>[d,i]));
  if(!path.every(p=>{const i=by.get(p.date),v=i===undefined?null:series[0].values[i];return v!==null&&Math.abs(v-p.primary)<=1e-10*Math.max(1,p.primary);})||series.slice(1).some(s=>s.values.at(-1)===null)){fallback();return;}
  const [,,W,H]=(svg.getAttribute("viewBox")??"").split(/\s+/).map(Number);if(!(W>100&&H>80)){fallback();return;}
  const times=dates.map(d=>Date.parse(d)),first=times[0],last=times.at(-1)!,L=44,R=W-10,T=10,B=H-24;
  const all=series.flatMap(s=>s.values.filter((v):v is number=>v!==null)),{step,lower,upper}=niceDomain(Math.min(...all),Math.max(...all));
  if(!Number.isFinite(step)||upper-lower>12||last<=first){fallback();return;}
  const x=(i:number)=>L+(R-L)*(times[i]-first)/(last-first),y=(v:number)=>T+(B-T)*(upper*step-v)/((upper-lower)*step);
  const ns="http://www.w3.org/2000/svg",make=(tag:string,attrs:Record<string,string>)=>{const node=doc.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);return node;};
  svg.replaceChildren();svg.setAttribute("aria-label","ADAA Core and aligned USD market references");
  for(let k=lower;k<=upper;k++){const v=k*step,yy=y(v);svg.append(make("line",{x1:String(L),x2:String(R),y1:String(yy),y2:String(yy),class:"chart-grid"}));addText(svg,L-5,yy+4,v.toFixed(step<.1?2:1)+"×","#667085","end");}
  for(const t of calendarIndices(dates,W<520?3:6))addText(svg,x(t.i),H-5,t.label,"#667085",t.i===0?"start":t.i===dates.length-1?"end":"middle");
  const styles=["line-unhedged","line-6040","line-kr"],colors=["#0f766e","#64748b","#ca8a04"];
  const paths=series.map((s,j)=>{const node=make("polyline",{class:"chart-line "+styles[j],points:s.values.map((v,i)=>v===null?"":x(i).toFixed(3)+","+y(v).toFixed(3)).filter(Boolean).join(" ")});node.setAttribute("data-observations",String(s.values.filter(v=>v!==null).length));svg.append(node);return node;});
  const cursor=make("line",{y1:String(T),y2:String(B),stroke:"#7c8ea3","stroke-dasharray":"4 3","stroke-width":"1",visibility:"hidden","pointer-events":"none"});
  const dots=colors.map(fill=>make("circle",{r:"3.2",fill,stroke:"#fff","stroke-width":"1.2",visibility:"hidden","pointer-events":"none"}));
  const hit=make("rect",{x:String(L),y:String(T),width:String(R-L),height:String(B-T),fill:"transparent",class:"sq-adaa-daily-hit"});svg.append(cursor,...dots,hit);
  const focus=doc.createElement("div");focus.className="sq-adaa-daily-focus";const date=doc.createElement("strong"),values=series.map((s,j)=>{const el=doc.createElement("span");el.style.color=colors[j];el.dataset.series=String(j);return el;});focus.append(date,...values);host.after(focus);
  let index=dates.length-1;
  const show=(i:number,active:boolean)=>{index=Math.max(0,Math.min(dates.length-1,i));date.textContent=dates[index];focus.dataset.date=dates[index];const xx=String(x(index));cursor.setAttribute("x1",xx);cursor.setAttribute("x2",xx);cursor.setAttribute("visibility",active?"visible":"hidden");
   series.forEach((s,j)=>{const v=s.values[index];values[j].textContent=s.label+" "+(v===null?"—":v.toFixed(2)+"×");values[j].dataset.value=v===null?"":String(v);if(v!==null){dots[j].setAttribute("cx",xx);dots[j].setAttribute("cy",String(y(v)));}dots[j].setAttribute("visibility",active&&v!==null?"visible":"hidden");});
  };
  const inspect=(ev:PointerEvent)=>{const m=svg.getScreenCTM();if(!m)return;const point=svg.createSVGPoint();point.x=ev.clientX;point.y=ev.clientY;const px=point.matrixTransform(m.inverse()).x,target=first+(last-first)*Math.max(0,Math.min(1,(px-L)/(R-L)));let lo=0,hi=times.length-1;while(lo<hi){const mid=(lo+hi)>>1;if(times[mid]<target)lo=mid+1;else hi=mid;}if(lo>0&&target-times[lo-1]<times[lo]-target)lo--;show(lo,true);};
  hit.addEventListener("pointermove",inspect);hit.addEventListener("pointerdown",inspect);hit.addEventListener("pointerleave",ev=>{if(ev.pointerType!=="touch")show(dates.length-1,false);});
  svg.setAttribute("tabindex","0");svg.setAttribute("aria-description","Use the pointer or left and right arrow keys to inspect daily valuations.");
  svg.addEventListener("keydown",ev=>{if(!["ArrowLeft","ArrowRight","Home","End"].includes(ev.key))return;ev.preventDefault();show(ev.key==="Home"?0:ev.key==="End"?dates.length-1:index+(ev.key==="ArrowLeft"?-1:1),true);});svg.addEventListener("blur",()=>show(dates.length-1,false));
  if(!doc.getElementById("sq-adaa-daily-style")){const style=doc.createElement("style");style.id="sq-adaa-daily-style";style.textContent=".sq-adaa-daily-hit{cursor:crosshair;touch-action:pan-y}.sq-adaa-daily-focus{display:flex;flex-wrap:wrap;gap:4px 12px;align-items:center;font-size:11px;font-variant-numeric:tabular-nums;line-height:1.45;background:#f6f8fb;border:1px solid #e0e7ef;border-radius:6px;padding:7px 9px;margin-top:4px}.sq-adaa-daily-focus strong{color:#475467}.sq-adaa-daily-focus span{font-weight:600}#performance-chart svg:focus-visible{outline:1px solid #7c8ea3;outline-offset:-1px}";doc.head.append(style);}
  svg.dataset.sqDaily="ready";svg.dataset.observations=String(dates.length);
  if(note)note.textContent="Completed daily USD valuations · "+dates[0]+" to "+dates.at(-1);
  show(dates.length-1,false);
  updateAdaaDailyCaption(doc,data!);
 }).catch(fallback);
}
function updateAdaaDailyCaption(doc:Document,data?:AdaaDailyDisplay){
 const svg=doc.querySelector("#performance-chart svg[data-sq-daily='ready']"),note=doc.querySelector("#performance-table > p.note");
 if(!svg||!note||!doc.querySelector('#performance-subtabs [data-subtab="summary"].active'))return;
 const text="USD statistics use published daily valuations. Core and references retain their original initial valuation dates; current MTD is excluded.";
 if(note.textContent!==text)note.textContent=text;
}

function polishAdaaAxes(doc:Document,w:ChartWindow) {
  const svg=doc.querySelector<SVGSVGElement>('#performance-chart svg[aria-label="ADAA Core and aligned USD market references"]'),dates=w.ADAA_SNAPSHOT?.performance?.path?.map(x=>x.date);
  if(!svg||!dates||dates.length<2)return;
  if(svg.dataset.sqDaily==="ready"){updateAdaaDailyCaption(doc);return;}
  enhanceAdaaDailyChart(doc,w,svg);
  // Native V3 geometry is daily already; the legacy month-end axis must not overwrite it.
  if(w.ADAA_SNAPSHOT?.snapshot_meta?.contract_id==="ADAA_VIEW_SNAPSHOT_V3_0"||svg.dataset.sqCalendarAxis)return;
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
  // Remove the legacy unlabeled July 2026 marker, not the inspection cursor.
  svg.querySelectorAll('line[stroke-dasharray="4 4"]:not([id])').forEach(line=>line.remove());
  const cursor=svg.querySelector('line[id]');
  const leave=svg.onpointerleave;
  svg.onpointerleave=function(event){leave?.call(this,event);cursor?.setAttribute("visibility","hidden");};
  svg.addEventListener("blur",()=>cursor?.setAttribute("visibility","hidden"));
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


function refineTfaaPresentation(doc:Document,through:string,ready:boolean){
 const copy=(selector:string,from:string,to:string)=>{for(const el of doc.querySelectorAll(selector))if(el.textContent?.trim()===from)el.textContent=to;};
 copy('#overview h3','Current vs prior target','Effective vs prior target');
 copy('#overview h3','Current model states','Allocation decision states');
 copy('#overview h3','Next decision · not executed','Next target · not executed');
 copy('#state-summary th','Target count','Holdings');
 const header=doc.querySelector('#changes th:nth-child(3)');if(header?.textContent?.startsWith('Confirmed · '))header.textContent=header.textContent.replace('Confirmed · ','Effective · ');
 const change=doc.querySelector('#changes th:last-child');if(change?.textContent==='Change'){change.textContent='Change (pp)';for(const cell of doc.querySelectorAll('#changes tbody td:last-child')){const t=cell.textContent?.trim()??"";if(/^[+-]?\d+(?:\.\d+)?%$/.test(t)){const walker=doc.createTreeWalker(cell,4);let node:Node|null;while((node=walker.nextNode())!==null){if(node.textContent?.includes('%'))node.textContent=node.textContent.replace('%',' pp');}}}}
 for(const el of doc.querySelectorAll('#overview-preview > small,#states .panel > small')){
 const t=el.textContent?.trim()??"";if(!ready&&t==='NOT EXECUTED · '+through)el.textContent='Preview as of '+through+' · not executed';
 else if(ready&&/^READY · execution \d{4}-\d{2}-\d{2}$/.test(t))el.textContent=t.replace('READY · execution ','Scheduled execution: ');
 }
 copy('#performance h2','Completed calendar performance','Performance analysis');
 const note=doc.getElementById('metric-note');if(note?.textContent?.startsWith('Completed calendar-month daily marks'))note.textContent='Long-term statistics use completed calendar-month daily valuations, with 252 trading days for annualized risk and elapsed years for CAGR. '+(ready?'The completed month and YTD end at the latest finalized month-end.':'Current MTD and YTD use the latest available valuation; they are shown separately from completed performance.');
 copy('#method h3','Frozen paper evidence · 25 bp/side','Working paper results · 25 bp/side');
 const style=doc.createElement('style');style.textContent=`
 #method>.panel+.panel{margin-top:var(--tfaa-card-gap)}
 @media(min-width:1201px){#kpis{grid-template-columns:repeat(7,minmax(0,1fr))}#kpis .kpi{padding:12px 10px}#kpis .kpi strong{font-size:22px}}
 @media(max-width:570px){
 #changes table,#state-summary table,#comparison table,#annual table{width:100%;table-layout:fixed;min-width:0}
 :is(#changes,#state-summary,#comparison,#annual) :is(th,td){font-size:10.5px;white-space:normal;overflow-wrap:anywhere;padding:7px 4px;line-height:1.4}
 #changes th:first-child{width:15%}#comparison th:first-child{width:37%}#annual th:first-child{width:16%}#annual th:last-child{width:24%}
 #signals-table :is(th,td):first-child{position:sticky;left:0;background:#142333;z-index:2}#signals-table th:first-child{background:#1d3042;z-index:3}
 .nav{flex-wrap:wrap;overflow:visible}.nav button{padding:7px 9px;font-size:11px}
 }
 `;doc.head.append(style);
}

function polishTfaa(doc:Document,w:ChartWindow,through:string,completedThrough:string,ready:boolean) {
  const kpis=doc.getElementById("kpis");
  if(!kpis||!w.chart||!w.drawCharts)return false;
  const normalize=(label:string)=>label==="Calendar YTD"?"Current YTD":label==="MTD"?"Current MTD":label==="Completed calendar through"?"Completed through":label;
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
    .wrap{--tfaa-card-gap:16px}
    .page>.grid,.page>.block{margin-bottom:var(--tfaa-card-gap)}
    .page>.grid{gap:var(--tfaa-card-gap)}
    .page>.panel+.panel:not(.block){margin-top:var(--tfaa-card-gap)}
    .panel>p:last-child,.panel>.note:last-child{margin-bottom:0}
    @media(max-width:850px){.wrap{--tfaa-card-gap:12px}}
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
  refineTfaaPresentation(doc,through,ready);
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
      if(host){observer.current?.disconnect();const refresh=()=>{polishAdaaAxes(doc,w);arrangeAdaaMonthlyReturns(doc);};observer.current=new MutationObserver(refresh);observer.current.observe(host,{childList:true,subtree:true});const table=doc.getElementById("performance-table");if(table)observer.current.observe(table,{childList:true,subtree:true});refresh();}
    }else if(!polishTfaa(doc,w,through,completedThrough,ready))return;
    applied.current=doc;
    doc.documentElement.dataset.sqPortfolioReaderReady=kind;
  }
  useEffect(()=>{apply();return()=>{observer.current?.disconnect();applied.current=null;};},[src]);
  return <iframe ref={frame} src={src} title={title} loading="eager" referrerPolicy="no-referrer" onLoad={apply}/>;
}
