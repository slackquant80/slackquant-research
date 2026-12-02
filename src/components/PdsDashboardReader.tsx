"use client";

import { useEffect, useRef } from "react";

// Presentation only. The certified source document, model values, tables,
// charts, downloads and navigation remain the publication authority.
const readerStyle = `
body{background:#f5f7fa;color:#152033;font:13px/1.45 system-ui,sans-serif}
header{background:#071a2f;padding:13px 18px}
header h1{font-size:19px;font-weight:750;letter-spacing:-.025em}
header p{font-size:11px;margin:3px 0 0}
.status{background:#eaf0f7;color:#496073;border-color:#d9e3ee;padding:6px 12px;font-size:11px}
nav{position:sticky;top:0;z-index:20;background:#f5f7fa;gap:5px;padding:9px 12px}
nav button{font-weight:650;border-radius:7px;white-space:nowrap;padding:8px 11px}
nav button[aria-selected=true]{background:#173d61;border-color:#173d61}
main{max-width:1540px;padding:15px 18px 28px;min-width:0;width:100%}
h2{color:#173d61;letter-spacing:-.02em;font-size:19px;margin:0 0 10px}
h3{color:#173d61;font-weight:700;font-size:13px;margin:0 0 9px}
.card{border:1px solid #dfe5ec;border-radius:10px;padding:13px 14px;box-shadow:0 1px 2px #0f172a0a,0 5px 18px #0f172a08;margin-bottom:12px}
.kpis{gap:9px;margin:10px 0 12px}
.kpi{padding:10px 12px;border-color:#dfe5ec}
.kpi b{font-size:20px;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.kpi span{font-size:11px}
.node{border-color:#d6e1eb;padding:11px;background:#f9fbfd;font-size:12px}
.node.focus{background:#eaf2ff;border-color:#8fafd2}
th{background:#f0f4f8;color:#475569;font-weight:650;font-size:11px}
td{font-size:12px}
th,td{padding:7px 9px;text-align:center}
th:first-child,td:first-child{text-align:left}
tbody tr:nth-child(even){background:#f8fafc}
tbody tr:hover{background:#edf4fb}
.table-wrap{border-color:#dfe5ec}
.chart{margin-top:5px}
.pds-reader-architecture .flow{margin-bottom:10px}
.pds-reader-core{display:grid;grid-template-columns:minmax(0,1fr);gap:12px}
.pds-reader-core[hidden]{display:none!important}
.pds-reader-core>.card,.pds-reader-core>h2,.pds-reader-core>p{margin:0;min-width:0}
.pds-reader-core .pds-reader-overview .table-wrap{max-height:none}
.pds-reader-core .pds-reader-weights .table-wrap + .table-wrap{margin-top:9px}
.pds-reader-core .pds-reader-duplicate-clock{display:none}
@media(min-width:1000px){
 body{display:grid;grid-template-columns:184px minmax(0,1fr);grid-template-rows:auto auto 1fr auto;min-height:100vh;background:linear-gradient(90deg,#071a2f 0 184px,#f5f7fa 184px)}
 body>header{grid-column:1;grid-row:1;padding:20px 15px 13px;border-bottom:1px solid #ffffff18}
 body>header h1{font-size:18px}
 body>header p{color:#9eb1c9;line-height:1.5}
 body>.status{grid-column:1;grid-row:2;background:#071a2f;color:#9eb1c9;border:0;text-align:left;padding:10px 15px;font-size:10px}
 body>nav{grid-column:1;grid-row:3;align-self:start;position:sticky;top:10px;width:100%;background:#071a2f;border:0;padding:8px 10px;flex-direction:column;flex-wrap:nowrap}
 body>nav button{background:transparent;color:#bdc9d8;text-align:left;border:0;white-space:normal;padding:10px 12px;font-size:12.5px}
 body>nav button:hover{background:#18344f;color:white}
 body>nav button[aria-selected=true]{background:#193b60;color:white;box-shadow:inset 3px 0 #70a9ff}
 body>main{grid-column:2;grid-row:1/4;padding:20px 22px 30px}
 body>footer{grid-column:2;grid-row:4;width:100%;max-width:1540px;padding:12px 22px}
}
@media(min-width:1280px){
 .pds-reader-core{grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:start}
 .pds-reader-core>h2,.pds-reader-core>.pds-reader-overview,.pds-reader-core>.pds-reader-architecture{grid-column:1/-1}
 .pds-reader-core>.pds-reader-weights{grid-column:1;grid-row:3/5}
 .pds-reader-core>.pds-reader-wealth{grid-column:2;grid-row:3}
 .pds-reader-core>.pds-reader-next{grid-column:2;grid-row:4}
}
@media(max-width:999px){
 nav{overflow-x:auto;flex-wrap:nowrap}
 nav button{flex:0 0 auto}
}
@media(max-width:760px){
 main{padding:12px 10px 24px}
 header{padding:11px 12px}
 header h1{font-size:17px}
 .card{padding:11px 10px}
 .kpi b{font-size:18px}
 .pds-reader-core{gap:10px}
}
`;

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
  // The existing source shape is optional for presentation. An unfamiliar
  // future shape keeps its own ordering and remains fully readable.
  if (!overview || !weights || !wealth || !next || !architecture || !flow) return;
  panel.classList.add("pds-reader-core");
  overview.classList.add("pds-reader-overview");
  weights.classList.add("pds-reader-weights");
  wealth.classList.add("pds-reader-wealth");
  next.classList.add("pds-reader-next");
  architecture.classList.add("pds-reader-architecture");
  // Keep the existing diagram with its explanation, after the monitoring view.
  architecture.insertBefore(flow, architecture.querySelector("h3")?.nextSibling ?? null);
  panel.append(overview, wealth, weights, next, architecture);
  // The parent publication header already displays these same four dates.
  // Do not suppress dates in direct standalone access or unknown source shapes.
  const clock = panel.querySelector(":scope > p.muted");
  if (clock?.textContent?.startsWith("Effective signal ") &&
      clock.textContent.includes(" · market through ") &&
      clock.textContent.includes(" · completed through ")) {
    clock.classList.add("pds-reader-duplicate-clock");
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
  }
  useEffect(applyReaderStyle, [src]);
  return <iframe ref={frame} src={src} title={title} onLoad={applyReaderStyle} />;
}
