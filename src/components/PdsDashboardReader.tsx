"use client";

import { useEffect, useRef } from "react";

// The canonical HTML remains byte-identical. All additions below are reader-only
// projections of the tables already published in that document.
const readerStyle = `
:root{--reader-ink:#152337;--reader-muted:#637389;--reader-line:#dbe3ec;--reader-navy:#0b2037;--reader-accent:#24629a}
body{background:#f3f6fa;color:var(--reader-ink);font:13px/1.5 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
header{background:var(--reader-navy);padding:14px 18px}
header h1{font-size:19px;font-weight:750;letter-spacing:-.025em}
header p{font-size:11px;margin:4px 0 0}
.status{background:#e9eff6;color:#455c73;border-color:var(--reader-line);padding:6px 12px;font-size:11px}
nav{position:sticky;top:0;z-index:20;background:#f3f6fa;gap:5px;padding:9px 12px}
nav button{font-weight:650;border-radius:6px;white-space:nowrap;padding:8px 12px}
nav button[aria-selected=true]{background:#1e4569;border-color:#1e4569}
main{max-width:1540px;padding:18px 20px 28px;min-width:0;width:100%}
h2{color:var(--reader-ink);letter-spacing:-.025em;font-size:23px;line-height:1.2;margin:0 0 14px}
h3{color:var(--reader-ink);font-weight:700;font-size:14px;line-height:1.35;margin:0 0 10px}
.card{border:1px solid var(--reader-line);border-radius:8px;padding:14px 15px;box-shadow:0 2px 7px #102a4307;margin-bottom:14px}
.kpis{gap:10px;margin:0 0 14px}
.kpi{padding:11px 14px;border-color:var(--reader-line);border-radius:7px}
.kpi b{font-size:21px;letter-spacing:-.025em;font-variant-numeric:tabular-nums}
.kpi span{font-size:11px}
.node{border-color:var(--reader-line);padding:11px;background:#f8fafc;font-size:12px}
.node.focus{background:#eaf1fa;border-color:#98b2cf}
th{background:#edf2f7;color:#46586d;font-weight:650;font-size:11px}
td{font-size:12px}
th,td{padding:7px 10px;text-align:center}
th:first-child,td:first-child{text-align:left}
tbody tr:nth-child(even){background:#f8fafc}
tbody tr:hover{background:#eaf2fa}
td.pds-reader-positive{color:#16764f;font-weight:650}
td.pds-reader-negative{color:#a83232;font-weight:650}
.table-wrap{border-color:var(--reader-line);border-radius:5px}
.chart{margin-top:6px}
.pds-reader-core{display:grid;grid-template-columns:minmax(0,1fr);gap:13px}
.pds-reader-core[hidden]{display:none!important}
.pds-reader-core>.card,.pds-reader-core>h2,.pds-reader-core>p{margin:0;min-width:0}
.pds-reader-core .pds-reader-duplicate-clock{display:none}
.pds-reader-core .pds-reader-overview .table-wrap{max-height:none}
.pds-reader-core .pds-reader-overview #overview{min-width:990px}
.pds-reader-overview #overview th,.pds-reader-overview #overview td{padding:8px 9px}
.pds-reader-core .pds-reader-summary{grid-template-columns:repeat(3,minmax(0,1fr));margin:0}
.pds-reader-monitor-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:13px;align-items:start;min-width:0}
.pds-reader-monitor-grid>.card,.pds-reader-monitor-column>.card{margin:0;min-width:0}
.pds-reader-monitor-column{display:grid;gap:13px;min-width:0}
.pds-reader-weights .table-wrap{max-height:none}
.pds-reader-weights .table-wrap+.table-wrap{margin-top:12px}
.pds-reader-weights .table-wrap th,.pds-reader-weights .table-wrap td{padding:6px 8px}
.pds-reader-recent .table-wrap{max-height:none}
.pds-reader-recent table th,.pds-reader-recent table td{padding:6px 8px}
.pds-reader-context{font-size:11px;color:var(--reader-muted);line-height:1.5;margin:8px 0 0}
.pds-reader-architecture .flow{margin-bottom:10px}
.pds-reader-exposure{margin:4px 0 12px}
.pds-reader-exposure-row{margin-bottom:8px}
.pds-reader-exposure-row>strong{display:block;font-size:11px;margin:0 0 4px;color:var(--reader-muted)}
.pds-reader-exposure-bar{display:flex;gap:1px;background:#e9eef4;height:10px;overflow:hidden;border-radius:3px}
.pds-reader-exposure-bar>span{display:block;min-width:0}
.pds-reader-exposure-legend{display:flex;flex-wrap:wrap;gap:5px 12px;font-size:10px;color:var(--reader-muted)}
.pds-reader-exposure-legend span{display:inline-flex;align-items:center;gap:4px}
.pds-reader-exposure-legend i{display:inline-block;width:8px;height:8px;border-radius:2px}
@media(min-width:1000px){
 body{display:grid;grid-template-columns:188px minmax(0,1fr);grid-template-rows:auto auto 1fr auto;min-height:100vh;background:linear-gradient(90deg,var(--reader-navy) 0 188px,#f3f6fa 188px)}
 body>header{grid-column:1;grid-row:1;padding:20px 16px 14px;border-bottom:1px solid #ffffff20}
 body>header h1{font-size:18px}
 body>header p{color:#b4c6d8;line-height:1.5}
 body>.status{grid-column:1;grid-row:2;background:var(--reader-navy);color:#b4c6d8;border:0;text-align:left;padding:10px 16px;font-size:10px}
 body>nav{grid-column:1;grid-row:3;align-self:start;position:sticky;top:10px;width:100%;background:var(--reader-navy);border:0;padding:8px 10px;flex-direction:column;flex-wrap:nowrap}
 body>nav button{background:transparent;color:#c5d2df;text-align:left;border:0;white-space:normal;padding:11px 12px;font-size:12.5px}
 body>nav button:hover{background:#183952;color:#fff}
 body>nav button[aria-selected=true]{background:#21486c;color:#fff;box-shadow:inset 3px 0 #8cb9eb}
 body>main{grid-column:2;grid-row:1/4;padding:21px 22px 28px}
 body>footer{grid-column:2;grid-row:4;width:100%;max-width:1540px;padding:12px 22px}
}
@media(min-width:1260px){.pds-reader-monitor-grid{grid-template-columns:minmax(0,.92fr) minmax(0,1.08fr)}}
@media(max-width:999px){nav{overflow-x:auto;flex-wrap:nowrap}nav button{flex:0 0 auto}}
@media(max-width:760px){
 main{padding:12px 10px 24px}
 header{padding:11px 12px}
 header h1{font-size:17px}
 .card{padding:12px 10px}
 .kpi b{font-size:18px}
 .pds-reader-core{gap:10px}
 .pds-reader-core .pds-reader-summary{grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
 .pds-reader-summary .kpi{padding:8px;min-width:0}
 .pds-reader-summary .kpi b{font-size:15px}
}
@media(max-width:370px){.pds-reader-core .pds-reader-summary{grid-template-columns:1fr}}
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
  addExposureBars(doc, weights);
  const monitor = doc.createElement("div");
  monitor.className = "pds-reader-monitor-grid";
  const right = doc.createElement("div");
  right.className = "pds-reader-monitor-column";
  right.append(wealth);
  const recent = recentReturns(doc);
  if (recent) right.append(recent);
  monitor.append(weights, right);
  panel.append(overview, monitor, next, architecture);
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
        if (selector === "#overview" && !["Current MTD", "Completed YTD", "Latest completed month", "CAGR", "MDD"].includes(headers[i])) continue;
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
    arrangeCore(doc);
    markReturnCells(doc);
  }
  useEffect(applyReaderStyle, [src]);
  return <iframe ref={frame} src={src} title={title} onLoad={applyReaderStyle} />;
}
