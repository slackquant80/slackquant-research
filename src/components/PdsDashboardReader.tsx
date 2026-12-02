"use client";

import type { SyntheticEvent } from "react";

// The same-origin presentation layer preserves the exact certified model artifact.
const readerStyle = "body{background:#f0f4f8;color:#17283d}header{background:linear-gradient(105deg,#071a2f,#173d61);padding-top:22px;padding-bottom:22px}header h1{font-size:26px;letter-spacing:-.025em;font-weight:750}.status{background:#e9f2fb;color:#244b72;border-color:#d3e2f0}nav{position:sticky;top:0;z-index:20;background:#f0f4f8;box-shadow:0 3px 10px #102a4310}nav button{font-weight:650;border-radius:7px;flex:1;white-space:nowrap}nav button[aria-selected=true]{background:#173d61;border-color:#173d61}h2{color:#173d61;letter-spacing:-.02em;margin-bottom:14px}h3{color:#173d61;font-weight:700;font-size:16px;margin-bottom:12px}.card{border-top:3px solid #315b83;border-radius:10px;padding:18px 20px;box-shadow:0 3px 12px #1634530b;margin-bottom:16px}.kpi{border-top:3px solid #6385a4;padding:15px 16px;box-shadow:0 2px 8px #1634530a}.kpi b{font-size:24px;letter-spacing:-.025em;font-variant-numeric:tabular-nums}.node{border-color:#cbd9e6;padding:15px;background:#fff}.node.focus{background:#e6eff8;border-color:#4b739b}th{background:#e7eef6;color:#254463;font-weight:650}tbody tr:nth-child(even){background:#f7f9fc}tbody tr:hover{background:#eaf2fa}td{font-size:13px}th,td{padding:10px 12px}.chart{margin-top:8px}@media(max-width:760px){nav{position:static}nav button{flex:1 1 28%;padding:9px 6px}.card{padding:14px 12px}.kpi b{font-size:20px}}";
export function PdsDashboardReader({ src, title }: { src: string; title: string }) {
  function applyReaderStyle(event: SyntheticEvent<HTMLIFrameElement>) {
    const doc = event.currentTarget.contentDocument;
    if (!doc?.head || doc.getElementById("pds-reader-style")) return;
    // Only restyle the integrated reader, not the legacy dashboard.
    if (!doc.querySelector('#panel-0[role="tabpanel"]')) return;
    const style = doc.createElement("style");
    style.id = "pds-reader-style";
    style.textContent = readerStyle;
    doc.head.appendChild(style);
  }
  return <iframe src={src} title={title} onLoad={applyReaderStyle} />;
}
