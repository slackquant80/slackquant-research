"use client";

import { useEffect, useRef, useState } from "react";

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
.sidebar .side-nav{position:static;top:auto;z-index:auto;width:100%;max-width:none;margin:0;border:0;padding:14px 0 0;flex-wrap:nowrap;background:transparent;box-shadow:none;color:inherit;align-items:stretch}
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

.pds-chart-period{font-size:11px;color:var(--muted);margin:2px 0 8px;text-align:right;font-variant-numeric:tabular-nums}
.pds-chart-tick{fill:var(--muted);font-size:12px;font-variant-numeric:tabular-nums}
.pds-preview-summary{border-top:3px solid #2563eb}
.pds-preview-summary[data-state="PENDING_SOURCE_PREVIEW"]{border-top-color:#a56708}
.pds-preview-state{display:inline-block;padding:4px 9px;border-radius:5px;background:var(--accent2);color:#204e8a;font-size:11px;font-weight:700;margin:0 0 9px}
.pds-preview-summary[data-state="PENDING_SOURCE_PREVIEW"] .pds-preview-state{background:var(--warnbg);color:var(--warn)}
.pds-preview-facts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:10px 0 12px}
.pds-preview-fact{padding:10px 12px;border:1px solid var(--line);border-radius:8px;background:var(--panel2);min-width:0}
.pds-preview-fact small{display:block;font-size:10px;color:var(--muted);margin-bottom:4px}
.pds-preview-fact strong{display:block;font-size:14px;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.pds-preview-tables{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;align-items:start}
.pds-preview-tables>.card{margin:0}
.pds-preview-delta{position:relative;min-width:80px;font-variant-numeric:tabular-nums}
.pds-preview-delta span{position:relative;z-index:1}
.pds-preview-delta i{position:absolute;top:22%;bottom:22%;border-radius:2px;opacity:.16;pointer-events:none}
.pds-preview-delta[data-sign="plus"] i{left:50%;background:var(--good)}
.pds-preview-delta[data-sign="minus"] i{right:50%;background:var(--bad)}
.pds-preview-fx{margin-top:12px}

.pds-reader-overview #overview th{font-size:9px}
.pds-reader-overview #overview td{font-variant-numeric:tabular-nums}
.pds-reader-overview #overview th:first-child,.pds-reader-overview #overview td:first-child{min-width:118px}
.pds-filter-bar{display:flex;gap:7px 12px;align-items:center;flex-wrap:wrap;margin:0 0 10px;color:var(--muted);font-size:11px}
.pds-filter-bar label{display:flex;align-items:center;gap:6px}
.pds-filter-bar select,.pds-filter-bar button{font:inherit;color:var(--text);background:var(--panel);border:1px solid var(--line);border-radius:6px;padding:5px 8px}
.pds-filter-bar select:focus-visible,.pds-filter-bar button:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.pds-chart-focus{font-size:11px;color:var(--muted);margin:3px 0 7px;min-height:30px;display:flex;flex-wrap:wrap;gap:4px 13px;align-items:center;font-variant-numeric:tabular-nums}
.pds-chart-focus b{color:var(--text);font-weight:700}
.pds-reader-portfolio-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin:9px 0 12px}
.pds-reader-position-card{border:1px solid var(--line);border-radius:8px;padding:10px 11px;background:var(--panel2);min-width:0}
.pds-reader-position-card h4{margin:0 0 7px;font-size:11px}
.pds-reader-position-card .pds-pos{display:grid;grid-template-columns:43px minmax(0,1fr) 49px;gap:7px;align-items:center;font-size:10px;font-variant-numeric:tabular-nums;margin:4px 0}
.pds-pos-track{background:var(--soft);height:7px;border-radius:4px;overflow:hidden}
.pds-pos-track i{display:block;height:100%;background:#527eaf;border-radius:3px}
.pds-pos strong{text-align:right}
.pds-reader-position-card p{margin:5px 0 0;color:var(--muted);font-size:10px}
.pds-reader-position-card .pds-pos[data-asset="BIL"] i{background:#92a6bc}
.pds-reader-weights .pds-reader-book-detail{margin-top:10px}
.pds-reader-book-detail summary{cursor:pointer;font-size:11px;color:var(--muted);font-weight:600;padding:6px 0}
.pds-history-table{max-height:540px}
.pds-history-table table th:first-child,.pds-history-table table td:first-child{position:sticky;left:0;background:#f8fafc;z-index:1}
.pds-history-table table th:first-child{z-index:2}
.pds-fx-compare{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:10px 0}
.pds-fx-compare>.card{margin:0}
@media(max-width:1400px){.pds-fx-compare{grid-template-columns:1fr}}
@media(max-width:520px){.pds-reader-portfolio-grid{grid-template-columns:1fr}.pds-chart-focus{font-size:10px}.pds-history-table{max-height:380px}}

@media(max-width:1000px){.pds-preview-tables{grid-template-columns:1fr}}
@media(max-width:520px){.pds-preview-facts{grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}.pds-preview-fact{padding:8px}.pds-preview-fact strong{font-size:12px}.pds-chart-tick{font-size:19px}.pds-chart-secondary{display:none}.pds-chart-period{font-size:10px}}

/* PM cockpit: retain the existing information hierarchy and source-owned tables.
   Improve legibility of the dense performance matrix, especially on small screens. */
.pds-reader-overview #overview{font-size:12px}
.pds-reader-overview #overview th{font-size:10px;letter-spacing:0;text-transform:none;vertical-align:bottom}
.pds-reader-overview #overview td{padding:9px 7px}
.pds-reader-overview #overview th:first-child,.pds-reader-overview #overview td:first-child{position:sticky;left:0;z-index:1;background:#fff;box-shadow:1px 0 0 var(--line)}
.pds-reader-overview #overview th:first-child{background:#f8fafc;z-index:2}
.pds-reader-overview #overview tbody tr:hover td:first-child{background:#f8fbff}
.pds-reader-overview #overview th:first-child{min-width:132px}
.pds-reader-overview #overview td:nth-child(2){white-space:nowrap}
.pds-reader-context{font-size:11px;line-height:1.5;max-width:110ch}
.pds-reader-recent table,.pds-reader-weights table{font-variant-numeric:tabular-nums}
.pds-reader-recent table th:first-child,.pds-reader-recent table td:first-child{position:sticky;left:0;background:#fff;z-index:1}
.pds-reader-recent table th:first-child{background:#f8fafc;z-index:2}
.pds-reader-position-card .pds-pos{font-size:11px;grid-template-columns:43px minmax(0,1fr) 54px}
.pds-reader-position-card .pds-pos strong{font-weight:650}
.sidebar .side-nav button:focus-visible{outline:2px solid #83bcff;outline-offset:-2px}
@media(max-width:820px){
  .pds-reader-overview #overview{min-width:730px}
  .sidebar .side-nav{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;overflow:visible}
  .sidebar .side-nav button{min-width:0;white-space:normal;justify-content:center;text-align:center;line-height:1.25;padding-inline:5px}
  .pds-reader-context{font-size:11px}
}
@media(max-width:520px){
  .pds-reader-overview #overview th:first-child,.pds-reader-overview #overview td:first-child{min-width:105px;max-width:115px}
  .pds-reader-overview #overview td{padding:8px 6px}
  .pds-reader-overview #overview{font-size:11px}
  .pds-reader-position-card .pds-pos{font-size:12px}
}


/* Card rhythm: spacing belongs to the enclosing layout, not nested cards. */
main{--pds-card-gap:16px}
main [role="tabpanel"]:not(.pds-reader-core)>.card{margin:0 0 var(--pds-card-gap)}
main [role="tabpanel"]:not(.pds-reader-core)>.grid{gap:var(--pds-card-gap);margin:0 0 var(--pds-card-gap)}
main [role="tabpanel"]>.grid>.card{margin:0}
main [role="tabpanel"]>.kpis{gap:12px;margin:0 0 var(--pds-card-gap)}
main .pds-reader-core,main .pds-reader-monitor-grid,main .pds-preview-tables,main .pds-fx-compare{gap:var(--pds-card-gap)}
main .pds-reader-core>.kpis{margin:0}
main .pds-reader-core>.card,main .pds-reader-monitor-grid>.card{margin:0}
main .pds-preview-tables+.card{margin-top:var(--pds-card-gap)}
main .pds-reader-portfolio-grid{gap:12px}
main .card>:last-child:not(.table-wrap){margin-bottom:0}
@media(max-width:820px){main{--pds-card-gap:12px}}


/* Cohesive institutional workspace palette; presentation only. Keep the native
   chart series, labels, table structure, controls and data unchanged. */
:root{
  --bg:#edf2f6;--panel:#ffffff;--panel2:#f5f8fb;--text:#172b3b;--muted:#536b7d;
  --line:#dce5ec;--border:#ccd9e3;--nav:#0b1c29;--nav2:#112b3c;--nav3:#1c3b4b;
  --accent:#247c8d;--accent2:#e4f2f3;--soft:#e8eff4;
  --good:#087c60;--bad:#b13b46;--shadow:0 2px 8px rgba(22,45,61,.045);
}
body{background:var(--bg);color:var(--text)}
.app-shell .sidebar{background:linear-gradient(180deg,#0d2130,#0a1925);border-right:1px solid #243c4b}
.sidebar .brand-lockup{border-bottom-color:#2a414f}
.sidebar .brand-name{color:#f1f6fa;letter-spacing:-.025em}
.sidebar .brand-sub{color:#9db2c0;letter-spacing:.035em}
.sidebar .brand-mark:before{border-color:#6fb7cf}
.sidebar .brand-mark:after{border-color:#6bd1bd}
.sidebar .side-nav{background:transparent;box-shadow:none}
.sidebar .side-nav button{color:#b9ccd8;font-weight:600;padding-block:11px}
.sidebar .side-nav button:before{border-color:#688d9f}
.sidebar .side-nav button:hover{background:#162f40;color:#f4f9fc}
.sidebar .side-nav button[aria-selected=true]{background:#1a394a;box-shadow:inset 3px 0 #65c9ba;color:#f4fafc}
.sidebar .side-nav button[aria-selected=true]:before{background:#65c9ba;border-color:#65c9ba}
.sidebar .side-nav button:focus-visible{outline-color:#65c9ba}
.sidebar .side-bottom{color:#9db2c0;border-top-color:#2a414f}
main h2,.pds-reader-core .pagehead h2{font-size:25px;font-weight:700;color:#183346;letter-spacing:-.035em}
main .eyebrow{font-size:10px;color:#587386;letter-spacing:.08em}
main .card{border-color:var(--line);padding:18px;border-radius:11px;background:var(--panel)}
main .card h3{font-size:15px;font-weight:680;letter-spacing:-.015em;color:#203b4c;margin-bottom:12px}
main .kpi{border-color:var(--line);border-radius:10px;padding:13px 15px}
main .kpi span{font-size:11px;line-height:1.35;font-weight:550}
main .kpi b{font-size:22px;letter-spacing:-.025em;color:#17384a}
main .pds-reader-summary .kpi{background:#f9fcfd;border-top:0;box-shadow:inset 0 2px #4c9caa,var(--shadow)}
main .pds-reader-summary .kpi b{font-size:23px}
main .table-wrap{border-color:var(--line);border-radius:8px}
main table{color:#203746}
main th{background:#eaf0f5;color:#405c70;font-weight:650;font-size:10px}
main td{font-size:12px;border-bottom-color:#e6edf2}
main tbody tr:nth-child(even){background:#f7fafc}
main tbody tr:hover{background:#edf5f8}
.pds-reader-overview #overview th{background:#eaf0f5;color:#405c70;font-size:10px;font-weight:650}
.pds-reader-overview #overview td{font-size:12px}
.pds-reader-overview #overview th:first-child,.pds-reader-recent table th:first-child,.pds-history-table table th:first-child{background:#eaf0f5}
.pds-reader-overview #overview tbody tr:nth-child(even) td:first-child,.pds-reader-recent table tbody tr:nth-child(even) td:first-child{background:#f7fafc}
.pds-reader-overview #overview tbody tr:hover td:first-child,.pds-reader-recent table tbody tr:hover td:first-child{background:#edf5f8}
main .legend{font-size:11px;gap:8px 16px;line-height:1.5}
main svg.chart text{fill:#536b7d}
main svg.chart .pds-axis-grid{stroke:#dce5ec;stroke-dasharray:3 4}
main .pds-reader-position-card{background:#f5f8fb;border-color:#dce5ec;padding:12px}
main .pds-reader-position-card h4{font-size:12px;font-weight:650;color:#28485a}
main .pds-pos-track{height:8px;background:#e1eaf0}
main .pds-pos-track i{background:#397c98}
main .pds-reader-position-card .pds-pos[data-asset="BIL"] i{background:#93a8b7}
main .pds-reader-context,main .note{color:var(--muted);font-size:11px;line-height:1.55}
main .node{background:#f4f8fb;border-color:var(--line);color:#284657}
main .node.focus{background:#e8f4f5;border-color:#9dc6ce}
main .arrow{color:#7794a5}
@media(max-width:820px){
  .app-shell .sidebar{border-right:0;border-bottom:1px solid #243c4b}
  .sidebar .side-nav button{padding-block:8px}
  main h2,.pds-reader-core .pagehead h2{font-size:22px}
  main .card{padding:14px}
  main .card h3{font-size:14px}
}
@media(max-width:520px){
  main .pds-reader-summary .kpi{padding:10px 8px}
  main .pds-reader-summary .kpi span{font-size:10px}
  main .pds-reader-summary .kpi b{font-size:16px}
  main .pds-reader-overview #overview td{font-size:11px}
}


/* One institutional workspace palette across all six PDS tabs. Core-specific
   layout rules still match only the existing Core components. */
body:has(#panel-0[role="tabpanel"]){background:#09151e;color:#e4edf2;--panel:#10212c;--panel2:#142a36;--text:#e4edf2;--muted:#a3b8c5;--line:#263e4b;--soft:#203642;--accent:#61d1b8;--accent2:#183b43;--good:#75dcb9;--bad:#ff969c;--warn:#f2d09a;--warnbg:#302b22;--shadow:0 4px 14px rgba(0,0,0,.13);color-scheme:dark}
:is(.pds-reader-core,[role="tabpanel"]){
  --panel:#10212c;--panel2:#142a36;--text:#e4edf2;--muted:#a3b8c5;--line:#263e4b;--soft:#203642;
  --accent:#61d1b8;--good:#75dcb9;--bad:#ff969c;--shadow:0 4px 14px rgba(0,0,0,.13);
  color:var(--text);
}
:is(.pds-reader-core,[role="tabpanel"]) .pagehead{padding:2px 0 5px}
:is(.pds-reader-core,[role="tabpanel"]) .pagehead h2{font-size:29px;color:#edf5f8;font-weight:720;letter-spacing:-.032em}
:is(.pds-reader-core,[role="tabpanel"]) .eyebrow{font-size:11px;color:#9eb5c3;letter-spacing:.09em;margin-bottom:5px}
main :is(.pds-reader-core,[role="tabpanel"]) .card{background:var(--panel);border:1px solid var(--line);box-shadow:var(--shadow);padding:19px;border-radius:12px}
main :is(.pds-reader-core,[role="tabpanel"]) .card h3{font-size:16px;color:#e2edf2;font-weight:650;letter-spacing:-.015em;margin:0 0 14px}
main :is(.pds-reader-core,[role="tabpanel"]) .pds-reader-summary{gap:12px}
main :is(.pds-reader-core,[role="tabpanel"]) .pds-reader-summary .kpi{background:linear-gradient(145deg,#142d39,#10222d);border:1px solid #2b4552;border-radius:11px;box-shadow:inset 0 2px #4d9b9b,var(--shadow);padding:15px 17px}
main :is(.pds-reader-core,[role="tabpanel"]) .pds-reader-summary .kpi:first-child{box-shadow:inset 0 2px #65c9ba,var(--shadow)}
main :is(.pds-reader-core,[role="tabpanel"]) .pds-reader-summary .kpi span{font-size:12px;line-height:1.4;color:#a9c1ce;font-weight:550;margin-bottom:4px}
main :is(.pds-reader-core,[role="tabpanel"]) .pds-reader-summary .kpi b{font-size:27px;color:#f0f7fa;line-height:1.2;font-weight:720;font-variant-numeric:tabular-nums}
main :is(.pds-reader-core,[role="tabpanel"]) .table-wrap{border:1px solid var(--line);border-radius:9px}
main :is(.pds-reader-core,[role="tabpanel"]) table{background:#10212c;color:#dce8ee}
main :is(.pds-reader-core,[role="tabpanel"]) table th{background:#1a303d;color:#a9c0ce;border-bottom:1px solid #304955;font-size:11px;font-weight:650;letter-spacing:0;text-transform:none;line-height:1.3}
main :is(.pds-reader-core,[role="tabpanel"]) table td{font-size:12px;color:#dce8ee;border-bottom-color:#263c48;padding-block:10px;font-variant-numeric:tabular-nums}
main :is(.pds-reader-core,[role="tabpanel"]) table tbody tr:nth-child(even){background:#142632}
main :is(.pds-reader-core,[role="tabpanel"]) table tbody tr:hover{background:#1b3341}
main :is(.pds-reader-core,[role="tabpanel"]) table td.pds-reader-positive{color:var(--good)}
main :is(.pds-reader-core,[role="tabpanel"]) table td.pds-reader-negative{color:var(--bad)}
main :is(.pds-reader-core,[role="tabpanel"]) .pds-reader-overview #overview tbody td{font-size:13px;padding:10px 7px;line-height:1.35}
main :is(.pds-reader-core,[role="tabpanel"]) .pds-reader-overview #overview thead th{background:#1a303d;color:#b9cfdb;font-size:11px;font-weight:650;vertical-align:middle;padding:10px 7px;white-space:normal;line-height:1.3}
main :is(.pds-reader-core,[role="tabpanel"]) #overview td:first-child{font-weight:650}
main :is(.pds-reader-core,[role="tabpanel"]) #overview td:nth-child(3),main :is(.pds-reader-core,[role="tabpanel"]) #overview td:nth-child(4){font-weight:700}
main :is(.pds-reader-core,[role="tabpanel"]) .pds-reader-overview #overview thead th:nth-child(3),main :is(.pds-reader-core,[role="tabpanel"]) .pds-reader-overview #overview thead th:nth-child(4){color:#8bdbc9}
main :is(.pds-reader-core,[role="tabpanel"]) #overview td:first-child,main :is(.pds-reader-core,[role="tabpanel"]) .pds-reader-recent table td:first-child{background:#10212c}
main :is(.pds-reader-core,[role="tabpanel"]) .pds-reader-overview #overview thead th:first-child,main :is(.pds-reader-core,[role="tabpanel"]) .pds-reader-recent table th:first-child{background:#1a303d;color:#b9cfdb}
main :is(.pds-reader-core,[role="tabpanel"]) #overview tbody tr:nth-child(even) td:first-child,main :is(.pds-reader-core,[role="tabpanel"]) .pds-reader-recent table tbody tr:nth-child(even) td:first-child{background:#142632}
main :is(.pds-reader-core,[role="tabpanel"]) #overview tbody tr:hover td:first-child,main :is(.pds-reader-core,[role="tabpanel"]) .pds-reader-recent table tbody tr:hover td:first-child{background:#1b3341}
main :is(.pds-reader-core,[role="tabpanel"]) .pds-reader-context,main :is(.pds-reader-core,[role="tabpanel"]) .muted,main :is(.pds-reader-core,[role="tabpanel"]) .note,main :is(.pds-reader-core,[role="tabpanel"]) small{color:var(--muted);font-size:12px;line-height:1.55}
main :is(.pds-reader-core,[role="tabpanel"]) .pds-reader-context{max-width:none;margin-top:11px}
main :is(.pds-reader-core,[role="tabpanel"]) svg.chart{margin-top:-12px}
main :is(.pds-reader-core,[role="tabpanel"]) svg.chart text{fill:#a3b8c5}
main :is(.pds-reader-core,[role="tabpanel"]) svg.chart .pds-axis-grid{stroke:#304754;stroke-dasharray:3 4}
main :is(.pds-reader-core,[role="tabpanel"]) svg.chart path[stroke="#aebaca"]{stroke:#526d7c}
main :is(.pds-reader-core,[role="tabpanel"]) svg.chart polyline[stroke="#2563eb"]{stroke:#78aaff}
main :is(.pds-reader-core,[role="tabpanel"]) svg.chart polyline[stroke="#0f766e"]{stroke:#52d3a7}
main :is(.pds-reader-core,[role="tabpanel"]) svg.chart polyline[stroke="#d97706"]{stroke:#f2bd70}
main :is(.pds-reader-core,[role="tabpanel"]) svg.chart polyline[stroke="#7c3aed"]{stroke:#b5a0ff}
main :is(.pds-reader-core,[role="tabpanel"]) :is(.legend,.pds-chart-focus) span:is([style*="#2563eb" i],[style*="rgb(37, 99, 235)"]){color:#78aaff!important}
main :is(.pds-reader-core,[role="tabpanel"]) :is(.legend,.pds-chart-focus) span:is([style*="#0f766e" i],[style*="rgb(15, 118, 110)"]){color:#52d3a7!important}
main :is(.pds-reader-core,[role="tabpanel"]) :is(.legend,.pds-chart-focus) span:is([style*="#d97706" i],[style*="rgb(217, 119, 6)"]){color:#f2bd70!important}
main :is(.pds-reader-core,[role="tabpanel"]) :is(.legend,.pds-chart-focus) span:is([style*="#7c3aed" i],[style*="rgb(124, 58, 237)"]){color:#b5a0ff!important}
main :is(.pds-reader-core,[role="tabpanel"]) .pds-chart-focus{color:var(--muted);background:#142a36;border:1px solid var(--line);border-radius:8px;padding:8px 10px;font-size:12px;gap:5px 14px;min-height:0}
main :is(.pds-reader-core,[role="tabpanel"]) .pds-chart-focus b{color:#dce8ee}
main :is(.pds-reader-core,[role="tabpanel"]) .pds-chart-period{color:var(--muted);font-size:11px;margin:6px 0}
main :is(.pds-reader-core,[role="tabpanel"]) .legend{font-size:12px;margin-top:8px;gap:6px 15px}
main :is(.pds-reader-core,[role="tabpanel"]) .pds-reader-monitor-grid{grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);align-items:start}
main :is(.pds-reader-core,[role="tabpanel"]) .pds-reader-weights .table-wrap{margin-bottom:12px}
main :is(.pds-reader-core,[role="tabpanel"]) .pds-reader-portfolio-grid{gap:12px;margin:13px 0 14px}
main :is(.pds-reader-core,[role="tabpanel"]) .pds-reader-position-card .pds-pos{grid-template-columns:34px minmax(0,1fr) 48px;gap:7px;margin:6px 0;font-size:11px}
main :is(.pds-reader-core,[role="tabpanel"]) .pds-reader-recent table td{padding:10px 6px}
main :is(.pds-reader-core,[role="tabpanel"]) .pds-reader-recent table th{padding:9px 6px}
main :is(.pds-reader-core,[role="tabpanel"]) .pds-reader-book-detail .table-wrap{margin-top:8px}
body:has(#panel-0[role="tabpanel"]) .main>footer{color:#a3b8c5}
main :is(.pds-reader-core,[role="tabpanel"]) .pds-reader-position-card{background:#142a36;border:1px solid #2b4552;border-radius:9px;padding:12px}
main :is(.pds-reader-core,[role="tabpanel"]) .pds-reader-position-card h4{color:#dce8ee;font-size:13px;font-weight:650;line-height:1.35}
main :is(.pds-reader-core,[role="tabpanel"]) .pds-pos-track{background:#29414e;height:8px}
main :is(.pds-reader-core,[role="tabpanel"]) .pds-pos-track i{background:#60b4d2}
main :is(.pds-reader-core,[role="tabpanel"]) .pds-reader-position-card .pds-pos[data-asset="BIL"] i{background:#93aab9}
main :is(.pds-reader-core,[role="tabpanel"]) .pds-reader-position-card .pds-pos strong{color:#e4edf2}
main :is(.pds-reader-core,[role="tabpanel"]) .pds-reader-exposure-bar{height:15px}
main :is(.pds-reader-core,[role="tabpanel"]) .pds-reader-exposure-row>strong,main :is(.pds-reader-core,[role="tabpanel"]) .pds-reader-exposure-legend{color:#b5c9d4;font-size:12px}
main :is(.pds-reader-core,[role="tabpanel"]) .pds-reader-recent th{white-space:normal}
main :is(.pds-reader-core,[role="tabpanel"]) .pds-reader-book-detail summary{color:#b5d7e3;font-size:12px;padding:9px 0}
main :is(.pds-reader-core,[role="tabpanel"]) .node{background:#142a36;border-color:#2b4552;color:#dce8ee}
main :is(.pds-reader-core,[role="tabpanel"]) .node.focus{background:#183b43;border-color:#407c80}
main :is(.pds-reader-core,[role="tabpanel"]) .arrow{color:#84a0b0}
main :is(.pds-reader-core,[role="tabpanel"]) .unavailable{background:#302b22;color:#f2d09a;border-left-color:#e1b26a}
@media(max-width:1180px){main :is(.pds-reader-core,[role="tabpanel"]) .pds-reader-monitor-grid{grid-template-columns:1fr}}
@media(max-width:820px){
  :is(.pds-reader-core,[role="tabpanel"]) .pagehead h2{font-size:25px}
  main :is(.pds-reader-core,[role="tabpanel"]) .card{padding:14px}
  main :is(.pds-reader-core,[role="tabpanel"]) .pds-reader-summary .kpi{padding:12px}
  main :is(.pds-reader-core,[role="tabpanel"]) .pds-reader-summary .kpi b{font-size:22px}
}
@media(max-width:520px){
  main :is(.pds-reader-core,[role="tabpanel"]) .pds-reader-summary{gap:7px}
  main :is(.pds-reader-core,[role="tabpanel"]) .pds-reader-summary .kpi{padding:10px 7px}
  main :is(.pds-reader-core,[role="tabpanel"]) .pds-reader-summary .kpi span{font-size:10px;min-height:28px}
  main :is(.pds-reader-core,[role="tabpanel"]) .pds-reader-summary .kpi b{font-size:16px}
  main :is(.pds-reader-core,[role="tabpanel"]) .pds-reader-overview #overview tbody td{font-size:11px;padding:9px 6px}
  main :is(.pds-reader-core,[role="tabpanel"]) .pds-chart-focus,main :is(.pds-reader-core,[role="tabpanel"]) .legend{font-size:11px}
  main :is(.pds-reader-core,[role="tabpanel"]) svg.chart{margin-top:0}
}

/* Shared non-Core workspace details: native values, controls and chart geometry
   remain owned by the published HTML. */
main [role="tabpanel"]:not(.pds-reader-core)>h2{font-size:29px;color:#edf5f8;font-weight:720;letter-spacing:-.032em;margin:0 0 12px}
main [role="tabpanel"]>p.note,main [role="tabpanel"]>p.muted{max-width:115ch;font-size:12px;color:#a3b8c5;line-height:1.6}
main [role="tabpanel"]:not(.pds-reader-core) .kpi{background:linear-gradient(145deg,#142d39,#10222d);border:1px solid #2b4552;border-radius:11px;box-shadow:inset 0 2px #4d9b9b,var(--shadow);padding:15px 17px}
main [role="tabpanel"]:not(.pds-reader-core) .kpi span{font-size:12px;color:#a9c1ce;font-weight:550;line-height:1.4;margin-bottom:5px}
main [role="tabpanel"]:not(.pds-reader-core) .kpi b{font-size:25px;color:#f0f7fa;line-height:1.2;font-variant-numeric:tabular-nums}
main [role="tabpanel"] .pos{color:var(--good)}
main [role="tabpanel"] .neg{color:var(--bad)}
main [role="tabpanel"] a{color:#92d1e5}
main [role="tabpanel"] .pds-preview-state{background:#183b43;color:#a6e2d6}
main [role="tabpanel"] .pds-preview-summary[data-state="PENDING_SOURCE_PREVIEW"] .pds-preview-state{background:#302b22;color:#f2d09a}
main [role="tabpanel"] .pds-history-table table td:first-child{background:#10212c}
main [role="tabpanel"] .pds-history-table table th:first-child{background:#1a303d;color:#b9cfdb}
main [role="tabpanel"] .pds-history-table table tbody tr:nth-child(even) td:first-child{background:#142632}
main [role="tabpanel"] .pds-history-table table tbody tr:hover td:first-child{background:#1b3341}
main [role="tabpanel"] button,main [role="tabpanel"] select{background:#142a36;color:#dce8ee;border-color:#304955}
main [role="tabpanel"] svg.chart.pds-decision-chart{margin:0;display:block;width:100%;height:auto;max-height:320px}
main [role="tabpanel"] .pds-decision-chart path[stroke="#2563eb"]{stroke:#78aaff}
main [role="tabpanel"] .pds-decision-chart .pds-chart-tick{fill:#a3b8c5}
main [role="tabpanel"] .pds-decision-chart .pds-axis-grid{stroke:#304754}
main [role="tabpanel"] .pds-decision-section{margin:0 0 14px}
main [role="tabpanel"] .pds-decision-section h3{font-size:13px;color:#b9cfdb;font-weight:600;margin:0 0 6px}
main #panel-1 .pds-adaptive-book .table-wrap{max-height:none}
main #panel-1 .pds-adaptive-book table{min-width:440px}
main #panel-1 .pds-adaptive-book th,main #panel-1 .pds-adaptive-book td{padding:8px 10px}
main #panel-1 .pds-adaptive-book th:nth-child(3),main #panel-1 .pds-adaptive-book th:nth-child(4){color:#8bdbc9}
main #panel-1 .pds-adaptive-book td:nth-child(3),main #panel-1 .pds-adaptive-book td:nth-child(4){font-weight:650}
main #panel-1 .pds-adaptive-metrics .table-wrap{max-height:none}
main #panel-1 .pds-adaptive-metrics table{min-width:730px}
main #panel-1 .pds-adaptive-metrics th{white-space:normal}
main #panel-1 .pds-adaptive-metrics td:first-child{font-weight:650}
main #panel-1 .pds-adaptive-metrics tr.pds-adaptive-row td:first-child{color:#8bdbc9}
main #panel-1 .pds-adaptive-history .table-wrap{max-height:320px}
main #panel-1 .pds-adaptive-history table{min-width:420px}
main #panel-1 .pds-adaptive-history th,main #panel-1 .pds-adaptive-history td{padding:8px 10px}
main #panel-1 .pds-adaptive-history td.pds-adaptive-defensive{color:#f2bd70;font-weight:650}
main #panel-1 .pds-adaptive-history td.pds-adaptive-normal{color:#75dcb9}
@media(max-width:820px){
  main [role="tabpanel"]:not(.pds-reader-core)>h2{font-size:25px}
  main [role="tabpanel"]:not(.pds-reader-core) .kpi{padding:12px}
  main [role="tabpanel"]:not(.pds-reader-core) .kpi b{font-size:21px}
}
@media(max-width:520px){
  main [role="tabpanel"]:not(.pds-reader-core) .kpi{padding:10px 8px}
  main [role="tabpanel"]:not(.pds-reader-core) .kpi span{font-size:11px}
  main [role="tabpanel"]:not(.pds-reader-core) .kpi b{font-size:17px}
  main [role="tabpanel"] .pds-decision-chart .pds-chart-tick{font-size:19px}
}

/* Preview, FX, performance and holdings use the same visual hierarchy.
   Wide matrices scroll within their own cards, not the workspace. */
main [role="tabpanel"] .table-wrap{scrollbar-color:#46606e #10212c;scrollbar-width:thin}
main [role="tabpanel"] .table-wrap table thead th{vertical-align:middle}
main #panel-2 .pds-preview-summary{border-left:3px solid #65c9ba}
main #panel-2 .pds-preview-summary[data-state="PENDING_SOURCE_PREVIEW"]{border-left-color:#f2bd70}
main #panel-2 .pds-preview-facts{gap:12px;margin:14px 0}
main #panel-2 .pds-preview-fact{padding:13px;background:#142a36}
main #panel-2 .pds-preview-fact strong{color:#edf5f8;font-size:15px}
main #panel-2 .pds-preview-fact small{font-size:11px}
main #panel-2 .pds-preview-tables .table-wrap{max-height:none}
main #panel-2 .pds-preview-tables table{min-width:400px}
main #panel-2 .pds-preview-fx-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
main #panel-2 .pds-preview-fx-grid .kpi b{font-size:24px}
main #panel-3 #fx-current{min-width:560px}
main #panel-3 #fx-current th,main #panel-3 #fx-current td{padding:10px 12px}
main #panel-3 #fx-current th:nth-child(4),main #panel-3 #fx-current th:nth-child(5){color:#8bdbc9}
main #panel-3 #fx-current td:nth-child(4),main #panel-3 #fx-current td:nth-child(5){font-weight:650}
main #panel-3 #fx-decisions{min-width:440px}
main #panel-3 .pds-fx-compare .card{margin:0}
main #panel-3 .pds-fx-compare{margin:0 0 var(--pds-card-gap)}
main #panel-4 :is(#common-metrics,#native-metrics,#reference-metrics){min-width:735px}
main #panel-4 #trailing{min-width:660px}
main #panel-4 :is(#annual,#monthly){min-width:980px}
main #panel-4 :is(#reference-annual,#reference-monthly){min-width:510px}
main #panel-4 :is(#common-metrics,#native-metrics,#reference-metrics,#trailing,#annual,#monthly,#reference-annual,#reference-monthly) th{white-space:normal}
main #panel-4 :is(#common-metrics,#native-metrics,#reference-metrics,#trailing,#annual,#monthly,#reference-annual,#reference-monthly) th:first-child,
main #panel-4 :is(#common-metrics,#native-metrics,#reference-metrics,#trailing,#annual,#monthly,#reference-annual,#reference-monthly) td:first-child{position:sticky;left:0;z-index:1;background:#10212c;box-shadow:1px 0 0 var(--line);font-weight:650}
main #panel-4 :is(#common-metrics,#native-metrics,#reference-metrics,#trailing,#annual,#monthly,#reference-annual,#reference-monthly) th:first-child{z-index:2;background:#1a303d;color:#b9cfdb}
main #panel-4 :is(#common-metrics,#native-metrics,#reference-metrics,#trailing,#annual,#monthly,#reference-annual,#reference-monthly) tbody tr:nth-child(even) td:first-child{background:#142632}
main #panel-4 :is(#common-metrics,#native-metrics,#reference-metrics,#trailing,#annual,#monthly,#reference-annual,#reference-monthly) tbody tr:hover td:first-child{background:#1b3341}
main #panel-4 .pds-performance-summary .table-wrap{max-height:none}
main #panel-4 .pds-filter-bar,main #panel-5 .pds-filter-bar{font-size:12px;margin:0 0 12px}
main #panel-5 .pds-portfolio-targets .table-wrap{max-height:none}
main #panel-5 #portfolio-targets{min-width:360px}
main #panel-5 #portfolio-targets th,main #panel-5 #portfolio-targets td{padding:8px 12px}
main #panel-5 .pds-history-table table{min-width:1050px}
main #panel-5 .pds-portfolio-history .pds-history-table{margin-bottom:12px}
main #panel-5 .pds-portfolio-history table[id$="-groups"]{min-width:520px}
main #panel-5 .pds-portfolio-history .table-wrap+svg{margin-top:12px}
main [role="tabpanel"] svg.chart polyline[stroke="#64748b"]{stroke:#a7b7c5}
main [role="tabpanel"] svg.chart polyline[stroke="#be185d"]{stroke:#f18dbd}
main [role="tabpanel"] :is(.legend,.pds-chart-focus) span:is([style*="#64748b" i],[style*="rgb(100, 116, 139)"]){color:#a7b7c5!important}
main [role="tabpanel"] :is(.legend,.pds-chart-focus) span:is([style*="#be185d" i],[style*="rgb(190, 24, 93)"]){color:#f18dbd!important}
@media(max-width:520px){
  main #panel-2 .pds-preview-facts{gap:8px}
  main #panel-2 .pds-preview-fact{padding:9px}
  main #panel-2 .pds-preview-fact strong{font-size:13px}
  main #panel-2 .pds-preview-fx-grid .kpi b{font-size:18px}
}
/* Adaptive control history: a full-scale step plot with actual defensive
   intervals, distinct from daily return charts. */
main #panel-1 .pds-adaptive-control{padding:19px}
main #panel-1 .pds-adaptive-control .pds-decision-section{margin:0}
main #panel-1 .pds-adaptive-control svg.pds-decision-chart{max-height:280px;margin:10px 0 0}
main #panel-1 .pds-adaptive-control .pds-risk-facts{display:flex;flex-wrap:wrap;gap:8px 24px;margin:0 0 4px}
main #panel-1 .pds-adaptive-control .pds-risk-fact{display:flex;align-items:baseline;gap:8px;font-size:12px;color:var(--muted)}
main #panel-1 .pds-adaptive-control .pds-risk-fact strong{color:#edf5f8;font-size:17px;font-weight:650;font-variant-numeric:tabular-nums}
main #panel-1 .pds-adaptive-control .pds-risk-fact:last-child strong{color:#f2bd70}
main #panel-1 .pds-risk-normal{stroke:#65c9ba;stroke-width:2.6;fill:none;stroke-linecap:round;stroke-linejoin:round;vector-effect:non-scaling-stroke}
main #panel-1 .pds-risk-reduced{stroke:#f2bd70;stroke-width:2.6;fill:none;stroke-linecap:round;stroke-linejoin:round;vector-effect:non-scaling-stroke}
main #panel-1 .pds-risk-shade{fill:#f2bd70;fill-opacity:.16}
main #panel-1 .pds-risk-dot{fill:#f2bd70;stroke:#10212c;stroke-width:1.5;vector-effect:non-scaling-stroke}
main #panel-1 .pds-risk-baseline{stroke:#56717e;stroke-width:1;stroke-dasharray:4 4}
main #panel-1 .pds-risk-key{display:flex;flex-wrap:wrap;gap:6px 18px;margin:4px 0 8px;color:#a9c1ce;font-size:12px}
main #panel-1 .pds-risk-key span{display:inline-flex;align-items:center;gap:7px}
main #panel-1 .pds-risk-key i{width:19px;height:3px;border-radius:2px;display:inline-block;background:#65c9ba}
main #panel-1 .pds-risk-key span+span i{background:#f2bd70}
main #panel-1 .pds-risk-event-list{display:flex;flex-wrap:wrap;gap:6px 10px;margin:8px 0 10px;font-size:12px;color:#a3b8c5}
main #panel-1 .pds-risk-event-list span{border:1px solid #3c4a4d;border-radius:6px;padding:5px 9px;background:#172b35}
main #panel-1 .pds-risk-event-list b{color:#f2bd70;margin-left:7px;font-variant-numeric:tabular-nums}
main #panel-1 .pds-risk-pending b{color:#f2bd70}
main #panel-1 .pds-adaptive-pending-note{margin:-5px 0 15px;font-size:12px;color:#a3b8c5;line-height:1.55}
@media(max-width:520px){
  main #panel-1 .pds-adaptive-control{padding:13px}
  main #panel-1 .pds-adaptive-control .pds-risk-facts{gap:6px 12px}
  main #panel-1 .pds-adaptive-control .pds-risk-fact{font-size:11px;gap:5px}
  main #panel-1 .pds-adaptive-control .pds-risk-fact strong{font-size:14px}
  main #panel-1 .pds-risk-event-list{font-size:11px}
}
/* Preview/FX only: keep the accepted Core and Adaptive views untouched. */
main #panel-2 .pds-preview-facts{grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
main #panel-2 .pds-preview-fact{padding:12px}
main #panel-2 .pds-preview-summary[data-state="PENDING_SOURCE_PREVIEW"] .pds-preview-fact strong{color:#f2bd70}
main #panel-2 .pds-preview-fx-grid .kpi:last-child{border-top-color:#bda16e}
main #panel-3 .pds-fx-compare{grid-template-columns:repeat(2,minmax(0,1fr));align-items:start}
main #panel-3 .pds-fx-compare svg.chart{margin:8px 0 0}
main #panel-3 .pds-fx-compare .pds-chart-tick{font-size:15px}
main #panel-3 .pds-fx-compare svg.chart polyline{vector-effect:non-scaling-stroke}
main #panel-3 .pds-fx-compare .legend{font-size:13px;gap:12px}
main #panel-3 .pds-fx-clock{display:flex;flex-wrap:wrap;gap:6px 22px;margin:0 0 15px;color:#a3b8c5;font-size:12px}
main #panel-3 .pds-fx-clock b{color:#dce8ee;font-weight:600}
main #panel-3 .pds-fx-decision-key{display:flex;flex-wrap:wrap;gap:8px 20px;margin:8px 0 10px;color:#a3b8c5;font-size:12px}
main #panel-3 .pds-fx-decision-key span{display:inline-flex;align-items:center;gap:6px}
main #panel-3 .pds-fx-decision-key i{display:inline-block;width:19px;height:3px;border-radius:2px}
main #panel-3 .pds-fx-low{color:#82b0e9}
main #panel-3 .pds-fx-mid{color:#65c9ba}
main #panel-3 .pds-fx-high{color:#f2bd70}
main #panel-3 .pds-fx-next b{color:#f2bd70}
main #panel-3 #fx-current tbody td:nth-child(n+2){font-variant-numeric:tabular-nums}
@media(max-width:1500px){main #panel-3 .pds-fx-compare{grid-template-columns:minmax(0,1fr)}}
@media(max-width:950px){main #panel-2 .pds-preview-facts{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:520px){main #panel-3 .pds-fx-compare .pds-chart-tick{font-size:19px}main #panel-2 .pds-preview-fact{padding:9px}main #panel-3 .pds-fx-clock{font-size:11px}}

/* Final detail views: reader-only presentation; preserve all native rows/series. */
main #panel-4 .pds-detail-section,main #panel-5 .pds-detail-section{font-size:12px;font-weight:650;letter-spacing:.045em;text-transform:uppercase;color:#a7c4ce;margin:25px 0 10px;padding-bottom:7px;border-bottom:1px solid #304754}
main #panel-4 .pds-detail-section:first-of-type{margin-top:18px}
main #panel-4>.card,main #panel-5>.card{margin-bottom:16px}
main #panel-4 .card h3,main #panel-5 .card h3{font-size:15px;margin-bottom:14px}
main #panel-4 .pds-detail-label,main #panel-5 .pds-detail-label{font-size:12px;font-weight:650;line-height:1.4;color:#b9cdd8;margin:18px 0 9px}
main #panel-4 .pds-detail-label:first-of-type{margin-top:4px}
main #panel-4 .pds-performance-reference .table-wrap+.table-wrap{margin-top:18px}
main #panel-4 .pds-performance-reference .pds-reader-context{margin-bottom:16px}
main #panel-4 .pds-performance-reference .pds-chart-period{margin-bottom:18px}
main #panel-4 .card svg.chart,main #panel-5 .card svg.chart{margin-top:0}
main #panel-4 .card .legend,main #panel-5 .pds-portfolio-history .legend{margin:4px 0 12px;gap:7px 16px}
main #panel-4 .pds-chart-focus{padding:10px 12px;line-height:1.65;gap:3px 16px}
main #panel-4 .pds-chart-period{margin:8px 0 0}
main #panel-4 table th,main #panel-4 table td{padding:10px 11px}
main #panel-4 table th:not(:first-child),main #panel-4 table td:not(:first-child){text-align:right}
main #panel-4 table :is(th,td):first-child{white-space:normal;min-width:118px}
main #panel-4 :is(#common-metrics,#native-metrics,#reference-metrics,#trailing) :is(th,td):first-child{min-width:185px}
main #panel-4 :is(#common-metrics,#native-metrics,#reference-metrics) :is(th,td):nth-child(2),
main #panel-4 :is(#common-metrics,#native-metrics,#reference-metrics) :is(th,td):nth-child(3){text-align:center;white-space:nowrap}
main #panel-4 :is(#annual,#monthly,#reference-annual,#reference-monthly) td{white-space:nowrap}
main #panel-4 table td.pds-unavailable-period{color:#91a4b1;font-size:10.5px;font-weight:450;white-space:normal;line-height:1.4}
main #panel-4 .pds-common-chart polyline:is([stroke="#64748b"],[stroke="#be185d"]){stroke-dasharray:5 3;stroke-width:1.6;opacity:.82}
main #panel-4 .pds-common-chart polyline{vector-effect:non-scaling-stroke}
main #panel-5 .pds-portfolio-targets table{table-layout:fixed}
main #panel-5 .pds-portfolio-targets :is(th,td):not(:first-child){text-align:right;padding-right:22px}
main #panel-5 .pds-portfolio-targets td:first-child{font-weight:650}
main #panel-5 .pds-portfolio-targets td.pds-weight-active{color:#dceeea;font-weight:650}
main #panel-5 table td.pds-weight-zero{color:#91a4b1;font-weight:450}
main #panel-5 .pds-portfolio-history .pds-history-table{margin:0 0 16px}
main #panel-5 .pds-portfolio-history .pds-chart-period{margin:7px 0 15px}
main #panel-5 .pds-portfolio-history tr.pds-official-weight-row td{background:#193440;color:#dceeea}
main #panel-5 .pds-portfolio-history tr.pds-official-weight-row td.pds-weight-zero{color:#9caeb8}
main #panel-5 .pds-portfolio-history table[id^="hist-"] :is(th,td):nth-child(n+4){text-align:right}
main #panel-5 .pds-portfolio-history table[id$="-groups"] :is(th,td):nth-child(n+3){text-align:right}
main #panel-5 svg.chart polygon[fill="#2563eb"]{fill:#718ba4}
main #panel-5 svg.chart polygon[fill="#0f766e"]{fill:#398c8b}
main #panel-5 svg.chart polygon[fill="#d97706"]{fill:#b39a6b}
main #panel-5 svg.chart polygon[fill="#7c3aed"]{fill:#81769d}
main #panel-5 .legend span:is([style*="#2563eb" i],[style*="rgb(37, 99, 235)"]){color:#a8bcd0!important}
main #panel-5 .legend span:is([style*="#0f766e" i],[style*="rgb(15, 118, 110)"]){color:#76c1bc!important}
main #panel-5 .legend span:is([style*="#d97706" i],[style*="rgb(217, 119, 6)"]){color:#d2b98a!important}
main #panel-5 .legend span:is([style*="#7c3aed" i],[style*="rgb(124, 58, 237)"]){color:#b5abc9!important}
main #panel-5 .pds-workbook-link{display:inline-flex;align-items:center;padding:9px 14px;border:1px solid #426371;border-radius:7px;text-decoration:none;font-weight:600}
main #panel-5 .pds-workbook-link:hover{background:#1b3341}
main #panel-2 .pds-preview-summary:not([data-state="PENDING_SOURCE_PREVIEW"]) .pds-preview-facts{grid-template-columns:repeat(3,minmax(0,1fr))}
main #panel-2 .pds-preview-fx-grid .pds-fx-indicative b{color:#f2bd70}
@media(max-width:820px){
 main #panel-4 table th,main #panel-4 table td{padding:9px 8px}
 main #panel-4 .pds-detail-section,main #panel-5 .pds-detail-section{margin-top:20px}
 main #panel-2 .pds-preview-summary:not([data-state="PENDING_SOURCE_PREVIEW"]) .pds-preview-facts{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media(max-width:520px){
 main #panel-2 .pds-preview-summary:not([data-state="PENDING_SOURCE_PREVIEW"]) .pds-preview-facts{grid-template-columns:minmax(0,1fr)}
 main #panel-4 .pds-chart-focus{gap:3px 9px}
}

/* Active Preview: keep all four original value columns visible on phones. */
main #panel-2 .pds-preview-tables{margin:0 0 var(--pds-card-gap)}
main #panel-2 .pds-preview-tables .card h3{margin-bottom:13px}
main #panel-2 .pds-preview-tables table :is(th,td){padding:9px 8px}
main #panel-2 .pds-preview-tables table th{white-space:normal;line-height:1.3}
main #panel-2 .pds-preview-tables table td{white-space:nowrap}
main #panel-2 .pds-preview-tables table td:not(:first-child){text-align:right}
main #panel-2 .pds-preview-tables table th:not(:first-child){text-align:right}
main #panel-2 .pds-preview-tables .pds-preview-delta{min-width:0}
@media(max-width:520px){
 main #panel-2 .pds-preview-tables table{min-width:0;width:100%;table-layout:fixed}
 main #panel-2 .pds-preview-tables table :is(th,td){padding:8px 4px;font-size:11px}
 main #panel-2 .pds-preview-tables table th:first-child{width:16%}
 main #panel-2 .pds-preview-tables table th:nth-child(2),
 main #panel-2 .pds-preview-tables table th:nth-child(3){width:27%}
 main #panel-2 .pds-preview-tables table th:nth-child(4){width:30%}
 main #panel-2 .pds-preview-tables table td{letter-spacing:-.15px}
}
@media(max-width:360px){
 main #panel-2 .pds-preview-tables .card{padding:10px}
 main #panel-2 .pds-preview-tables table :is(th,td){font-size:10px;padding-inline:3px}
}

/* Compact current-value tables fit narrow phones; long history tables retain scroll. */
@media(max-width:520px){
 main #panel-5 #portfolio-targets{min-width:0;width:100%;table-layout:fixed}
 main #panel-5 .pds-portfolio-targets :is(th,td){padding:8px 7px;font-size:11px;white-space:normal}
 main #panel-5 .pds-portfolio-targets :is(th,td):not(:first-child){padding-right:8px}
 main #panel-3 #fx-current{min-width:0;width:100%;table-layout:fixed}
 main #panel-3 #fx-current :is(th,td){padding:8px 3px;font-size:11px;white-space:normal;overflow-wrap:normal}
 main #panel-3 #fx-current td{white-space:nowrap}
 main #panel-3 #fx-current th{line-height:1.3}
}
@media(max-width:360px){main #panel-3 #fx-current :is(th,td){font-size:10px;padding-inline:2px}}

/* Calendar return matrix: one selected series, exact published monthly and annual cells. */
main #panel-4 .pds-monthly-calendar{min-width:0}
main #panel-4 .pds-monthly-calendar .pds-filter-bar{margin:0 0 12px}
main #panel-4 .pds-monthly-calendar select{max-width:100%;min-width:0}
main #panel-4 .pds-monthly-calendar .table-wrap{max-height:none}
main #panel-4 .pds-monthly-calendar table.pds-month-matrix{min-width:850px;width:100%;table-layout:fixed}
main #panel-4 .pds-month-matrix :is(th,td){padding:10px 5px;text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}
main #panel-4 .pds-month-matrix :is(th,td):first-child{width:56px;min-width:56px;position:sticky;left:0;z-index:1;text-align:left;background:#10212c;box-shadow:1px 0 0 var(--line)}
main #panel-4 .pds-month-matrix thead th:first-child{z-index:2;background:#1a303d}
main #panel-4 .pds-month-matrix tbody tr:nth-child(even) th:first-child{background:#142632}
main #panel-4 .pds-month-matrix tbody tr:hover th:first-child{background:#1b3341}
main #panel-4 .pds-month-matrix tbody th{font-weight:650;font-size:12px;color:#dce8ee}
main #panel-4 .pds-month-matrix :is(th,td):last-child{width:99px;border-left:1px solid #304754;font-weight:650;background:#172e39}
main #panel-4 .pds-month-matrix td.pds-month-missing{color:#849aa7;font-weight:400}
main #panel-4 .pds-monthly-calendar .pds-reader-context{margin:10px 0 0}
main #panel-4 .pds-monthly-calendar details{margin-top:13px}
main #panel-4 .pds-monthly-calendar details summary{cursor:pointer;font-size:12px;color:#a9c9d7;padding:5px 0}
main #panel-4 .pds-monthly-calendar details[open] .table-wrap{margin-top:9px;max-height:420px}
@media(max-width:520px){
 main #panel-4 .pds-monthly-calendar .pds-filter-bar label{flex-wrap:wrap}
 main #panel-4 .pds-month-matrix :is(th,td){font-size:11px;padding:9px 5px}
}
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
    ["#panel-1", "Effective state", "Effective adaptive state"],
    ["#panel-1", "Effective risk budget", "Effective risk budget"],
    ["#panel-3", "Effective hedge target", "Effective FX hedge target"],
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
  const full=readerData(doc)?.cockpit?.full;
  const ids=["CORE_USD","ADAPTIVE_USD","CORE_DYNAMIC_KRW","ADAPTIVE_DYNAMIC_KRW"];
  const names=["PDS Core · USD","PDS Adaptive · USD","Core + Dynamic FX · KRW","Adaptive + Dynamic FX · KRW"];
  if(full&&rows.every(r=>{const id=ids[names.indexOf(cellText(r.cells[0]))];const v=full[id]?.metrics?.terminal;return typeof v==="number"&&Number.isFinite(v)&&v>0;})){
    const th=doc.createElement("th");th.scope="col";th.textContent="Cumulative";overview.tHead.rows[0].insertBefore(th,overview.tHead.rows[0].cells[5]);
    for(const row of rows){const id=ids[names.indexOf(cellText(row.cells[0]))],v=full[id].metrics!.terminal!;const td=row.insertCell(5);td.textContent=((v-1)*100).toFixed(2)+"%";}
  }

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
  type Series = {completed_daily?:Daily[];completed_monthly?:{month:string;net_return:number}[];current_mtd?:number|null;current_through?:string;end?:string};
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
    const hasMtd=typeof through==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(through)&&through>last.date&&through<=market&&through.slice(0,7)===nextMonth&&typeof series.current_mtd==="number"&&Number.isFinite(series.current_mtd)&&series.current_mtd>-1;
    const date=hasMtd?through:last.date;
    if(date.slice(0,4)!==market.slice(0,4))return null;
    const priorYear=String(Number(date.slice(0,4))-1);
    const base=[...daily].reverse().find(p=>p.date.startsWith(priorYear+"-12-"));
    const months=series.completed_monthly??[],monthIds=new Set(months.map(m=>m.month));
    const completedMonths=last.date.slice(0,4)===date.slice(0,4)?Number(last.date.slice(5,7)):0;
    const contiguous=Array.from({length:completedMonths},(_,i)=>date.slice(0,4)+"-"+String(i+1).padStart(2,"0")).every(month=>monthIds.has(month));
    if(!base||(!monthIds.has(priorYear+"-12")&&last.date!==base.date)||!contiguous||!Number.isFinite(base.wealth)||base.wealth<=0||last.date<base.date)return null;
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
  note.textContent="Current MTD: prior month-end close to the latest valid mark. Current YTD: prior year-end close to "+(dates.length===1?dates[0]:"the latest valid current-year valuation")+". "+(valid.length&&valid.every(x=>x.hasMtd)?"Includes current MTD.":"Includes current MTD when available; unavailable current-year returns are not zero.")+" Longer-term statistics use each portfolio’s completed history; compare common dates in Performance.";
  table.closest("article")?.append(note);
}

function reorderOverview(doc:Document) {
  const table=doc.getElementById("overview") as HTMLTableElement|null;if(!table?.tHead||!table.tBodies[0])return;
  const old=tableHeaders(table),desired=["Portfolio","History from","Current MTD","Current YTD","Latest completed month","Cumulative","CAGR","Volatility","Sharpe","MDD","Calmar"];
  if(old.length!==desired.length||!desired.every(x=>old.includes(x)))return;
  const indices=desired.map(x=>old.indexOf(x));
  for(const row of Array.from(table.rows)){const cells=Array.from(row.cells);if(cells.length!==old.length)return;for(const index of indices)row.append(cells[index]);}
  table.tHead.rows[0].cells[1].textContent="History from";
  table.tHead.rows[0].cells[4].textContent="Last completed month";
  table.tHead.rows[0].cells[7].textContent="Ann. volatility";
  table.tHead.rows[0].cells[8].title="Annualized Sharpe ratio, risk-free rate = 0";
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

// Present exact source-owned daily paths on a calendar-time axis. Match the
// native plotted coordinates before replacing them; never change portfolio data.
type ReaderPoint = { date:string; wealth:number; drawdown:number };
type ReaderSeries = { completed_daily?:ReaderPoint[];metrics?:{terminal?:number} };
type ReaderNext = { status?:string; execution?:string|null; state?:string|null; risk_budget?:number|null; core?:Record<string,number>|null; adaptive?:Record<string,number>|null; fx?:{hedge_ratio?:number; observation_date?:string; state_type?:string}; pending_dependency?:string; fx_prospective_execution?:string };
type ReaderData = { meta?:{portfolio_version_lineage?:{market_through?:string;effective_execution_close?:string;signal_period?:string}}; cockpit?:{assets?:string[];full?:Record<string,ReaderSeries>;common?:Record<string,ReaderSeries>;blend?:Record<string,ReaderSeries>;references?:{full?:Record<string,ReaderSeries>};next_target?:ReaderNext;effective?:{core?:Record<string,number>;adaptive?:Record<string,number>;core_drift?:Record<string,number>;adaptive_drift?:Record<string,number>;state?:string;risk_budget?:number;fx?:{hedge_ratio?:number; observation_date?:string}};fx_comparison?:Record<string,{completed_daily?:{date:string;unhedged:number;fixed_net:number;dynamic_net:number}[]}>;history?:Record<string,{status:string;holding_period:string}[]>} };
function readerData(doc:Document):ReaderData|undefined {
  return (doc.defaultView as unknown as {PDL_DATA?:ReaderData})?.PDL_DATA;
}
function svgLabel(svg:SVGSVGElement,x:number,y:number,value:string,anchor:string,secondary=false) {
  const node=svg.ownerDocument.createElementNS("http://www.w3.org/2000/svg","text");
  node.setAttribute("x",String(x));node.setAttribute("y",String(y));node.setAttribute("text-anchor",anchor);
  node.setAttribute("class","pds-chart-tick"+(secondary?" pds-chart-secondary":""));node.textContent=value;svg.append(node);
}
function svgGrid(svg:SVGSVGElement,x1:number,x2:number,y:number,before:Element) {
  const node=svg.ownerDocument.createElementNS("http://www.w3.org/2000/svg","line");
  for(const [k,v] of Object.entries({x1,x2,y1:y,y2:y}))node.setAttribute(k,String(v));
  node.setAttribute("class","pds-axis-grid");svg.insertBefore(node,before);
}
function addCalendarAxis(svg:SVGSVGElement,dates:string[],left:number,right:number,bottom:number) {
  const ms=dates.map(d=>Date.parse(d.length===7?d+"-01":d));
  if(ms.length<2||ms.some((d,i)=>!Number.isFinite(d)||(i>0&&d<=ms[i-1])))return;
  const first=ms[0],last=ms[ms.length-1],span=last-first;
  const a=new Date(first).getUTCFullYear(),b=new Date(last).getUTCFullYear();
  const stride=Math.max(1,Math.ceil((b-a)/6));
  // Full years on long histories; quarter/month anchors on short histories.
  const ticks:{at:number;label:string}[]=[];
  if(b-a>=2){
    for(let y=Math.ceil(a/stride)*stride;y<=b;y+=stride){
      const at=Date.UTC(y,0,1);if(at>=first&&at<=last)ticks.push({at,label:String(y)});
    }
  }else{
    const count=Math.max(1,Math.ceil(span/(86400000*30.4375))),step=Math.max(1,Math.ceil(count/5));
    let d=new Date(first),month=d.getUTCMonth(),year=d.getUTCFullYear();
    for(let i=0;i<=count+1;i+=step){
      const at=Date.UTC(year,month+i,1);if(at>=first&&at<=last)ticks.push({at,label:new Date(at).toISOString().slice(0,7)});
    }
  }
  ticks.forEach((t,i)=>svgLabel(svg,left+(right-left)*(t.at-first)/span,bottom,t.label,"middle",i%2===1));
  const period=svg.ownerDocument.createElement("p");
  period.className="pds-chart-period";period.textContent="Completed history: "+dates[0]+" to "+dates[dates.length-1];svg.after(period);
}
type DisplayLine={label:string;color:string;values:number[]};
function chartInspection(svg:SVGSVGElement,dates:string[],lines:DisplayLine[],percent:boolean,left:number,right:number,top:number,bottom:number) {
  const doc=svg.ownerDocument,ns="http://www.w3.org/2000/svg";
  if(dates.length<2||lines.some(s=>s.values.length!==dates.length))return;
  const times=dates.map(d=>Date.parse(d)),first=times[0],last=times[times.length-1];
  if(!(last>first))return;
  const focus=doc.createElement("div");focus.className="pds-chart-focus";focus.setAttribute("aria-live","off");svg.after(focus);
  const cursor=doc.createElementNS(ns,"line");cursor.setAttribute("stroke","#64748b");cursor.setAttribute("stroke-dasharray","3 3");cursor.setAttribute("y1",String(top));cursor.setAttribute("y2",String(bottom));cursor.setAttribute("visibility","hidden");svg.append(cursor);
  const overlay=doc.createElementNS(ns,"rect");for(const [k,v] of Object.entries({x:left,y:top,width:right-left,height:bottom-top,fill:"transparent"}))overlay.setAttribute(k,String(v));svg.append(overlay);
  svg.setAttribute("tabindex","0");svg.setAttribute("aria-description","Use left and right arrow keys to inspect daily values.");
  let index=dates.length-1;
  function show(i:number,active:boolean){
    index=Math.max(0,Math.min(dates.length-1,i));const x=left+(right-left)*(times[index]-first)/(last-first);
    cursor.setAttribute("x1",String(x));cursor.setAttribute("x2",String(x));cursor.setAttribute("visibility",active?"visible":"hidden");
    const date=doc.createElement("b");date.textContent=dates[index];focus.replaceChildren(date);
    for(const line of lines){const el=doc.createElement("span"),v=line.values[index];el.textContent=line.label+" "+(percent?(100*v).toFixed(2)+"%":v.toFixed(2)+"×");el.style.color=line.color;focus.append(el);}
  }
  overlay.addEventListener("pointermove",ev=>{
    const r=svg.getBoundingClientRect(),vb=svg.viewBox.baseVal;if(!r.width||!vb.width)return;
    const x=(ev.clientX-r.left)*vb.width/r.width,target=first+(last-first)*Math.max(0,Math.min(1,(x-left)/(right-left)));
    let lo=0,hi=times.length-1;while(lo<hi){const mid=(lo+hi)>>1;if(times[mid]<target)lo=mid+1;else hi=mid;}
    if(lo>0&&target-times[lo-1]<times[lo]-target)lo--;show(lo,true);
  });overlay.addEventListener("pointerleave",()=>show(dates.length-1,false));
  svg.onkeydown=ev=>{if(!["ArrowLeft","ArrowRight","Home","End"].includes(ev.key))return;ev.preventDefault();show(ev.key==="Home"?0:ev.key==="End"?dates.length-1:index+(ev.key==="ArrowLeft"?-1:1),true);};
  show(index,false);
}
function performanceRange(doc:Document,handlers:((years:number)=>void)[]) {
  const panel=doc.getElementById("panel-4");
  if(!panel||!handlers.length||panel.querySelector(".pds-performance-range"))return;
  const bar=doc.createElement("div");bar.className="pds-filter-bar pds-performance-range";
  const label=doc.createElement("label");label.textContent="Chart period";const select=doc.createElement("select");select.setAttribute("aria-label","Performance chart period");
  for(const [value,title] of [["0","Full history"],["5","5 years"],["3","3 years"],["1","1 year"]]){const o=doc.createElement("option");o.value=value;o.textContent=title;select.append(o);}
  label.append(select);const note=doc.createElement("span");note.textContent="Charts only · tables retain their labeled full history";bar.append(label,note);panel.querySelector("h2")?.after(bar);
  select.addEventListener("change",()=>handlers.forEach(f=>f(Number(select.value))));
}

function restorePerformanceCharts(doc:Document) {
  const c=readerData(doc)?.cockpit;if(!c?.common)return;
  const common=Object.values(c.common),all=[...common,...Object.values(c.blend??{})],refs=Object.values(c.references?.full??{});
  const handlers:((years:number)=>void)[]=[];
  const charts=Array.from(doc.querySelectorAll<SVGSVGElement>('svg[aria-label="wealth on identical daily dates"],svg[aria-label="drawdown on identical daily dates"]'));
  for(const svg of charts){
    if(svg.getAttribute("viewBox")!=="0 0 790 240"||svg.querySelector("path")?.getAttribute("d")!=="M72 37V205H762")continue;
    const key=svg.getAttribute("aria-label")?.startsWith("drawdown")?"drawdown":"wealth";
    const paths=Array.from(svg.querySelectorAll("polyline")),labels=Array.from(svg.querySelectorAll("text"));
    const inCore=!!svg.closest("#panel-0"),inRef=!!svg.closest("article")?.querySelector("#reference-metrics");
    const series=inCore?common:inRef?refs:all;
    const rows=series.map(q=>q.completed_daily??[]),first=rows[0];
    if(!first||first.length<2||paths.length!==rows.length||labels.length!==4||
       !rows.every(row=>row.length===first.length&&row.every((p,i)=>p.date===first[i].date&&Number.isFinite(p[key]))))continue;
    const dates=first.map(p=>p.date),times=dates.map(d=>Date.parse(d));
    if(times.some((d,i)=>!Number.isFinite(d)||(i>0&&d<=times[i-1]))||labels[2].textContent!==dates[0]||labels[3].textContent!==dates.at(-1))continue;
    const seed=key==="drawdown"?0:1,values=rows.flatMap(row=>row.map(p=>p[key]));
    const lo=Math.min(seed,...values),hi=Math.max(lo+.0001,seed,...values);
    if(!rows.every((row,i)=>{
      const xy=paths[i].getAttribute("points")?.trim().split(/\s+/)??[];
      return xy.length===row.length&&row.every((p,j)=>{
        const [x,y]=xy[j].split(",").map(Number);
        return Math.abs(x-(72+690*j/(row.length-1)))<.02&&Math.abs(y-(205-168*(p[key]-lo)/(hi-lo)))<.02;
      });
    }))continue;
    // Exact source-path parity was established above. Full history keeps the
    // certified wealth levels. A shorter view rebases to its first actual close.
    const legend=Array.from(svg.parentElement?.querySelectorAll<HTMLElement>(".legend span")??[]);
    // The reference card contains two legends; select the one following this SVG.
    const nativeLegend=svg.nextElementSibling?.classList.contains("legend")?Array.from(svg.nextElementSibling.querySelectorAll("span")):legend.slice(0,paths.length);
    const names=paths.map((path,i)=>({label:nativeLegend[i]?.textContent?.replace(/^●\s*/,"").trim()??"Portfolio "+(i+1),color:path.getAttribute("stroke")??"#2563eb"}));
    const initial=svg.cloneNode(true) as SVGSVGElement;
    const draw=(years:number)=>{
      let start=0;
      if(years>0){const cutoff=new Date(times[times.length-1]);cutoff.setUTCFullYear(cutoff.getUTCFullYear()-years);start=Math.max(0,times.findIndex(t=>t>=cutoff.getTime()));}
      if(dates.length-start<2)start=0;
      const sd=dates.slice(start),ts=times.slice(start),display=rows.map(row=>row.slice(start).map(p=>key==="wealth"&&start>0?p.wealth/row[start].wealth:p[key]));
      const vals=display.flat(),minimum=Math.min(seed,...vals),maximum=Math.max(minimum+.0001,seed,...vals);
      const rough=(maximum-minimum)/5,mag=10**Math.floor(Math.log10(rough)),step=([1,2,2.5,5,10].find(n=>n*mag>=rough)??10)*mag;
      const lower=Math.floor(minimum/step+1e-10),upper=Math.max(lower+1,Math.ceil(maximum/step-1e-10));
      if(!Number.isFinite(step)||upper-lower>10)return;
      const y=(v:number)=>205-168*(v-lower*step)/((upper-lower)*step);
      const x=(j:number)=>72+690*(ts[j]-ts[0])/(ts[ts.length-1]-ts[0]);
      const precision=Math.min(6,Math.max(0,Math.ceil(-Math.log10(step*(key==="drawdown"?100:1)))+(Math.abs(step/mag-2.5)<1e-9?1:0)));
      // Replace only the chart DOM, keeping source objects and original legends.
      let el=svg;
      if(svg.dataset.readerChart==="true"){
        for(const n of Array.from(svg.parentElement?.children??[]))if((n as HTMLElement).dataset?.pdsChartFor===svg.id)n.remove();
        const copy=initial.cloneNode(true) as SVGSVGElement;svg.replaceChildren(...Array.from(copy.childNodes));el=svg;
      }
      const pl=Array.from(el.querySelectorAll("polyline"));if(pl.length!==display.length)return;
      const textNodes=Array.from(el.querySelectorAll("text"));textNodes.forEach(n=>n.remove());
      display.forEach((row,i)=>pl[i].setAttribute("points",row.map((v,j)=>x(j).toFixed(3)+","+y(v).toFixed(3)).join(" ")));
      for(let k=lower;k<=upper;k++){const v=k*step,yy=y(v);svgGrid(el,72,762,yy,pl[0]);svgLabel(el,65,yy+4,(key==="drawdown"?100*v:v).toFixed(precision)+(key==="drawdown"?"%":"×"),"end");}
      addCalendarAxis(el,sd,72,762,228);
      const period=el.nextElementSibling as HTMLElement|null;if(period?.classList.contains("pds-chart-period")){period.dataset.pdsChartFor=svg.id;if(start>0)period.textContent+=(key==="wealth"?" · rebased at first displayed close":" · drawdown from historical peak");}
      chartInspection(el,sd,names.map((n,i)=>({...n,values:display[i]})),key==="drawdown",72,762,37,205);
      const focus=el.nextElementSibling as HTMLElement|null;if(focus?.classList.contains("pds-chart-focus"))focus.dataset.pdsChartFor=svg.id;
      svg.dataset.readerChart="true";
    };
    svg.id="pds-performance-svg-"+charts.indexOf(svg);
    // Replace chart children on range changes; reassign the keyboard handler.
    draw(0);
    if(!inCore)handlers.push(draw);
  }
  performanceRange(doc,handlers);
  // Allocation is a monthly sequence, not a daily wealth path. Keep the
  // native polygons and expose the matching intermediate calendar labels.
  for(const svg of Array.from(doc.querySelectorAll<SVGSVGElement>('svg[aria-label="Asset class allocation through time"]'))){
    const table=svg.closest("article")?.querySelector<HTMLTableElement>('table[id^="hist-"]');
    const history=c.history?.[table?.id.replace(/^hist-/,"")??""];
    if(!history||svg.getAttribute("viewBox")!=="0 0 790 240")continue;
    const dates=history.filter(row=>["HISTORY","OFFICIAL"].includes(row.status)).map(row=>row.holding_period);
    const labels=Array.from(svg.querySelectorAll("text")),poly=svg.querySelector("polygon");
    if(dates.length<2||!poly||labels.length!==4||labels[2].textContent!==dates[0]||labels[3].textContent!==dates.at(-1)||
       !dates.every((d,i)=>i===0||Number(d.slice(0,4))*12+Number(d.slice(5,7))-(Number(dates[i-1].slice(0,4))*12+Number(dates[i-1].slice(5,7)))===1))continue;
    // Equal monthly spacing in the source: use the original polygon x mapping.
    labels.slice(2).forEach(n=>n.remove());labels.slice(0,2).forEach(n=>n.classList.add("pds-chart-tick"));
    for(const v of [.25,.5,.75]){const y=205-168*v;svgLabel(svg,56,y+4,String(v*100)+"%","end");}
    const start=Number(dates[0].slice(0,4)),end=Number(dates[dates.length-1].slice(0,4)),stride=Math.max(1,Math.ceil((end-start)/6));
    const tickIndices=dates.map((d,i)=>({d,i})).filter(q=>q.d.endsWith("-01")&&Number(q.d.slice(0,4))%stride===0);
    if(tickIndices.length)tickIndices.forEach((q,i)=>svgLabel(svg,62+690*q.i/(dates.length-1),228,q.d.slice(0,4),"middle",i%2===1));
    else svgLabel(svg,62,228,dates[0],"start");
    const period=doc.createElement("p");period.className="pds-chart-period";period.textContent="Executed target allocations: "+dates[0]+" to "+dates[dates.length-1];svg.after(period);
  }
}
// Restore allocation-control history from the published execution-date table.
function renderAdaptiveRiskHistory(doc:Document,table:HTMLTableElement,rows:{date:string;raw:string}[]):boolean{
  const panel=table.closest<HTMLElement>("#panel-1"),history=table.closest<HTMLElement>("article.card"),book=panel?.querySelector<HTMLElement>(".pds-adaptive-book");
  if(!panel||!history||!book||rows.length<2)return false;
  const first=Date.parse(rows[0].date),last=Date.parse(rows[rows.length-1].date);
  if(!(last>first))return false;
  const values=rows.map(r=>Number.parseFloat(r.raw)),reduced=rows.filter((_,i)=>values[i]<100);
  const card=doc.createElement("article");card.className="card pds-adaptive-control";
  const heading=doc.createElement("h3");heading.textContent="Risk-control history";
  const facts=doc.createElement("div");facts.className="pds-risk-facts";
  const minimum=rows[values.indexOf(Math.min(...values))].raw;
  for(const [label,value] of [["Latest executed",rows[rows.length-1].raw],["Reduced-budget decisions",reduced.length+" / "+rows.length],["Minimum budget",minimum]]){
    const item=doc.createElement("div");item.className="pds-risk-fact";
    const l=doc.createElement("span");l.textContent=label;const b=doc.createElement("strong");b.textContent=value;item.append(l,b);facts.append(item);
  }
  const ns="http://www.w3.org/2000/svg",svg=doc.createElementNS(ns,"svg");
  svg.setAttribute("viewBox","0 0 790 218");svg.setAttribute("class","chart pds-decision-chart");svg.setAttribute("role","img");svg.setAttribute("aria-label","Adaptive risk budget by execution date, full 0 to 100 percent scale");
  const left=60,right=765,top=25,bottom=180;
  const x=(d:string)=>left+(right-left)*(Date.parse(d)-first)/(last-first);
  const y=(v:number)=>bottom-(bottom-top)*v/100;
  const add=(tag:string,attrs:Record<string,string|number>)=>{const el=doc.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));svg.append(el);return el;};
  for(const v of [0,25,50,75,100]){
    add("line",{x1:left,x2:right,y1:y(v),y2:y(v),class:v===100?"pds-risk-baseline":"pds-axis-grid"});
    svgLabel(svg,left-9,y(v)+4,v+"%","end");
  }
  // Draw only intervals between actual executions; do not extrapolate the final decision.
  for(let i=0;i<rows.length-1;i++){
    const x1=x(rows[i].date),x2=x(rows[i+1].date),v=values[i],next=values[i+1];
    if(v<100){const shade=add("rect",{x:x1,y:y(100),width:x2-x1,height:y(v)-y(100),class:"pds-risk-shade"});const tip=doc.createElementNS(ns,"title");tip.textContent=rows[i].date+" to "+rows[i+1].date+" · "+rows[i].raw;shade.append(tip);}
    add("path",{d:"M "+x1+" "+y(v)+" H "+x2,class:v<100?"pds-risk-reduced":"pds-risk-normal"});
    if(v!==next)add("path",{d:"M "+x2+" "+y(v)+" V "+y(next),class:v<100||next<100?"pds-risk-reduced":"pds-risk-normal"});
  }
  for(let i=0;i<rows.length;i++)if(values[i]<100){
    const dot=add("circle",{cx:x(rows[i].date),cy:y(values[i]),r:3.6,class:"pds-risk-dot"});
    const tip=doc.createElementNS(ns,"title");tip.textContent=rows[i].date+" · "+rows[i].raw;dot.append(tip);
  }
  const key=doc.createElement("div");key.className="pds-risk-key";
  for(const label of ["100% risk budget","Reduced risk budget"]){const el=doc.createElement("span");el.append(doc.createElement("i"),doc.createTextNode(label));key.append(el);}
  const desc=doc.createElement("p");desc.className="pds-reader-context";desc.textContent="Monthly executed risk budget. Shading marks periods below 100%; the budget is an exposure limit, not realized volatility.";
  card.append(heading,facts,svg,key);
  addCalendarAxis(svg,rows.map(r=>r.date),left,right,207);
  if(reduced.length){
    const events=doc.createElement("div");events.className="pds-risk-event-list";
    const label=doc.createElement("div");label.className="pds-reader-context";label.textContent="Latest reduced-budget executions";
    for(const row of reduced.slice(-3).reverse()){const item=doc.createElement("span");item.textContent=row.date;const b=doc.createElement("b");b.textContent=row.raw;item.append(b);events.append(item);}
    card.append(label,events);
  }
  card.append(desc);
  const historyHeading=history.querySelector("h3");if(historyHeading)historyHeading.textContent="Monthly risk-budget decisions";
  panel.insertBefore(card,book);
  table.dataset.historyChart="true";return true;
}

function renderFxDecisionHistory(doc:Document,table:HTMLTableElement,rows:{date:string;raw:string}[]):boolean{
  const target=table.closest(".table-wrap");if(!target)return false;
  const values=rows.map(r=>Number.parseFloat(r.raw));
  if(!values.every(v=>[10,50,90].includes(v)))return false;
  const first=Date.parse(rows[0].date),last=Date.parse(rows[rows.length-1].date);if(last<=first)return false;
  const color=(v:number)=>v===10?"#82b0e9":v===90?"#f2bd70":"#65c9ba";
  const ns="http://www.w3.org/2000/svg",svg=doc.createElementNS(ns,"svg");
  svg.setAttribute("viewBox","0 0 790 218");svg.setAttribute("class","chart pds-decision-chart");svg.setAttribute("role","img");svg.setAttribute("aria-label","Monthly executed FX hedge targets");
  const left=60,right=765,top=23,bottom=180;
  const x=(date:string)=>left+(right-left)*(Date.parse(date)-first)/(last-first),y=(v:number)=>bottom-(bottom-top)*v/100;
  const add=(tag:string,attrs:Record<string,string|number>)=>{const el=doc.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));svg.append(el);return el;};
  for(const v of [10,50,90]){add("line",{x1:left,x2:right,y1:y(v),y2:y(v),class:"pds-axis-grid"});svgLabel(svg,left-9,y(v)+4,v+"%","end");}
  for(let i=0;i<rows.length-1;i++){
    const a=x(rows[i].date),b=x(rows[i+1].date),v=values[i],next=values[i+1];
    if(v!==50)add("rect",{x:a,y:Math.min(y(v),y(50)),width:b-a,height:Math.abs(y(v)-y(50)),fill:color(v),"fill-opacity":.13});
    add("path",{d:"M "+a+" "+y(v)+" H "+b,stroke:color(v),"stroke-width":2.4,fill:"none","vector-effect":"non-scaling-stroke"});
    if(v!==next)add("path",{d:"M "+b+" "+y(v)+" V "+y(next),stroke:color(next),"stroke-width":2.4,fill:"none","vector-effect":"non-scaling-stroke"});
  }
  const section=doc.createElement("div");section.className="pds-decision-section";
  const key=doc.createElement("div");key.className="pds-fx-decision-key";
  for(const v of [10,50,90]){const label=doc.createElement("span"),mark=doc.createElement("i");mark.style.background=color(v);label.append(mark,doc.createTextNode(v+"% hedge target"));key.append(label);}
  const note=doc.createElement("p");note.className="pds-reader-context";note.textContent="Monthly executed hedge targets. Actual hedge exposure may drift between executions.";
  section.append(svg,key,note);addCalendarAxis(svg,rows.map(r=>r.date),left,right,208);
  const period=section.querySelector(".pds-chart-period");if(period)period.textContent="Executed decisions: "+rows[0].date+" to "+rows[rows.length-1].date;
  add("circle",{cx:x(rows[rows.length-1].date),cy:y(values[values.length-1]),r:3.1,fill:color(values[values.length-1])});target.before(section);
  for(const row of Array.from(table.tBodies[0]?.rows??[])){const v=Number.parseFloat(cellText(row.cells[3]));row.cells[3].classList.add(v===10?"pds-fx-low":v===90?"pds-fx-high":"pds-fx-mid");}
  table.dataset.historyChart="true";return true;
}

function restoreDecisionCharts(doc:Document) {
  const specs=[
    {id:"adaptive-decisions",headers:"Signal|Execution|State|Risk budget",title:"Adaptive risk budget · execution history",note:"Executed risk-budget decisions, not provisional targets. The budget controls exposure; it is not realized volatility."},
    {id:"fx-decisions",headers:"Signal|Execution|Z-score|Hedge",title:"Dynamic FX hedge · execution history",note:"Executed hedge targets. Actual hedge exposure can drift between decisions; the current exposure is shown separately."}
  ];
  for(const spec of specs){
    const table=doc.getElementById(spec.id) as HTMLTableElement|null;
    if(!table?.tBodies[0]||tableHeaders(table).join("|")!==spec.headers||table.dataset.historyChart)continue;
    const rows=Array.from(table.tBodies[0].rows).map(r=>({date:cellText(r.cells[1]),raw:cellText(r.cells[3])})).sort((a,b)=>a.date.localeCompare(b.date));
    if(rows.length<2||rows.some((r,i)=>!/^\d{4}-\d{2}-\d{2}$/.test(r.date)||!Number.isFinite(Date.parse(r.date))||!/^\d+(?:\.\d+)?%$/.test(r.raw)||Number.parseFloat(r.raw)>100||(i>0&&r.date===rows[i-1].date)))continue;
    const first=Date.parse(rows[0].date),last=Date.parse(rows[rows.length-1].date);
    if(last<=first)continue;
    if(spec.id==="adaptive-decisions"&&renderAdaptiveRiskHistory(doc,table,rows))continue;
    if(spec.id==="fx-decisions"&&renderFxDecisionHistory(doc,table,rows))continue;
    const ns="http://www.w3.org/2000/svg",svg=doc.createElementNS(ns,"svg");
    svg.setAttribute("viewBox","0 0 790 240");svg.setAttribute("width","100%");svg.setAttribute("role","img");svg.setAttribute("aria-label",spec.title);svg.setAttribute("class","chart pds-decision-chart");
    const left=72,right=762,top=18,bottom=202;
    const x=(d:string)=>left+(right-left)*(Date.parse(d)-first)/(last-first);
    const y=(v:number)=>bottom-(bottom-top)*v/100;
    const path=doc.createElementNS(ns,"path");path.setAttribute("fill","none");path.setAttribute("stroke","#2563eb");path.setAttribute("stroke-width","2.5");
    path.setAttribute("d",rows.map((r,i)=>(i?"H "+x(r.date)+" V "+y(Number.parseFloat(r.raw)):"M "+x(r.date)+" "+y(Number.parseFloat(r.raw)))).join(" "));
    svg.append(path);
    for(const v of [0,25,50,75,100]){svgGrid(svg,left,right,y(v),path);svgLabel(svg,left-10,y(v)+4,v+"%","end");}
    const section=doc.createElement("div");section.className="pds-decision-section";
    const title=doc.createElement("h3");title.textContent=spec.title;
    const note=doc.createElement("p");note.className="pds-reader-context";note.textContent=spec.note;
    section.append(title,svg,note);addCalendarAxis(svg,rows.map(r=>r.date),left,right,228);
    const target=table.closest(".table-wrap")??table;target.before(section);table.dataset.historyChart="true";
  }
}

function arrangePreview(doc:Document) {
  const panel=doc.querySelector<HTMLElement>("#panel-2"),data=readerData(doc),n=data?.cockpit?.next_target,e=data?.cockpit?.effective,clock=data?.meta?.portfolio_version_lineage;
  if(!panel||!n||!clock||!["PENDING_SOURCE_PREVIEW","TARGET_READY","PREVIEW"].includes(n.status??"")||panel.querySelector(".pds-preview-summary"))return;
  const pending=n.status==="PENDING_SOURCE_PREVIEW",ready=n.status==="TARGET_READY",title=pending?"Preview pending":ready?"Target ready":"Provisional preview";
  const original=panel.querySelector<HTMLElement>(":scope > p");
  const summary=doc.createElement("article");summary.className="card pds-preview-summary";summary.dataset.state=n.status;
  const state=doc.createElement("span");state.className="pds-preview-state";state.textContent=title;
  const heading=doc.createElement("h3");heading.textContent=pending?"Next allocation not yet available":ready?"Next allocation finalized; not yet effective":"Indicative next allocation; not yet effective";
  const facts=doc.createElement("div");facts.className="pds-preview-facts";
  const pct=(v:number|undefined|null)=>typeof v==="number"&&Number.isFinite(v)?(100*v).toFixed(2)+"%":"—";
  const items=[["Next Adaptive state",pending?"Pending":n.state??"—"],["Next risk budget",pending?"Pending":pct(n.risk_budget)]];
  if(ready&&typeof n.execution==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(n.execution))items.unshift(["Next scheduled execution",n.execution]);
  if(pending&&n.pending_dependency==="UNRATE_LAA_INFORMATION_STATE"){
    const market=clock.market_through??"";
    if(/^\d{4}-\d{2}-\d{2}$/.test(market)){
      const previous=new Date(market.slice(0,7)+"-01T00:00:00Z");previous.setUTCMonth(previous.getUTCMonth()-1);
      if(Number.isFinite(previous.getTime()))items.unshift(["Awaiting U.S. unemployment rate (LAA)",previous.toISOString().slice(0,7)]);
    }
  }
  for(const [label,value] of items){const item=doc.createElement("div");item.className="pds-preview-fact";const small=doc.createElement("small");small.textContent=label;const strong=doc.createElement("strong");strong.textContent=value;item.append(small,strong);facts.append(item);}
  const note=doc.createElement("p");note.className="pds-reader-context";
  note.textContent=pending?(n.pending_dependency==="UNRATE_LAA_INFORMATION_STATE"?"LAA requires the prior-month U.S. unemployment observation. ":"Awaiting the source portfolio preview. ")+"Core and Adaptive remain on their effective allocations until the next decision is executed.":ready?"The completed signal determines the next targets. The effective portfolio remains in force until the scheduled execution close.": "The next weights may change before month-end. They are not final and do not replace the effective portfolio.";
  summary.append(state,heading,facts,note);if(original){original.before(summary);original.hidden=true;}else panel.querySelector("h2")?.after(summary);
  const cards=["preview-core","preview-adaptive"].map(id=>doc.getElementById(id)?.closest<HTMLElement>("article.card"));
  if(!pending&&cards.every(Boolean)){
    const grid=doc.createElement("div");grid.className="pds-preview-tables";
    for(const card of cards){if(!card)continue;const table=card.querySelector("table");if(!table?.tBodies[0])continue;
      const kind=table.id==="preview-core"?"Core":table.id==="preview-adaptive"?"Adaptive":null;
      const header=table.tHead?.rows[0];
      if(kind&&header?.cells.length===4){
        const title=card.querySelector("h3");if(title)title.textContent=kind+(ready?" · Next target":" · Indicative target");
        if(/preview|next|indicative|target/i.test(cellText(header.cells[2])))header.cells[2].textContent=ready?"Next target":"Preview target";
      }
      const rows=Array.from(table.tBodies[0].rows),delta=rows.map(row=>Number.parseFloat(cellText(row.cells[3])));
      const max=Math.max(0,...delta.map(v=>Math.abs(v)));
      if(delta.every(Number.isFinite)&&max>0)rows.forEach((row,i)=>{const cell=row.cells[3],v=delta[i];if(!v)return;const text=doc.createElement("span");text.textContent=cellText(cell);const bar=doc.createElement("i");bar.style.width=(50*Math.abs(v)/max)+"%";cell.classList.add("pds-preview-delta",v>0?"pds-reader-positive":"pds-reader-negative");cell.dataset.sign=v>0?"plus":"minus";cell.replaceChildren(bar,text);});
      grid.append(card);
    }
    panel.append(grid);
  }
  if(typeof n.fx?.hedge_ratio==="number"&&Number.isFinite(n.fx.hedge_ratio)){
    const fx=doc.createElement("article");fx.className="card pds-preview-fx";const h=doc.createElement("h3");h.textContent="FX hedge preview";const body=doc.createElement("div");body.className="pds-preview-fx-grid";
    const fxReady=n.fx.state_type==="TARGET_READY";
    for(const [label,value] of [["Effective hedge target",pct(e?.fx?.hedge_ratio)],[fxReady?"Next hedge target":"Indicative next hedge",pct(n.fx.hedge_ratio)]]){const k=doc.createElement("div");k.className="kpi";if(label==="Indicative next hedge")k.classList.add("pds-fx-indicative");const l=doc.createElement("span");l.textContent=label;const b=doc.createElement("b");b.textContent=value;k.append(l,b);body.append(k);}
    const desc=doc.createElement("p");desc.className="pds-reader-context";desc.textContent="FX observation: "+(n.fx.observation_date??"—")+(n.fx_prospective_execution?" · Prospective execution: "+n.fx_prospective_execution:"")+(fxReady?". The finalized hedge target is not yet effective.":". The indicative hedge is not yet effective.");fx.append(h,body,desc);panel.append(fx);
  }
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

function positionCard(doc:Document,title:string,weights:Record<string,number>,display:Record<string,string>={}):HTMLElement|null {
  const rows=Object.entries(weights);
  if(!rows.length||rows.some(([a,w])=>!/^[A-Z0-9]+$/.test(a)||!Number.isFinite(w)||w<0)||Math.abs(rows.reduce((s,r)=>s+r[1],0)-1)>1e-7)return null;
  const card=doc.createElement("div");card.className="pds-reader-position-card";const h=doc.createElement("h4");h.textContent=title;card.append(h);
  for(const [asset,weight] of rows.filter(r=>r[1]>1e-10).sort((a,b)=>b[1]-a[1])){
    const row=doc.createElement("div");row.className="pds-pos";row.dataset.asset=asset;
    const ticker=doc.createElement("span");ticker.textContent=asset;const track=doc.createElement("span");track.className="pds-pos-track";const fill=doc.createElement("i");fill.style.width=(weight*100)+"%";track.append(fill);
    const value=doc.createElement("strong");value.textContent=display[asset]??(weight*100).toFixed(2)+"%";row.append(ticker,track,value);card.append(row);
  }
  return card;
}
function restoreCurrentPortfolioCards(doc:Document,weights:HTMLElement){
  const e=readerData(doc)?.cockpit?.effective,table=doc.getElementById("core-book"),wrap=table?.closest(".table-wrap");
  if(!e?.core||!e.adaptive||!e.core_drift||!e.adaptive_drift||!wrap)return;
  // Collapse duplicate presentation cards only when both exact source books agree.
  // The full ETF table always retains all four original columns.
  const exactSame=(a:Record<string,number>,b:Record<string,number>)=>Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>Object.prototype.hasOwnProperty.call(b,k)&&a[k]===b[k]);
  const pairs:[string,Record<string,number>,Record<string,number>][]=[["Core",e.core,e.core_drift],["Adaptive",e.adaptive,e.adaptive_drift]];
  // Keep the source table’s display rounding; bar widths still use the exact weights.
  const book=table as HTMLTableElement;
  const display=(column:number,weights:Record<string,number>):Record<string,string>=>{
    if(tableHeaders(book).join("|")!=="ETF|Core target|Core drift|Adaptive target|Adaptive drift")return {};
    return Object.fromEntries(Array.from(book.tBodies[0]?.rows??[]).flatMap(row=>{
      const asset=cellText(row.cells[0]),value=cellText(row.cells[column]);
      return Number.isFinite(weights[asset])&&/^\d+(?:\.\d+)?%$/.test(value)&&Math.abs(Number.parseFloat(value)-100*weights[asset])<=0.0050001?[[asset,value]]:[];
    }));
  };
  const grid=doc.createElement("div");grid.className="pds-reader-portfolio-grid";
  const sourceLabelsAgree=tableHeaders(book).join("|")==="ETF|Core target|Core drift|Adaptive target|Adaptive drift"&&Array.from(book.tBodies[0]?.rows??[]).length===Object.keys(e.core).length&&Array.from(book.tBodies[0]?.rows??[]).every(r=>cellText(r.cells[1])===cellText(r.cells[3])&&cellText(r.cells[2])===cellText(r.cells[4]));
  const combined=sourceLabelsAgree&&exactSame(e.core,e.adaptive)&&exactSame(e.core_drift,e.adaptive_drift);
  const shownPairs:[string,Record<string,number>,Record<string,number>][]=combined?[["Core & Adaptive",e.core,e.core_drift]]:pairs;
  for(const [label,target,drift] of shownPairs){
    const same=Object.keys(target).length===Object.keys(drift).length&&Object.keys(target).every(k=>Math.abs(target[k]-drift[k])<1e-10);
    const column=label==="Adaptive"?3:1;
    const a=positionCard(doc,label+(same?" · target & current weight":" · effective target"),target,display(column,target));
    const b=same?null:positionCard(doc,label+" · current weight",drift,display(column+1,drift));
    if(!a||(!same&&!b))return;grid.append(a);if(b)grid.append(b);
  }
  const detail=doc.createElement("details");detail.className="pds-reader-book-detail";const summary=doc.createElement("summary");summary.textContent="Full ETF target and current-weight table";detail.append(summary);
  wrap.before(grid,detail);detail.append(wrap);
}
function restorePortfolioHistoryControls(doc:Document){
  for(const id of ["hist-core","hist-adaptive","hist-blend"]){
    const table=doc.getElementById(id) as HTMLTableElement|null,wrap=table?.closest<HTMLElement>(".table-wrap");if(!table?.tBodies[0]||!wrap)continue;
    const headers=tableHeaders(table),holding=headers.indexOf("Holding"),status=headers.indexOf("Status");if(holding<0||status<0)continue;
    const rows=Array.from(table.tBodies[0].rows),years=[...new Set(rows.map(r=>cellText(r.cells[holding]).slice(0,4)).filter(y=>/^\d{4}$/.test(y)))].sort().reverse();
    if(years.length<2)continue;wrap.classList.add("pds-history-table");
    const bar=doc.createElement("div");bar.className="pds-filter-bar";const label=doc.createElement("label");label.textContent="Holding year";
    const select=doc.createElement("select");select.setAttribute("aria-label",id.replace("hist-","")+" holding year");
    for(const year of ["All",...years]){const o=doc.createElement("option");o.value=year;o.textContent=year;select.append(o);}
    label.append(select);const count=doc.createElement("span");count.textContent=rows.length+" rows";bar.append(label,count);wrap.before(bar);
    select.addEventListener("change",()=>{let n=0;for(const row of rows){const show=select.value==="All"||cellText(row.cells[holding]).startsWith(select.value+"-");row.hidden=!show;if(show)n++;}count.textContent=n+" rows · chart retains full history";});
  }
}
function restoreFxComparison(doc:Document){
  const c=readerData(doc)?.cockpit,table=doc.getElementById("fx-current")?.closest("article"),source=c?.fx_comparison;
  if(!source||!table||!c?.full)return;
  const grid=doc.createElement("div");grid.className="pds-fx-compare";
  const keys=["unhedged","fixed_net","dynamic_net"] as const,names=["Unhedged","Fixed 50%","Dynamic FX"],colors=["#64748b","#d97706","#2563eb"];
  for(const kind of ["core","adaptive"]){
    const rows=source[kind]?.completed_daily??[],full=c.full[kind==="core"?"CORE_DYNAMIC_KRW":"ADAPTIVE_DYNAMIC_KRW"]?.completed_daily;
    if(rows.length<2||!full||rows.length!==full.length||!rows.every((r,i)=>r.date===full[i].date&&keys.every(k=>Number.isFinite(r[k])&&r[k]>-1)))return;
    const paths=keys.map(k=>{let wealth=1;return rows.map(r=>wealth*=1+r[k]);});
    if(Math.abs(paths[2][paths[2].length-1]-full[full.length-1].wealth)>1e-8*Math.max(1,full[full.length-1].wealth))return;
    const dates=rows.map(r=>r.date),times=dates.map(Date.parse);if(times.some((v,i)=>!Number.isFinite(v)||(i>0&&v<=times[i-1])))return;
    const ns="http://www.w3.org/2000/svg",card=doc.createElement("article");card.className="card";const h=doc.createElement("h3");h.textContent=(kind==="core"?"Core":"Adaptive")+" · KRW hedge comparison";card.append(h);
    const svg=doc.createElementNS(ns,"svg");svg.setAttribute("viewBox","0 0 790 240");svg.setAttribute("class","chart");svg.setAttribute("role","img");svg.setAttribute("aria-label",h.textContent);
    const lo=Math.min(1,...paths.flat()),hi=Math.max(1,...paths.flat()),rough=Math.max((hi-lo)/5,.0001),mag=10**Math.floor(Math.log10(rough)),step=([1,2,2.5,5,10].find(n=>n*mag>=rough)??10)*mag;
    const lower=Math.floor(lo/step+1e-10),upper=Math.max(lower+1,Math.ceil(hi/step-1e-10)),x=(i:number)=>72+690*(times[i]-times[0])/(times[times.length-1]-times[0]),y=(v:number)=>205-168*(v-lower*step)/((upper-lower)*step);
    const legend=doc.createElement("div");legend.className="legend";
    paths.forEach((line,i)=>{const poly=doc.createElementNS(ns,"polyline");poly.setAttribute("points",line.map((v,j)=>x(j).toFixed(2)+","+y(v).toFixed(2)).join(" "));poly.setAttribute("fill","none");poly.setAttribute("stroke",colors[i]);poly.setAttribute("stroke-width","2.3");svg.append(poly);const el=doc.createElement("span");el.style.color=colors[i];el.textContent="● "+names[i];legend.append(el);});
    const decimals=Math.min(5,Math.max(0,Math.ceil(-Math.log10(step))+(Math.abs(step/mag-2.5)<1e-9?1:0)));
    for(let k=lower;k<=upper;k++){const v=k*step;svgGrid(svg,72,762,y(v),svg.querySelector("polyline")!);svgLabel(svg,65,y(v)+4,v.toFixed(decimals)+"×","end");}
    card.append(legend,svg);addCalendarAxis(svg,dates,72,762,228);chartInspection(svg,dates,paths.map((values,i)=>({label:names[i],color:colors[i],values})),false,72,762,37,205);
    const note=doc.createElement("p");note.className="pds-reader-context";note.textContent="Completed KRW wealth from the same underlying portfolio. Fixed and dynamic hedge series include the modeled renewal costs.";card.append(note);grid.append(card);
  }
  table.after(grid);
}

// Adaptive uses the same workspace styling, with its own source-owned tables.
// Reorder existing cards only; preserve all source cells, raw values and controls.
function arrangeAdaptive(doc: Document) {
  const panel=doc.querySelector<HTMLElement>('#panel-1[role="tabpanel"]');
  if(!panel||panel.classList.contains("pds-reader-adaptive"))return;
  const book=doc.getElementById("adaptive-book") as HTMLTableElement|null;
  const metrics=doc.getElementById("adaptive-metrics") as HTMLTableElement|null;
  const history=doc.getElementById("adaptive-decisions") as HTMLTableElement|null;
  const bookCard=book?.closest<HTMLElement>("article.card"),metricsCard=metrics?.closest<HTMLElement>("article.card"),historyCard=history?.closest<HTMLElement>("article.card");
  if(!book||!metrics||!history||!bookCard||!metricsCard||!historyCard||
     tableHeaders(book).join("|")!=="ETF|Core target|Adaptive target|Adaptive drift"||
     tableHeaders(metrics).join("|")!=="Portfolio|From|Through|CAGR|Volatility|Sharpe|MDD|Calmar"||
     tableHeaders(history).join("|")!=="Signal|Execution|State|Risk budget")return;
  panel.classList.add("pds-reader-adaptive");
  const next=readerData(doc)?.cockpit?.next_target;
  if(next?.status==="PENDING_SOURCE_PREVIEW"&&next.risk_budget==null){
    const kpi=findKpi(doc,"#panel-1","Next risk budget"),state=findKpi(doc,"#panel-1","Next Preview state");
    const value=kpi?.querySelector("b");if(value&&value.textContent?.trim()==="—"){value.textContent="Pending";kpi?.classList.add("pds-risk-pending");}
    state?.classList.add("pds-risk-pending");
    const note=doc.createElement("p");note.className="pds-adaptive-pending-note";note.textContent=next.pending_dependency==="UNRATE_LAA_INFORMATION_STATE"?"Next state and risk budget await the source portfolio preview (LAA unemployment-rate information). The effective decision remains in force.":"Next state and risk budget await the source portfolio preview. The effective decision remains in force.";
    panel.querySelector(":scope > .kpis")?.after(note);
  }
  bookCard.classList.add("pds-adaptive-book");metricsCard.classList.add("pds-adaptive-metrics");historyCard.classList.add("pds-adaptive-history");
  for(const row of Array.from(metrics.tBodies[0]?.rows??[])){
    if(["PDS Adaptive · USD","Adaptive + Dynamic FX · KRW"].includes(cellText(row.cells[0])))row.classList.add("pds-adaptive-row");
  }
  for(const row of Array.from(history.tBodies[0]?.rows??[])){
    const state=cellText(row.cells[2]);
    if(state==="NORMAL")row.cells[2].classList.add("pds-adaptive-normal");
    if(state==="DEFENSIVE")row.cells[2].classList.add("pds-adaptive-defensive");
  }
  // Show common-period risk and return before the long execution ledger.
  panel.insertBefore(metricsCard,historyCard);
}

function arrangeRemainingViews(doc:Document){
  // Mark native cards for layout only; keep original data cells and native actions.
  for(const id of ["common-metrics","native-metrics","reference-metrics","trailing"]){
    doc.getElementById(id)?.closest("article.card")?.classList.add("pds-performance-summary");
  }
  doc.getElementById("portfolio-targets")?.closest("article.card")?.classList.add("pds-portfolio-targets");
  for(const id of ["hist-core","hist-adaptive","hist-blend"]){
    doc.getElementById(id)?.closest("article.card")?.classList.add("pds-portfolio-history");
  }
  // The source's effective FX target is a monthly decision, not daily exposure.
  const panel=doc.querySelector<HTMLElement>("#panel-3");
  const note=panel?.querySelector<HTMLElement>(":scope > p.muted");
  if(note&&note.textContent?.includes("not actual forward/NDF accounting")){
    note.textContent="Monthly hedge targets are fixed until the next execution; current hedge exposure may drift. "+note.textContent;
  }
  const c=readerData(doc)?.cockpit,fx=c?.next_target?.fx,effective=c?.effective?.fx;
  if(panel&&fx&&effective){
    const next=findKpi(doc,"#panel-3","Next Preview hedge"),z=findKpi(doc,"#panel-3","Next Z-score");
    const label=next?.querySelector("span");if(label)label.textContent=fx.state_type==="TARGET_READY"?"Next hedge target":"Indicative next hedge";
    const zlabel=z?.querySelector("span");if(zlabel)zlabel.textContent=fx.state_type==="TARGET_READY"?"Next target Z-score":"Indicative next Z-score";
    if(fx.state_type==="PREVIEW"){next?.classList.add("pds-fx-next");z?.classList.add("pds-fx-next");}
    const clock=panel.querySelector<HTMLElement>(":scope > p.muted:last-of-type");
    if(clock?.textContent?.startsWith("Latest FX observation used:")&&effective.observation_date&&fx.observation_date){
      const dates=doc.createElement("div");dates.className="pds-fx-clock";
      for(const [label,value] of [["Effective observation",effective.observation_date],[fx.state_type==="TARGET_READY"?"Next target observation":"Preview observation",fx.observation_date],["Prospective execution",c?.next_target?.fx_prospective_execution]]){if(!value)continue;const item=doc.createElement("span");const b=doc.createElement("b");b.textContent=value;item.append(doc.createTextNode(label+": "),b);dates.append(item);}
      clock.replaceWith(dates);
    }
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
  restoreCalendarYtd(doc);
  reorderOverview(doc);
  addExposureBars(doc, weights);
  restoreCurrentPortfolioCards(doc, weights);
  const heading = panel.querySelector<HTMLElement>(":scope > h2");
  if (heading) {
    const head = doc.createElement("div");
    head.className = "pagehead cockpit-head";
    const headingGroup = doc.createElement("div");
    const eyebrow = doc.createElement("div");
    eyebrow.className = "eyebrow";
    eyebrow.textContent = "Portfolio Decision System";
    heading.textContent = "Portfolio Overview";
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
        if (selector === "#overview" && !["Current MTD", "Current YTD", "Completed YTD", "Latest completed month", "Last completed month", "Cumulative", "CAGR", "MDD"].includes(headers[i])) continue;
        const value = cellText(row.cells[i]);
        if (!/^[+-]?\d+(?:\.\d+)?%/.test(value)) continue;
        const n = Number.parseFloat(value);
        if (n > 0) row.cells[i].classList.add("pds-reader-positive");
        if (n < 0) row.cells[i].classList.add("pds-reader-negative");
      }
    }
  }
}

function annotateCompletedAnnual(doc:Document) {
  for(const id of ["annual","reference-annual"]){
    const table=doc.getElementById(id) as HTMLTableElement|null;
    if(!table?.tBodies[0]||table.dataset.periodNote)return;
    const row=table.tBodies[0].rows[0],year=cellText(row?.cells[0]);
    if(!row||!/^\d{4}$/.test(year))continue;
    const partial=Array.from(row.cells).slice(1).some(cell=>/\((?:[1-9]|1[01])m\)/.test(cellText(cell)));
    if(partial)row.cells[0].textContent=year+" · Completed YTD";
    const note=doc.createElement("p");note.className="pds-reader-context";note.textContent="Annual totals compound completed calendar months only. Completed YTD excludes current MTD; partial first years retain their actual month counts.";
    table.closest(".table-wrap")?.after(note);table.dataset.periodNote="true";
  }
}


/** Transpose certified display cells; never recompute returns from rounded figures. */
function arrangeMonthlyCalendar(doc:Document,monthlyId:string,annualId:string){
  const monthly=doc.getElementById(monthlyId) as HTMLTableElement|null;
  const annual=doc.getElementById(annualId) as HTMLTableElement|null;
  const original=monthly?.closest<HTMLElement>(".table-wrap");
  if(!monthly?.tBodies[0]||!annual?.tBodies[0]||!original||original.closest(".pds-monthly-calendar"))return;
  const series=tableHeaders(monthly).slice(1),annualSeries=tableHeaders(annual).slice(1);
  if(!series.length||series.join("|")!==annualSeries.join("|")||new Set(series).size!==series.length)return;
  const months=new Map<string,HTMLTableRowElement>(),years=new Map<string,HTMLTableRowElement>();
  const missing="Not available for this period";
  const validValue=(v:string,year:boolean)=>v===missing||(year?/^[+-]?\d+(?:\.\d+)?% \((?:[1-9]|1[0-2])m\)$/:/^[+-]?\d+(?:\.\d+)?%$/).test(v);
  for(const row of Array.from(monthly.tBodies[0].rows)){
    const period=cellText(row.cells[0]);
    if(!/^\d{4}-(?:0[1-9]|1[0-2])$/.test(period)||months.has(period)||row.cells.length!==series.length+1||!Array.from(row.cells).slice(1).every(c=>validValue(cellText(c),false)))return;
    months.set(period,row);
  }
  for(const row of Array.from(annual.tBodies[0].rows)){
    const year=row.cells[0]?.getAttribute("data-raw")??cellText(row.cells[0]).slice(0,4);
    if(!/^\d{4}$/.test(year)||years.has(year)||row.cells.length!==series.length+1||!Array.from(row.cells).slice(1).every(c=>validValue(cellText(c),true)))return;
    years.set(year,row);
  }
  if(!months.size||!years.size||Array.from(months.keys()).some(period=>!years.has(period.slice(0,4))))return;
  const yearOrder=Array.from(years.keys()).sort().reverse();
  const root=doc.createElement("div");root.className="pds-monthly-calendar";root.dataset.source=monthlyId;
  const toolbar=doc.createElement("div");toolbar.className="pds-filter-bar";
  const label=doc.createElement("label");label.textContent=monthlyId==="monthly"?"Portfolio":"Reference";
  const select=doc.createElement("select");select.setAttribute("aria-label",monthlyId==="monthly"?"Monthly return portfolio":"Monthly return reference");
  for(const [i,name] of series.entries()){const option=doc.createElement("option");option.value=String(i);option.textContent=name;select.append(option)}
  label.append(select);toolbar.append(label);
  const wrap=doc.createElement("div");wrap.className="table-wrap";
  const matrix=doc.createElement("table");matrix.className="pds-month-matrix";matrix.id=monthlyId+"-calendar";
  const head=matrix.createTHead().insertRow();
  for(const name of ["Year","Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec","Year total"]){const th=doc.createElement("th");th.scope="col";th.textContent=name;head.append(th)}
  const body=matrix.createTBody();wrap.append(matrix);
  const note=doc.createElement("p");note.className="pds-reader-context";note.textContent="Completed calendar months only; current MTD excluded. Year total uses the published annual return and month count. — indicates no completed observation.";
  const compare=doc.createElement("details");const summary=doc.createElement("summary");summary.textContent="Compare all series by month";compare.append(summary);
  const render=()=>{
    const col=Number(select.value)+1;body.replaceChildren();matrix.setAttribute("aria-label",series[col-1]+" monthly returns by year");
    const fill=(row:HTMLTableRowElement,source:HTMLTableCellElement|undefined,period:string)=>{
      const td=row.insertCell(),value=cellText(source);td.dataset.period=period;
      if(!source||value===missing){td.textContent="—";td.classList.add("pds-month-missing");td.title=source?missing:"No completed observation";if(source)td.dataset.raw=source.dataset.raw??value;return;}
      td.textContent=value;td.dataset.raw=source.dataset.raw??value;
      const n=Number.parseFloat(value);if(n>0)td.classList.add("pds-reader-positive");if(n<0)td.classList.add("pds-reader-negative");
    };
    for(const year of yearOrder){
      const row=body.insertRow();const th=doc.createElement("th");th.scope="row";th.textContent=year;row.append(th);
      for(let i=1;i<=12;i++){const period=year+"-"+String(i).padStart(2,"0");fill(row,months.get(period)?.cells[col],period)}
      fill(row,years.get(year)?.cells[col],year);
    }
  };
  select.addEventListener("change",render);render();
  original.before(root);root.append(toolbar,wrap,note,compare);compare.append(original);
}

function arrangePerformanceAndPortfolio(doc:Document) {
  const heading=(text:string,cls:string,level:"h3"|"h4"="h4")=>{
    const h=doc.createElement(level);h.className=cls;h.textContent=text;return h;
  };
  const card=(id:string)=>doc.getElementById(id)?.closest<HTMLElement>("article.card");
  const label=(node:Element|null|undefined,text:string)=>{if(node)node.before(heading(text,"pds-detail-label"));};
  const legendAbove=(svg:SVGSVGElement)=>{
    let n=svg.nextElementSibling;
    while(n&&(n.classList.contains("pds-chart-focus")||n.classList.contains("pds-chart-period")))n=n.nextElementSibling;
    if(n?.classList.contains("legend"))svg.before(n);
  };
  const p=doc.getElementById("panel-4");
  if(p&&!p.querySelector(".pds-detail-section")){
    const common=card("common-metrics"),native=card("native-metrics"),annual=card("annual"),reference=card("reference-metrics");
    const charts=Array.from(p.querySelectorAll<SVGSVGElement>('svg[aria-label="wealth on identical daily dates"],svg[aria-label="drawdown on identical daily dates"]')).filter(svg=>!reference?.contains(svg));
    if(common&&charts.length===2){
      const first=charts[0].closest("article.card");
      if(first){first.before(common);common.before(heading("Common-period comparison","pds-detail-section","h3"));}
      for(const svg of charts){svg.closest("article.card")?.classList.add("pds-common-chart");legendAbove(svg);}
    }
    if(native)native.before(heading("Portfolio performance","pds-detail-section","h3"));
    if(annual)annual.before(heading("Calendar return history","pds-detail-section","h3"));
    if(reference){
      reference.classList.add("pds-performance-reference");
      reference.before(heading("USD benchmark comparison","pds-detail-section","h3"));
      for(const svg of Array.from(reference.querySelectorAll<SVGSVGElement>("svg.chart"))){
        const kind=svg.getAttribute("aria-label")?.startsWith("drawdown")?"Drawdown":"Cumulative wealth";
        legendAbove(svg);const legend=svg.previousElementSibling;label(legend?.classList.contains("legend")?legend:svg,kind);
      }
      for(const [id,title] of [["reference-metrics","Performance metrics"],["reference-annual","Calendar-year returns"],["reference-monthly","Monthly returns"]]){
        label(doc.getElementById(id)?.closest(".table-wrap"),title);
      }
    }
    for(const cell of Array.from(p.querySelectorAll<HTMLTableCellElement>("td")))if(cellText(cell)==="Not available for this period")cell.classList.add("pds-unavailable-period");
  }
  const portfolio=doc.getElementById("panel-5");
  if(portfolio&&!portfolio.querySelector(".pds-detail-section")){
    const targets=card("portfolio-targets"),history=card("hist-core");
    if(targets)targets.before(heading("Effective portfolio targets","pds-detail-section","h3"));
    if(history)history.before(heading("Allocation history","pds-detail-section","h3"));
    const download=portfolio.querySelector('a[download]');download?.classList.add("pds-workbook-link");
    for(const kind of ["core","adaptive","blend"]){
      const h=card("hist-"+kind),table=doc.getElementById("hist-"+kind),wrap=table?.closest(".table-wrap");
      const svg=h?.querySelector<SVGSVGElement>('svg[aria-label="Asset class allocation through time"]');
      if(!h||!wrap||!svg)continue;
      const period=svg.nextElementSibling,legend=period?.classList.contains("pds-chart-period")?period.nextElementSibling:period;
      const anchor=wrap.previousElementSibling?.classList.contains("pds-filter-bar")?wrap.previousElementSibling:wrap;
      // Move chart with its existing legend/period, not its source geometry or values.
      if(legend?.classList.contains("legend")&&period?.classList.contains("pds-chart-period")){
        anchor.before(legend,svg,period);
      }
      label(anchor,"ETF target weights");
      label(doc.getElementById("hist-"+kind+"-groups")?.closest(".table-wrap"),"Asset-class target weights");
    }
    for(const table of Array.from(portfolio.querySelectorAll<HTMLTableElement>("table"))){
      const start=table.id==="portfolio-targets"?1:table.id.endsWith("-groups")?2:3;
      for(const row of Array.from(table.tBodies[0]?.rows??[])){
        if(cellText(row.cells[0])==="OFFICIAL")row.classList.add("pds-official-weight-row");
        for(let i=start;i<row.cells.length;i++){
          const cell=row.cells[i],v=cellText(cell);if(!/^\d+(?:\.\d+)?%$/.test(v))continue;
          cell.classList.add(Number.parseFloat(v)===0?"pds-weight-zero":"pds-weight-active");
        }
      }
    }
  }
}

export function PdsDashboardReader({ src, title }: { src: string; title: string }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [presentation, setPresentation] = useState<{src:string;status:"ready"|"error"} | null>(null);
  const status = presentation?.src === src ? presentation.status : "loading";
  function applyReaderStyle() {
    const doc = frame.current?.contentDocument;
    // The native snapshot parses the panels before its embedded data script.
    // Do not reveal the native document or initialize until it is complete.
    if (!doc?.head || doc.readyState !== "complete" || doc.URL === "about:blank") return;
    const existing=doc.getElementById("pds-reader-style");
    if(existing?.dataset.ready==="true"){setPresentation({src,status:"ready"});return;}
    if(existing)return;
    if (!doc.querySelector('#panel-0[role="tabpanel"]')) {
      setPresentation({src,status:"error"});return;
    }
    try {
      const style = doc.createElement("style");
      style.id = "pds-reader-style";
      style.textContent = readerStyle;
      doc.head.appendChild(style);
      restoreWorkspace(doc);
      arrangeCore(doc);
      arrangeAdaptive(doc);
      arrangePreview(doc);
      restorePerformanceCharts(doc);
      restoreDecisionCharts(doc);
      restoreFxComparison(doc);
      restorePortfolioHistoryControls(doc);
      arrangeRemainingViews(doc);
      markReturnCells(doc);
      annotateCompletedAnnual(doc);
      arrangePerformanceAndPortfolio(doc);
      arrangeMonthlyCalendar(doc,"monthly","annual");
      arrangeMonthlyCalendar(doc,"reference-monthly","reference-annual");
      style.dataset.ready="true";
      setPresentation({src,status:"ready"});
    } catch(error) {
      console.error("PDS dashboard presentation initialization failed",error);
      setPresentation({src,status:"error"});
    }
  }
  useEffect(applyReaderStyle, [src]);
  return <div style={{position:"relative",height:"100%",width:"100%",background:"#0c1922"}}>
    <iframe key={src} ref={frame} src={src} title={title} onLoad={applyReaderStyle}
      onError={()=>setPresentation({src,status:"error"})}
      data-pds-reader-state={status} aria-hidden={status!=="ready"}
      style={{visibility:status==="ready"?"visible":"hidden",background:"#0c1922"}} />
    {status!=="ready" && <div role="status" aria-live="polite"
      style={{position:"absolute",inset:0,display:"grid",placeItems:"center",padding:24,color:"#a9bfcb",fontSize:14}}>
      {status==="error"?"Dashboard unavailable. Reload the page to retry.":"Loading portfolio dashboard…"}
    </div>}
  </div>;
}
