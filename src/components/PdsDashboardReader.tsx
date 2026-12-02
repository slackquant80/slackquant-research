"use client";

import { useEffect, useRef } from "react";

// The canonical HTML remains byte-identical. All additions below are reader-only
// projections of the tables already published in that document.
// Established pre-V2 PM workspace styles, reused from 9210bfc (presentation only).
const readerStyle = `
:root{
  --bg:#f5f7fa;--panel:#ffffff;--panel2:#f9fbfd;--text:#152033;--muted:#68758a;--line:#dfe5ec;--border:#d7dfe8;
  --nav:#071a2f;--nav2:#0d2744;--nav3:#143557;--accent:#2563eb;--accent2:#eaf2ff;--teal:#0891b2;
  --purple:#7c3aed;--gray:#64748b;--good:#16865a;--goodbg:#eaf8f1;--warn:#a56708;--warnbg:#fff7e8;
  --bad:#b33434;--badbg:#fff0f0;--soft:#eef2f6;--shadow:0 1px 2px rgba(15,23,42,.04),0 7px 24px rgba(15,23,42,.055);
  --radius:12px;
}
.app-shell{min-height:100vh;display:grid;grid-template-columns:210px minmax(0,1fr)}
.sidebar{position:sticky;top:0;height:100vh;background:linear-gradient(180deg,var(--nav),#061529 72%,#061325);color:#e7eef7;padding:18px 14px;display:flex;flex-direction:column;z-index:20}
.brand-lockup{display:flex;align-items:center;gap:10px;padding:2px 6px 18px;border-bottom:1px solid rgba(255,255,255,.08)}
.brand-mark{width:27px;height:27px;position:relative;flex:none}
.brand-mark:before,.brand-mark:after{content:"";position:absolute;inset:4px;border:1.7px solid #2f7df6;transform:rotate(45deg);border-radius:2px}
.brand-mark:after{inset:8px;border-color:#22b8cf}
.brand-name{font-weight:760;font-size:17px;letter-spacing:-.02em}
.brand-sub{font-size:9.5px;color:#91a5bc;letter-spacing:.05em;text-transform:uppercase}
.side-nav{padding-top:14px;display:flex;flex-direction:column;gap:4px}
.side-nav button{appearance:none;border:0;text-align:left;background:transparent;color:#bdc9d8;padding:10px 11px;border-radius:8px;cursor:pointer;font-size:12.5px;font-weight:610;display:flex;align-items:center;gap:10px}
.side-nav button:hover{background:rgba(255,255,255,.055);color:#fff}
.side-nav button[aria-selected=true]{background:linear-gradient(90deg,rgba(55,118,191,.34),rgba(55,118,191,.18));color:#fff;box-shadow:inset 3px 0 0 #4f9cff}
.side-bottom{margin-top:auto;border-top:1px solid rgba(255,255,255,.08);padding:13px 7px 0;color:#8094ac;font-size:10px;line-height:1.55}
.side-bottom b{display:block;color:#b9c7d8;font-size:10px;margin-bottom:2px;white-space:nowrap;letter-spacing:-.08px}
.main{min-width:0}
.wrap{max-width:1540px;margin:0 auto;padding:20px 22px 44px}
.pagehead{display:flex;justify-content:space-between;gap:18px;align-items:flex-end;margin-bottom:13px}
.pagehead h2{font-size:18px;margin:0 0 2px;letter-spacing:-.018em}
.pagehead p{margin:0;color:var(--muted);font-size:11px}
.eyebrow{font-size:9.5px;color:#708197;text-transform:uppercase;letter-spacing:.075em;font-weight:750;margin-bottom:3px}
.panel{padding:14px}
.panel-title{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:10px}
.panel-title h3{font-size:12.5px;margin:0}
.panel-title p{font-size:10px;color:var(--muted);margin:2px 0 0}
.section{margin-top:12px}
.kpi{padding:10px 11px;min-width:0}
.tablewrap{overflow:auto;border:1px solid var(--line);border-radius:9px}
.tbl{width:100%;border-collapse:collapse;background:#fff;font-size:10.5px}
.tbl th{position:sticky;top:0;background:#f8fafc;text-align:left;padding:8px 9px;border-bottom:1px solid var(--line);color:#637084;font-size:8.5px;text-transform:uppercase;letter-spacing:.045em;white-space:nowrap}
.tbl td{padding:8px 9px;border-bottom:1px solid #edf0f3;vertical-align:top}
.tbl tr:last-child td{border-bottom:0}
.tbl tbody tr:hover{background:#fbfdff}
.num{text-align:center;font-variant-numeric:tabular-nums}
.up{color:var(--good);font-weight:700}
.down{color:var(--bad);font-weight:700}
.footnote{font-size:9.5px;color:var(--muted);margin-top:8px}
/* Structural bridge from the original PM workspace to the certified V2 reader.
   No values, dates, charts, tab handlers, or downloads are taken from the old artifact. */
body{font-family:Inter,ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;font-size:14px;line-height:1.45}
.app-shell{align-items:start}
.sidebar{min-width:0}
.sidebar .brand-lockup{background:transparent;color:inherit;margin:0;max-width:none}
.sidebar .brand-name{font-size:17px}
.sidebar .brand-sub{line-height:1.35;margin:3px 0 0}
.sidebar .side-nav{max-width:none;margin:0;border:0;padding:14px 0 0;flex-wrap:nowrap}
.sidebar .side-nav button{white-space:nowrap;flex:none}
.sidebar .side-nav button:before{content:"";width:7px;height:7px;border:1.5px solid #83a7ce;border-radius:2px;flex:none}
.sidebar .side-nav button[aria-selected=true]:before{background:#83bcff;border-color:#83bcff}
.sidebar .side-bottom{overflow-wrap:anywhere}
.main>.wrap{width:100%;max-width:1540px;margin:0 auto;padding:20px 22px 44px}
.main>footer{margin:0 auto;padding:0 22px 20px;max-width:1540px;width:100%}
main h2{font-size:23px;line-height:1.17;letter-spacing:-.023em;font-weight:670;margin:0 0 12px}
main .card{background:var(--panel);border:1px solid var(--line);border-radius:var(--radius);box-shadow:var(--shadow);padding:14px;min-width:0;margin:0 0 12px}
main .card h3{font-size:13px;line-height:1.35;margin:0 0 10px;font-weight:700}
main .table-wrap{overflow:auto;border:1px solid var(--line);border-radius:9px;max-width:100%}
main table{width:100%;border-collapse:collapse;background:#fff;font-size:11px}
main th{position:sticky;top:0;background:#f8fafc;padding:8px 9px;border-bottom:1px solid var(--line);color:#637084;font-size:9px;text-transform:uppercase;letter-spacing:.025em;white-space:nowrap;text-align:center}
main td{padding:8px 9px;border-bottom:1px solid #edf0f3;vertical-align:middle;text-align:center}
main th:first-child,main td:first-child{text-align:left}
main tr:last-child td{border-bottom:0}
main tbody tr:hover{background:#fbfdff}
main td.pds-reader-positive{color:var(--good);font-weight:700}
main td.pds-reader-negative{color:var(--bad);font-weight:700}
main svg.chart{display:block;width:100%;height:auto;overflow:visible;background:transparent;border:0;box-shadow:none}
main .legend{margin:7px 0 0;font-size:10px;gap:12px}
main .kpi{background:var(--panel);border:1px solid var(--line);border-radius:var(--radius);box-shadow:var(--shadow);padding:10px 11px;min-width:0}
main .kpi span{font-size:10px;color:var(--muted)}
main .kpi b{font-size:19px;font-weight:760}
.pds-reader-core{display:grid;grid-template-columns:minmax(0,1fr);gap:12px;min-width:0}
.pds-reader-core[hidden]{display:none!important}
.pds-reader-core>.card,.pds-reader-core>h2{margin:0}
.pds-reader-core .pds-reader-duplicate-clock{display:none}
.pds-reader-core .pagehead{margin:0}
.pds-reader-core .pagehead h2{font-size:23px;margin:0}
.pds-reader-core .pds-reader-summary{grid-template-columns:repeat(3,minmax(0,1fr));margin:0}
.pds-reader-summary .kpi{border-top:2px solid #3b82f6}
.pds-reader-core .pds-reader-overview #overview{min-width:0}
.pds-reader-core .pds-reader-overview .table-wrap{max-height:none}
.pds-reader-overview #overview th,.pds-reader-overview #overview td{padding:7px 6px}
.pds-reader-overview #overview th:first-child,.pds-reader-overview #overview td:first-child{font-weight:700;white-space:normal;min-width:136px}
.pds-reader-overview #overview th{white-space:normal;line-height:1.25}
.pds-reader-monitor-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px;align-items:start;min-width:0}
.pds-reader-monitor-grid>.card{margin:0;min-width:0}
.pds-reader-weights .table-wrap,.pds-reader-recent .table-wrap{max-height:none}
.pds-reader-weights .table-wrap+.table-wrap{margin-top:10px}
.pds-reader-weights .table-wrap th,.pds-reader-weights .table-wrap td,.pds-reader-recent table th,.pds-reader-recent table td{padding:6px 8px}
.pds-reader-context{font-size:10px;color:var(--muted);line-height:1.5;margin:8px 0 0}
.pds-reader-architecture .flow{margin:0 0 10px}
.pds-reader-exposure{margin:4px 0 12px}
.pds-reader-exposure-row{margin-bottom:8px}
.pds-reader-exposure-row>strong{display:block;font-size:10px;margin:0 0 4px;color:var(--muted)}
.pds-reader-exposure-bar{display:flex;gap:1px;background:var(--soft);height:12px;overflow:hidden;border-radius:4px}
.pds-reader-exposure-bar>span{display:block;min-width:0}
.pds-reader-exposure-legend{display:flex;flex-wrap:wrap;gap:5px 12px;font-size:10px;color:var(--muted)}
.pds-reader-exposure-legend span{display:inline-flex;align-items:center;gap:4px}
.pds-reader-exposure-legend i{display:inline-block;width:8px;height:8px;border-radius:2px}
@media(max-width:1180px){.app-shell{grid-template-columns:175px minmax(0,1fr)}.pds-reader-monitor-grid{grid-template-columns:1fr}}
@media(max-width:820px){.app-shell{display:block}.sidebar{height:auto;position:static;padding:11px 12px}.sidebar .brand-lockup{padding:0 2px 10px}.sidebar .side-nav{flex-direction:row;overflow:auto;padding-top:9px}.sidebar .side-nav button{padding:8px 9px}.sidebar .side-bottom{display:none}.main>.wrap{padding:14px 12px 34px}.pagehead{align-items:flex-start;flex-direction:column}.main .card{padding:12px}}
svg.chart .pds-axis-grid{stroke:var(--line);stroke-width:.7;stroke-dasharray:3 3}
svg.chart .pds-axis-tick{fill:var(--muted);font-size:10px}
@media(max-width:520px){.pds-reader-core .pds-reader-summary{grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}.pds-reader-summary .kpi{padding:9px 7px}.pds-reader-summary .kpi b{font-size:15px}.pds-reader-summary .kpi span{font-size:9px}.pds-reader-overview #overview{min-width:660px}.main>.wrap{padding:12px 10px 24px}svg.chart .pds-axis-tick{font-size:15px}svg.chart .pds-year-secondary{display:none}}
@media(max-width:350px){.pds-reader-core .pds-reader-summary{grid-template-columns:repeat(2,minmax(0,1fr))}}
`;

function cellText(cell: HTMLTableCellElement | undefined): string {
  return cell?.textContent?.trim() ?? "";
}
function tableHeaders(table: HTMLTableElement): string[] {
  return Array.from(table.tHead?.rows[0]?.cells ?? []).map(cellText);
}
function findKpi(doc: Document, panel: string, label: string): HTMLElement | undefined {
  return Array.from(doc.querySelectorAll<HTMLElement>(`${panel} .kpi`)).find(
    kpi => kpi.querySelector("span")?.textContent?.trim() === label
  );
}
function addMonitoringSummary(doc: Document, panel: HTMLElement, overview: HTMLElement) {
  const sources = [
    ["#panel-1", "Effective state", "Adaptive state"],
    ["#panel-1", "Effective risk budget", "Adaptive risk budget"],
    ["#panel-3", "Effective hedge target", "FX hedge target"],
  ];
  const values = sources.map(([id, source, label]) => ({
    label, value: findKpi(doc, id, source)?.querySelector("b")?.textContent?.trim()
  }));
  if (!values.every(v => v.value)) return;
  const row = doc.createElement("div");
  row.className = "kpis pds-reader-summary";
  for (const { label, value } of values) {
    const kpi = doc.createElement("div");
    kpi.className = "kpi";
    const span = doc.createElement("span");
    span.textContent = label;
    const b = doc.createElement("b");
    b.textContent = value ?? "";
    kpi.append(span, b);
    row.append(kpi);
  }
  panel.insertBefore(row, overview);
}

function addRiskColumns(doc: Document) {
  const overview = doc.querySelector<HTMLTableElement>("#overview");
  const native = doc.querySelector<HTMLTableElement>("#native-metrics");
  if (!overview?.tHead || !overview.tBodies[0] || !native?.tHead || !native.tBodies[0]) return;
  const expected = ["Portfolio", "Current MTD", "Completed YTD", "YTD from", "Latest completed month", "CAGR", "MDD"];
  if (tableHeaders(overview).join("|") !== expected.join("|")) return;
  const columns = tableHeaders(native);
  const requested = ["From", "Volatility", "Sharpe", "Calmar"];
  const indices = requested.map(label => columns.indexOf(label));
  if (columns[0] !== "Portfolio" || indices.some(index => index < 0)) return;
  const byName = new Map(Array.from(native.tBodies[0].rows).map(r => [cellText(r.cells[0]), r]));
  const rows = Array.from(overview.tBodies[0].rows);
  // Only exact portfolio identities are eligible; never mix common-period and
  // individual-history statistics or infer a missing value.
  if (!rows.every(r => {
    const match = byName.get(cellText(r.cells[0]));
    return match && indices.every(index => !!cellText(match.cells[index]));
  })) return;
  for (const label of ["History from", "Volatility", "Sharpe", "Calmar"]) {
    const th = doc.createElement("th");
    th.scope = "col";
    th.textContent = label;
    overview.tHead.rows[0].append(th);
  }
  for (const row of rows) {
    const match = byName.get(cellText(row.cells[0]))!;
    for (const index of indices) row.append(match.cells[index].cloneNode(true));
  }
  const note = doc.createElement("p");
  note.className = "pds-reader-context";
  note.textContent = "Statistics use each portfolio's completed history. See Performance for identical-period comparisons. MTD is measured from the previous calendar month-end close.";
  overview.closest("article")?.append(note);
}

// Calendar YTD is the return from the prior year's final close, including
// the current month's available mark. Do not expose the first return date
// as a valuation baseline.
function restoreCalendarYtd(doc: Document) {
  const table=doc.querySelector<HTMLTableElement>("#overview");
  if(!table?.tHead?.rows[0]||!table.tBodies[0])return;
  const headers=tableHeaders(table), yi=headers.indexOf("Completed YTD"), di=headers.indexOf("YTD from");
  if(yi<0||di<0)return;
  type Daily = {date:string;wealth:number};
  type Series = {completed_daily?:Daily[];current_mtd?:number|null;current_through?:string;end?:string};
  const data=(doc.defaultView as unknown as {PDL_DATA?:{meta?:{portfolio_version_lineage?:{market_through?:string}};cockpit?:{full?:Record<string,Series>}}})?.PDL_DATA;
  const keys:Record<string,string>={"PDS Core · USD":"CORE_USD","PDS Adaptive · USD":"ADAPTIVE_USD","Core + Dynamic FX · KRW":"CORE_DYNAMIC_KRW","Adaptive + Dynamic FX · KRW":"ADAPTIVE_DYNAMIC_KRW"};
  const market=data?.meta?.portfolio_version_lineage?.market_through;
  const rows=Array.from(table.tBodies[0].rows);
  if(!market||!/^\d{4}-\d{2}-\d{2}$/.test(market)||!rows.every(row=>keys[cellText(row.cells[0])]))return;
  const outcomes=rows.map(row=>{
    const series=data?.cockpit?.full?.[keys[cellText(row.cells[0])]];
    const daily=series?.completed_daily??[],last=daily[daily.length-1];
    if(!series||!last||last.date!==series.end||last.date>market||!Number.isFinite(last.wealth)||last.wealth<=0)return null;
    const through=series.current_through;
    const nextMonth=new Date(Date.UTC(Number(last.date.slice(0,4)),Number(last.date.slice(5,7)),1)).toISOString().slice(0,7);
    const hasMtd=typeof through==="string"&&through<=market&&through.slice(0,7)===nextMonth&&typeof series.current_mtd==="number"&&Number.isFinite(series.current_mtd)&&series.current_mtd>-1;
    const date=hasMtd?through:last.date;
    const priorYear=String(Number(date.slice(0,4))-1);
    const base=[...daily].reverse().find(p=>p.date.startsWith(priorYear+"-12-"));
    if(!base||base.date<priorYear+"-12-28"||!Number.isFinite(base.wealth)||base.wealth<=0||last.date<base.date)return null;
    return {value:last.wealth/base.wealth*(hasMtd?1+series.current_mtd!:1)-1,date,base:base.date,hasMtd};
  });
  table.tHead.rows[0].cells[yi].textContent="Current YTD";
  table.tHead.rows[0].deleteCell(di);
  const valid=outcomes.filter((x):x is NonNullable<typeof x>=>x!==null);
  const dates=[...new Set(valid.map(x=>x.date))];
  rows.forEach((row,i)=>{
    const value=outcomes[i],cell=row.cells[yi];
    cell.textContent=value===null?"—":(100*value.value).toFixed(2)+"%";
    cell.dataset.raw=cell.textContent;
    if(value){
      cell.title=value.base+" → "+value.date+(value.hasMtd?" · includes current MTD":" · completed valuation");
      if(dates.length>1){const detail=doc.createElement("small");detail.style.display="block";detail.textContent=value.date;cell.append(detail);}
    }
    row.deleteCell(di);
  });
  const note=doc.createElement("p");
  note.className="pds-reader-context";
  note.textContent="Current YTD: prior year-end close to "+(dates.length===1?dates[0]:"each latest valid valuation")+". "+(valid.length&&valid.every(x=>x.hasMtd)?"Includes current MTD.":"Includes current MTD when available; otherwise uses the latest completed valuation.")+" Completed performance excludes current MTD.";
  table.closest("article")?.append(note);
}

function recentReturns(doc: Document): HTMLElement | null {
  const source = doc.querySelector<HTMLTableElement>("#monthly");
  if (!source?.tHead || !source.tBodies[0]) return null;
  const labels = ["Holding month", "PDS Core · USD", "PDS Adaptive · USD", "Core + Dynamic FX · KRW", "Adaptive + Dynamic FX · KRW"];
  const headers = tableHeaders(source);
  const indices = labels.map(label => headers.indexOf(label));
  if (indices.some(i => i < 0)) return null;
  const rows = Array.from(source.tBodies[0].rows);
  if (rows.length < 12 || !rows.every(r => /^\d{4}-\d{2}$/.test(cellText(r.cells[indices[0]])))) return null;
  const selected = rows.slice().sort((a, b) => cellText(b.cells[indices[0]]).localeCompare(cellText(a.cells[indices[0]]))).slice(0, 12);
  if (new Set(selected.map(r => cellText(r.cells[indices[0]]))).size !== 12) return null;
  const card = doc.createElement("article");
  card.className = "card pds-reader-recent";
  const title = doc.createElement("h3");
  title.textContent = "Recent 12-month returns";
  const wrap = doc.createElement("div");
  wrap.className = "table-wrap";
  const table = doc.createElement("table");
  table.setAttribute("aria-label", "Recent 12 completed monthly portfolio returns");
  const head = table.createTHead().insertRow();
  const short = ["Month", "Core USD", "Adaptive USD", "Core + FX KRW", "Adaptive + FX KRW"];
  for (let i = 0; i < labels.length; i++) {
    const th = doc.createElement("th");
    th.scope = "col";
    th.textContent = short[i];
    th.title = labels[i];
    head.append(th);
  }
  const body = table.createTBody();
  for (const row of selected) {
    const tr = body.insertRow();
    for (const index of indices) tr.append(row.cells[index].cloneNode(true));
  }
  wrap.append(table);
  card.append(title, wrap);
  const note = doc.createElement("p");
  note.className = "pds-reader-context";
  note.textContent = "Latest 12 completed holding months; current MTD excluded. Full history and monitoring blends are in Performance.";
  card.append(note);
  return card;
}

function addExposureBars(doc: Document, weights: HTMLElement) {
  const table = doc.querySelector<HTMLTableElement>("#core-groups");
  if (!table?.tBodies[0] || tableHeaders(table).join("|") !== "Asset class|Core drift|Adaptive drift") return;
  const palette: Record<string, string> = {"Cash":"#a9b8c9","Equity":"#315e88","Fixed Income":"#668f9c","Real Assets":"#c89b61"};
  const rows = Array.from(table.tBodies[0].rows).map(row => ({
    label: cellText(row.cells[0]),
    core: cellText(row.cells[1]),
    adaptive: cellText(row.cells[2]),
  }));
  if (!rows.length || !rows.every(r => palette[r.label] && /^\d+(?:\.\d+)?%$/.test(r.core) && /^\d+(?:\.\d+)?%$/.test(r.adaptive))) return;
  const wrap = doc.createElement("div");
  wrap.className = "pds-reader-exposure";
  const variants: { label: string; key: "core" | "adaptive" }[] =
    rows.every(r => r.core === r.adaptive) ? [{label: "Core and Adaptive · current allocation", key:"core"}] :
      [{label:"Core · current allocation",key:"core"},{label:"Adaptive · current allocation",key:"adaptive"}];
  for (const variant of variants) {
    const total = rows.reduce((sum, r) => sum + Number.parseFloat(r[variant.key]), 0);
    if (Math.abs(total - 100) > .1) return;
    const line = doc.createElement("div");
    line.className = "pds-reader-exposure-row";
    const heading = doc.createElement("strong");
    heading.textContent = variant.label;
    const bar = doc.createElement("div");
    bar.className = "pds-reader-exposure-bar";
    bar.setAttribute("role", "img");
    bar.setAttribute("aria-label", rows.map(r => `${r.label} ${r[variant.key]}`).join(", "));
    for (const r of rows) {
      const value = Number.parseFloat(r[variant.key]);
      if (!value) continue;
      const span = doc.createElement("span");
      span.style.flexGrow = String(value);
      span.style.flexBasis = "0";
      span.style.backgroundColor = palette[r.label];
      span.title = `${r.label}: ${r[variant.key]}`;
      bar.append(span);
    }
    line.append(heading, bar);
    wrap.append(line);
  }
  const legend = doc.createElement("div");
  legend.className = "pds-reader-exposure-legend";
  for (const row of rows) {
    const item = doc.createElement("span");
    const swatch = doc.createElement("i");
    swatch.style.backgroundColor = palette[row.label];
    item.append(swatch, doc.createTextNode(row.label));
    legend.append(item);
  }
  wrap.append(legend);
  const groupWrap = table.closest(".table-wrap");
  const bookWrap = doc.getElementById("core-book")?.closest(".table-wrap");
  if (groupWrap && bookWrap) {
    weights.insertBefore(wrap, bookWrap);
    weights.insertBefore(groupWrap, bookWrap);
  }
}

// Add readable ticks to the existing certified wealth SVG. The original
// source series and legend are retained; only display coordinates are rescaled.
function restoreWealthAxes(doc: Document, card: HTMLElement) {
  const svg = card.querySelector<SVGSVGElement>('svg[aria-label="wealth on identical daily dates"]');
  if (!svg || svg.getAttribute("viewBox") !== "0 0 790 240" ||
      svg.querySelector("path")?.getAttribute("d") !== "M72 37V205H762") return;
  type Point = { date: string; wealth: number };
  type CommonSeries = { completed_daily?: Point[] };
  const source = (doc.defaultView as unknown as { PDL_DATA?: { cockpit?: { common?: Record<string, CommonSeries> } } })?.PDL_DATA?.cockpit?.common;
  const keys = ["CORE_USD", "ADAPTIVE_USD", "CORE_DYNAMIC_KRW", "ADAPTIVE_DYNAMIC_KRW"];
  const rows = keys.map(key => source?.[key]?.completed_daily);
  const paths = Array.from(svg.querySelectorAll("polyline"));
  const first = rows[0];
  if (!first || first.length < 2 || paths.length !== keys.length ||
      !rows.every((series, i) => series?.length === first.length &&
        paths[i].getAttribute("points")?.trim().split(/\s+/).length === first.length &&
        series.every((point, j) => point.date === first[j].date && Number.isFinite(point.wealth)))) return;
  const values = rows.flatMap(series => series!.map(point => point.wealth));
  const lo = Math.min(...values), hi = Math.max(...values);
  const text = Array.from(svg.querySelectorAll("text"));
  if (!(hi > lo) || text.length !== 4 || text[0].textContent !== hi.toFixed(2) ||
      text[1].textContent !== lo.toFixed(2) || text[2].textContent !== first[0].date ||
      text[3].textContent !== first[first.length - 1].date) return;
  // Verify actual source-path coordinates, not just matching endpoint labels.
  for (let i = 0; i < rows.length; i++) {
    const coords = paths[i].getAttribute("points")!.trim().split(/\s+/);
    if (!rows[i]!.every((point, j) => {
      const [x, y] = coords[j].split(",").map(Number);
      return Math.abs(x - (72 + 690 * j / (first.length - 1))) < .02 &&
        Math.abs(y - (205 - 168 * (point.wealth - lo) / (hi - lo))) < .02;
    })) return;
  }
  const ns = "http://www.w3.org/2000/svg";
  const tick = (x: number, y: number, label: string, anchor: string, secondary = false) => {
    const node = doc.createElementNS(ns, "text");
    node.setAttribute("x", String(x)); node.setAttribute("y", String(y));
    node.setAttribute("text-anchor", anchor);
    node.setAttribute("class", "pds-axis-tick" + (secondary ? " pds-year-secondary" : ""));
    node.textContent = label;
    svg.append(node);
  };
  // Use a rounded axis domain and a single linear mapping for ticks and data.
  const rough = (hi - lo) / 5;
  const mag = 10 ** Math.floor(Math.log10(rough));
  const step = ([1, 2, 2.5, 5, 10].find(n => n * mag >= rough) ?? 10) * mag;
  const lower = Math.floor(lo / step + 1e-10);
  const upper = Math.ceil(hi / step - 1e-10);
  const axisLo = lower * step, axisHi = upper * step;
  if (!(axisHi > axisLo) || !Number.isFinite(step) || upper - lower > 10) return;
  const yFor = (v: number) => 205 - 168 * (v - axisLo) / (axisHi - axisLo);
  const decimals = Math.min(6, Math.max(1, Math.ceil(-Math.log10(step)) + (Math.abs(step / mag - 2.5) < 1e-9 ? 1 : 0)));
  // Replot only the SVG coordinates; the certified wealth series stays unchanged.
  for (let i = 0; i < rows.length; i++) {
    paths[i].setAttribute("points", rows[i]!.map((point, j) =>
      (72 + 690 * j / (first.length - 1)).toFixed(3) + "," + yFor(point.wealth).toFixed(3)).join(" "));
  }
  text[0].remove(); text[1].remove();
  for (let k = lower; k <= upper; k++) {
    const v = k * step, y = yFor(v);
    const line = doc.createElementNS(ns, "line");
    for (const [key, value] of Object.entries({ x1:72, x2:762, y1:y, y2:y })) line.setAttribute(key, String(value));
    line.setAttribute("class", "pds-axis-grid");
    svg.insertBefore(line, paths[0]);
    tick(66, y + 3, v.toFixed(decimals) + "x", "end");
  }
  for (let i = 1; i < first.length; i++) {
    const year = first[i].date.slice(0, 4);
    if (year === first[i-1].date.slice(0, 4)) continue;
    const x = 72 + 690 * i / (first.length - 1);
    if (x < 135 || x > 700) continue;
    tick(x, 227, year, "middle", Number(year) % 2 === 1);
  }
  text.slice(2).forEach(node => node.classList.add("pds-axis-tick"));
}

function restoreWorkspace(doc: Document) {
  const header = doc.querySelector<HTMLElement>("body > header");
  const status = doc.querySelector<HTMLElement>("body > .status");
  const nav = doc.querySelector<HTMLElement>("body > nav[role=tablist]");
  const main = doc.querySelector<HTMLElement>("body > main");
  const footer = doc.querySelector<HTMLElement>("body > footer");
  if (!header || !status || !nav || !main || !footer || doc.querySelector(".app-shell")) return;
  const shell = doc.createElement("div");
  shell.className = "app-shell";
  const sidebar = doc.createElement("aside");
  sidebar.className = "sidebar";
  const brand = doc.createElement("div");
  brand.className = "brand-lockup";
  const mark = doc.createElement("span");
  mark.className = "brand-mark";
  mark.setAttribute("aria-hidden", "true");
  const text = doc.createElement("div");
  const name = doc.createElement("div");
  name.className = "brand-name";
  name.textContent = "SlackQuant";
  const sub = doc.createElement("div");
  sub.className = "brand-sub";
  sub.textContent = "Portfolio Decision System";
  text.append(name, sub);
  brand.append(mark, text);
  nav.classList.add("side-nav");
  const bottom = doc.createElement("div");
  bottom.className = "side-bottom";
  bottom.textContent = status.textContent?.trim() ?? "";
  sidebar.append(brand, nav, bottom);
  const workspace = doc.createElement("div");
  workspace.className = "main";
  main.classList.add("wrap");
  workspace.append(main, footer);
  shell.append(sidebar, workspace);
  doc.body.prepend(shell);
  header.remove();
  status.remove();
  // Preserve the original native button elements and their event handlers.
  nav.addEventListener("click", event => {
    const target = event.target;
    if (target instanceof doc.defaultView!.Element && target.closest("[role=tab]")) doc.defaultView?.scrollTo(0, 0);
  });
}

function arrangeCore(doc: Document) {
  const panel = doc.querySelector<HTMLElement>('#panel-0[role="tabpanel"]');
  if (!panel || panel.classList.contains("pds-reader-core")) return;
  const cards = Array.from(panel.querySelectorAll<HTMLElement>(":scope > article.card"));
  const named = (title: string) => cards.find(card => card.querySelector("h3")?.textContent?.trim() === title);
  const overview = doc.getElementById("overview")?.closest<HTMLElement>("article.card");
  const weights = doc.getElementById("core-book")?.closest<HTMLElement>("article.card");
  const wealth = named("Common-period wealth");
  const next = cards.find(card => card.querySelector("h3")?.textContent?.startsWith("Next targets"));
  const architecture = named("Strategy architecture");
  const flow = panel.querySelector<HTMLElement>(":scope > .flow");
  if (!overview || !weights || !wealth || !next || !architecture || !flow) return;
  panel.classList.add("pds-reader-core");
  overview.classList.add("pds-reader-overview");
  weights.classList.add("pds-reader-weights");
  architecture.classList.add("pds-reader-architecture");
  architecture.insertBefore(flow, architecture.querySelector("h3")?.nextSibling ?? null);
  addRiskColumns(doc);
  restoreCalendarYtd(doc);
  addExposureBars(doc, weights);
  restoreWealthAxes(doc, wealth);
  const heading = panel.querySelector<HTMLElement>(":scope > h2");
  if (heading) {
    const head = doc.createElement("div");
    head.className = "pagehead cockpit-head";
    const headingGroup = doc.createElement("div");
    const eyebrow = doc.createElement("div");
    eyebrow.className = "eyebrow";
    eyebrow.textContent = "PDS · Portfolio monitoring";
    heading.textContent = "PM Cockpit";
    heading.before(head);
    headingGroup.append(eyebrow, heading);
    head.append(headingGroup);
  }
  const monitor = doc.createElement("div");
  monitor.className = "pds-reader-monitor-grid";
  const recent = recentReturns(doc);
  monitor.append(weights);
  if (recent) monitor.append(recent);
  panel.append(overview, wealth, monitor, next, architecture);
  addMonitoringSummary(doc, panel, overview);
  const clock = panel.querySelector(":scope > p.muted");
  if (clock?.textContent?.startsWith("Effective signal ") &&
      clock.textContent.includes(" · market through ") &&
      clock.textContent.includes(" · completed through ")) {
    clock.classList.add("pds-reader-duplicate-clock");
  }
}

function markReturnCells(doc: Document) {
  const tables = ["#overview", "#trailing", "#annual", "#monthly", "#reference-annual", "#reference-monthly", ".pds-reader-recent table"];
  for (const selector of tables) {
    const table = doc.querySelector<HTMLTableElement>(selector);
    if (!table) continue;
    const headers = tableHeaders(table);
    for (const row of Array.from(table.tBodies[0]?.rows ?? [])) {
      for (let i = 1; i < row.cells.length; i++) {
        if (selector === "#overview" && !["Current MTD", "Current YTD", "Completed YTD", "Latest completed month", "CAGR", "MDD"].includes(headers[i])) continue;
        const value = cellText(row.cells[i]);
        if (!/^[+-]?\d+(?:\.\d+)?%/.test(value)) continue;
        const n = Number.parseFloat(value);
        if (n > 0) row.cells[i].classList.add("pds-reader-positive");
        if (n < 0) row.cells[i].classList.add("pds-reader-negative");
      }
    }
  }
}

export function PdsDashboardReader({ src, title }: { src: string; title: string }) {
  const frame = useRef<HTMLIFrameElement>(null);
  function applyReaderStyle() {
    const doc = frame.current?.contentDocument;
    if (!doc?.head || doc.getElementById("pds-reader-style")) return;
    if (!doc.querySelector('#panel-0[role="tabpanel"]')) return;
    const style = doc.createElement("style");
    style.id = "pds-reader-style";
    style.textContent = readerStyle;
    doc.head.appendChild(style);
    restoreWorkspace(doc);
    arrangeCore(doc);
    markReturnCells(doc);
  }
  useEffect(applyReaderStyle, [src]);
  return <iframe ref={frame} src={src} title={title} onLoad={applyReaderStyle} />;
}
