"use client";

import { useEffect, useRef, useState } from "react";

type Holding = { asset: string; rank: number; target_weight: number };
type History = { month: string; holding_month: string; execution_date: string; rank1: string; rank2: string; rank3: string; rank4: string; changes: number };
type Point = { date: string; growth?: number; drawdown?: number };
type State = {
  schema_version: string; issued_at_display: string;
  system: { universe: string[]; architecture_note: string; execution_note: string };
  live_state: {
    official: { signal_period: string; holding_month: string; holdings: Holding[] };
    preview: { available: boolean; signal_period: string | null; prospective_holding_month: string | null; market_cutoff_date: string | null; holdings: Holding[]; state_note: string };
    current_mtd: { available: boolean; as_of_date: string | null; mtd_return: number | null; state_note: string };
  };
  completed_performance: {
    as_of_date: string; support_start: string; support_end: string;
    metrics: { cagr: number; ann_vol: number; sharpe_rf0: number; max_drawdown: number; calmar: number; terminal_wealth: number; months: number };
    growth_series: Point[]; drawdown_series: Point[];
    monthly_returns: { month: string; return: number }[];
    annual_returns: { period: string; return: number }[];
    performance_note: string;
  };
  historical_targets: { full_history: History[]; history_note: string };
  benchmark_comparison: { support_start: string; support_end: string; summary: { series: string; cagr: number; ann_vol: number; sharpe_rf0: number; max_drawdown: number; calmar: number; cumulative_return: number }[] };
};

const percent = (v: number | null | undefined, digits = 2) => v == null || !Number.isFinite(v) ? "—" : (100 * v).toFixed(digits) + "%";
const number = (v: number | null | undefined, digits = 2) => v == null || !Number.isFinite(v) ? "—" : v.toFixed(digits);
const tabs = ["Current Portfolio", "Performance", "Portfolio History", "System"] as const;

function isTargetReady(state: State): boolean {
  const { official, current_mtd, preview } = state.live_state;
  const perf = state.completed_performance;
  const last = state.historical_targets.full_history.at(-1);
  const [year, month] = official.signal_period.split("-").map(Number);
  const next = `${year + (month === 12 ? 1 : 0)}-${String(month % 12 + 1).padStart(2, "0")}`;
  return current_mtd.available === false && preview.available === false &&
    current_mtd.as_of_date === null && current_mtd.mtd_return === null &&
    preview.market_cutoff_date === null && preview.holdings.length === 0 &&
    perf.as_of_date === perf.support_end && perf.support_end.slice(0, 7) === official.signal_period &&
    official.holding_month === next && last?.holding_month === official.signal_period;
}

function LineChart({ points, field, label, percentAxis = false }: { points: Point[]; field: "growth" | "drawdown"; label: string; percentAxis?: boolean }) {
  const [selected,setSelected]=useState<number|null>(null);
  const [compactWidth,setCompactWidth]=useState<number|null>(null);
  const plotRef=useRef<SVGSVGElement>(null);
  useEffect(()=>{const plot=plotRef.current;if(!plot)return;const update=()=>{const width=Math.round(plot.clientWidth);if(width>0)setCompactWidth(width<600?Math.max(280,width):null);};update();const observer=new ResizeObserver(update);observer.observe(plot);return()=>observer.disconnect();},[]);
  const rows=points.map(p=>({date:p.date,t:Date.parse(p.date),v:p[field]}));
  if(rows.length<2||!rows.every((p,i)=>typeof p.v==="number"&&Number.isFinite(p.v)&&Number.isFinite(p.t)&&(i===0||p.t>rows[i-1].t)))return <p>No completed chart evidence available.</p>;
  const vals=rows.map(p=>p.v as number),first=rows[0].t,last=rows[rows.length-1].t,seed=percentAxis?0:1;
  const lo=Math.min(seed,...vals),hi=Math.max(seed,...vals),rough=Math.max((hi-lo)/5,.000001),mag=10**Math.floor(Math.log10(rough));
  const step=([1,2,2.5,5,10].find(n=>n*mag>=rough)??10)*mag,lower=Math.floor(lo/step+1e-10),upper=Math.max(lower+1,Math.ceil(hi/step-1e-10));
  const w=compactWidth??900,h=compactWidth?220:270,L=compactWidth?43:72,R=w-(compactWidth?10:22),T=17,B=h-(compactWidth?29:40);
  const x=(t:number)=>L+(R-L)*(t-first)/(last-first),y=(v:number)=>B-(B-T)*(v-lower*step)/((upper-lower)*step);
  const decimals=Math.min(5,Math.max(0,Math.ceil(-Math.log10(step*(percentAxis?100:1)))+(Math.abs(step/mag-2.5)<1e-9?1:0)));
  const fmt=(v:number)=> (percentAxis?v*100:v).toFixed(decimals)+(percentAxis?"%":"×");
  const path=rows.map((p,i)=>(i===0?"M":"L")+x(p.t).toFixed(2)+","+y(vals[i]).toFixed(2)).join(" ");
  const startYear=new Date(first).getUTCFullYear(),endYear=new Date(last).getUTCFullYear(),stride=Math.max(1,Math.ceil((endYear-startYear)/6));
  const ticks:{date:number;label:string}[]=[];
  if(endYear-startYear>=2){for(let year=Math.ceil(startYear/stride)*stride;year<=endYear;year+=stride){const date=Date.UTC(year,0,1);if(date>=first&&date<=last)ticks.push({date,label:String(year)});}}
  else {const d=new Date(first),n=Math.ceil((last-first)/(86400000*30.4375)),stepMonth=Math.max(1,Math.ceil(n/5));for(let i=0;i<=n+1;i+=stepMonth){const date=Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+i,1);if(date>=first&&date<=last)ticks.push({date,label:new Date(date).toISOString().slice(0,7)});}}
  const index=selected===null?rows.length-1:Math.max(0,Math.min(rows.length-1,selected)), inspected=rows[index], inspectedValue=vals[index], active=selected!==null;
  const inspect=(ev:React.PointerEvent<SVGRectElement>)=>{
    const svg=ev.currentTarget.ownerSVGElement,m=svg?.getScreenCTM();if(!svg||!m)return;
    const point=svg.createSVGPoint();point.x=ev.clientX;point.y=ev.clientY;
    const px=point.matrixTransform(m.inverse()).x,target=first+(last-first)*Math.max(0,Math.min(1,(px-L)/(R-L)));
    let a=0,b=rows.length-1;while(a<b){const mid=(a+b)>>1;if(rows[mid].t<target)a=mid+1;else b=mid;}
    if(a>0&&target-rows[a-1].t<rows[a].t-target)a--;setSelected(a);
  };
  const inspectKey=(ev:React.KeyboardEvent<SVGSVGElement>)=>{
    if(!["ArrowLeft","ArrowRight","Home","End"].includes(ev.key))return;
    ev.preventDefault();setSelected(ev.key==="Home"?0:ev.key==="End"?rows.length-1:Math.max(0,Math.min(rows.length-1,index+(ev.key==="ArrowLeft"?-1:1))));
  };
  return <div className="f2r-chart" data-series={field} data-observations={rows.length} data-compact={compactWidth!==null?"true":"false"} data-end-date={rows[rows.length-1].date} data-end-value={vals[vals.length-1]}><div className="f2r-panel-title">{label}</div><svg ref={plotRef} viewBox={"0 0 "+w+" "+h} role="img" aria-label={label} tabIndex={0} aria-description="Use the pointer or arrow keys to inspect daily valuations." onKeyDown={inspectKey} onBlur={()=>setSelected(null)}>
    {Array.from({length:upper-lower+1},(_,i)=>(lower+i)*step).map(v=><g key={v}><line x1={L} x2={R} y1={y(v)} y2={y(v)} stroke="#304554" strokeWidth="1"/><text x={L-7} y={y(v)+4} textAnchor="end" className="f2r-axis-label">{fmt(v)}</text></g>)}
    <path d={path} fill="none" stroke={field==="growth"?"#52bddf":"#e0aa58"} strokeWidth="2.2" vectorEffect="non-scaling-stroke"/>
    {ticks.map((t,i)=><text key={t.date} x={x(t.date)} y={B+25} textAnchor="middle" className={"f2r-axis-label"+(i%2===1?" f2r-axis-secondary":"")}>{t.label}</text>)}
    {active&&<g pointerEvents="none"><line x1={x(inspected.t)} x2={x(inspected.t)} y1={T} y2={B} stroke="#9aafbe" strokeDasharray="4 3"/><circle cx={x(inspected.t)} cy={y(inspectedValue)} r="4" fill={field==="growth"?"#52bddf":"#e0aa58"} stroke="#101d28" strokeWidth="1.5" vectorEffect="non-scaling-stroke"/></g>}
    <rect className="f2r-chart-hit" x={L} y={T} width={R-L} height={B-T} fill="transparent" onPointerMove={inspect} onPointerDown={inspect} onPointerLeave={ev=>{if(ev.pointerType!=="touch")setSelected(null)}}/>
  </svg><div className="f2r-chart-focus" data-date={inspected.date} data-value={inspectedValue}><span>{inspected.date}</span><strong>{percentAxis?percent(inspectedValue):number(inspectedValue,2)+"×"}</strong></div><div className="f2r-chart-axis"><span>Completed history: {rows[0].date} – {rows[rows.length-1].date}</span><span>End {rows[rows.length-1].date} · {percentAxis?percent(vals[vals.length-1],1):number(vals[vals.length-1],2)+"×"}</span></div></div>;
}

type MonthlyReturn = { month: string; return: number };
type AnnualReturn = { period: string; return: number };

function CompletedReturnMatrix({ monthly, annual }: { monthly: MonthlyReturn[]; annual: AnnualReturn[] }) {
  const byYear = new Map<string, Map<string, number>>();
  for (const row of monthly) {
    if (!/^\d{4}-\d{2}$/.test(row.month)) continue;
    const [year, month] = row.month.split("-");
    if (!byYear.has(year)) byYear.set(year, new Map());
    byYear.get(year)!.set(month, row.return);
  }
  const years = [...byYear.keys()].sort((a, b) => b.localeCompare(a));
  const annualByYear = new Map(annual.map(a => [a.period.slice(0, 4), a]));
  const months = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, "0"));
  return <div className="f2r-panel">
    <div className="f2r-panel-title">Full completed monthly performance</div>
    <p className="f2r-muted">Net returns by realized holding month. Partial first/current years are explicitly labeled; open-month MTD and Preview are excluded.</p>
    <div className="f2r-table f2r-matrix-scroll"><table aria-label="MVAR all completed monthly and annual returns">
      <thead><tr><th>Year</th>{months.map(m => <th key={m}>{m}</th>)}<th>Year / Completed YTD</th></tr></thead>
      <tbody>{years.map(y => {
        const annualRow = annualByYear.get(y);
        return <tr key={y}><th scope="row">{y}</th>{months.map(m => {
          const v = byYear.get(y)?.get(m);
          return <td key={m} className={v == null ? "f2r-return-empty" : v < 0 ? "f2r-return-negative" : "f2r-return-positive"}>{v == null ? "—" : percent(v)}</td>;
        })}<td title={annualRow?.period || ""}><strong>{annualRow ? percent(annualRow.return) : "—"}</strong>{annualRow?.period.includes("YTD") ? <small> Completed YTD</small> : annualRow && byYear.get(y)!.size < 12 ? <small> partial</small> : null}</td></tr>;
      })}</tbody>
    </table></div>
    <p className="f2r-muted">Annual / Completed YTD totals use source-published completed returns; current MTD is excluded. Missing months are not zero-return observations.</p>
  </div>;
}

function Holdings({ title, holdings, preview, note }: { title: string; holdings: Holding[]; preview?: boolean; note: string }) {
  return <div className={`f2r-panel ${preview ? "f2r-preview" : "f2r-official"}`}><div className="f2r-panel-title">{title}</div>
    {holdings.length ? <div className="f2r-holdings">{holdings.map(h => <div className="f2r-holding" key={h.asset}><span>RANK {h.rank}</span><strong>{h.asset}</strong><span>{percent(h.target_weight, 0)} target</span></div>)}</div> : <p className="f2r-muted">Not available in the published snapshot.</p>}
    <p className="f2r-muted">{note}</p></div>;
}

export function F2RStaticDashboard() {
  const [state, setState] = useState<State | null>(null);
  const [dataSource, setDataSource] = useState<"source" | "backup" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [active, setActive] = useState<(typeof tabs)[number]>("Current Portfolio");
  useEffect(() => {
    let active = true;
    const remoteController = new AbortController();
    const timeout = setTimeout(() => remoteController.abort(), 6000);
    // F2R's already-reviewed PUBLIC main is the source-owned data authority.
    // The bundled SlackQuant file is a visible FALLBACK, not a competing source.
    const source = "https://raw.githubusercontent.com/slackquant80/f2r-forecast-to-rank-allocation/main/src/dashboard/public_data/f2r_public_state.json";
    const backup = "/data/systems/f2r/public_state.json";
    const check = (d: State): State => {
      if (d.schema_version !== "2.0" || !d.live_state?.official?.holdings || !d.completed_performance?.growth_series || !d.issued_at_display) throw Error("Unexpected public snapshot schema");
      const u = d.system.universe;
      const validAssets = (assets: string[]) => assets.length === 4 && new Set(assets).size === 4 && assets.every(x => u.includes(x));
      const validHoldings = (h: Holding[]) => validAssets(h.map(x => x.asset)) && h.every((x, i) => x.rank === i + 1 && Number.isFinite(x.target_weight) && Math.abs(x.target_weight - 0.25) < 1e-8);
      if (u.length !== 11 || new Set(u).size !== 11 || !validHoldings(d.live_state.official.holdings) || (d.live_state.preview.available && !validHoldings(d.live_state.preview.holdings))) throw Error("Invalid public portfolio weights");
      const p = d.completed_performance;
      const validPath = (rows: Point[], field: "growth" | "drawdown") => rows.length > 1 && rows[0].date === p.support_start && rows.at(-1)?.date === p.support_end && rows.every((r, i) => /^\d{4}-\d{2}-\d{2}$/.test(r.date) && Number.isFinite(r[field]) && (i === 0 || r.date > rows[i - 1].date));
      if (p.as_of_date !== p.support_end || !validPath(p.growth_series, "growth") || !validPath(p.drawdown_series, "drawdown") || p.growth_series.length !== p.drawdown_series.length || !p.growth_series.every((r, i) => r.date === p.drawdown_series[i].date) || !Number.isFinite(p.metrics.terminal_wealth) || Math.abs((p.growth_series.at(-1)?.growth ?? NaN) - p.metrics.terminal_wealth) > 1e-8) throw Error("Invalid completed performance path");
      const history = d.historical_targets.full_history;
      if (!history.length || !history.every((r, i) => validAssets([r.rank1,r.rank2,r.rank3,r.rank4]) && r.month < r.holding_month && r.execution_date.slice(0,7) === r.holding_month && (i === 0 || r.month > history[i - 1].month))) throw Error("Invalid portfolio target history");
      return d;
    };
    const load = async (url: string, signal?: AbortSignal): Promise<State> => {
      const response = await fetch(url, { signal, cache: "no-store" });
      if (!response.ok) throw Error("Public snapshot unavailable");
      return check(await response.json() as State);
    };
    (async () => {
      try {
        const current = await load(source, remoteController.signal);
        if (active) { setState(current); setDataSource("source"); }
      } catch {
        if (!active) return;
        try {
          const bundled = await load(backup);
          if (active) { setState(bundled); setDataSource("backup"); }
        } catch (error) {
          if (active) setError(error instanceof Error ? error.message : "Public snapshot unavailable");
        }
      } finally {
        clearTimeout(timeout);
      }
    })();
    return () => { active = false; remoteController.abort(); clearTimeout(timeout); };
  }, []);
  const officialSignal = () => state?.live_state.official.signal_period || "";
  const exportCsv = () => {
    if (!state) return;
    const escape = (x: string) => '"' + x.replace(/"/g, '""') + '"';
    const u = state.system.universe;
    const rows = state.historical_targets.full_history.map(r => [r.month, r.holding_month, r.execution_date, "HISTORY", ...u.map(t => [r.rank1,r.rank2,r.rank3,r.rank4].includes(t) ? "0.25" : "0")].map(escape).join(","));
    if (!state.historical_targets.full_history.some(r=>r.month===officialSignal())) rows.push([officialSignal(), state.live_state.official.holding_month, "", isTargetReady(state) ? "TARGET_READY" : "OFFICIAL", ...u.map(t => state.live_state.official.holdings.some(h => h.asset === t) ? "0.25" : "0")].map(escape).join(","));
    if (state.live_state.preview.available) rows.push([state.live_state.preview.signal_period || "", state.live_state.preview.prospective_holding_month || "", "", "PREVIEW", ...u.map(t => state.live_state.preview.holdings.some(h => h.asset === t) ? "0.25" : "0")].map(escape).join(","));
    const csv = [["Signal Month","Holding Month","Execution Date","Status",...u].map(escape).join(","), ...rows].join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a"); a.href=url; a.download="MVAR_Target_History_11ETF.csv"; a.click(); URL.revokeObjectURL(url);
  };
  const exportPerformance = (frequency: "daily" | "period") => {
    if (!state) return;
    const p = state.completed_performance;
    const rows = frequency === "daily"
      ? [["Date", "Cumulative wealth (multiple)", "Drawdown (decimal)"], ...p.growth_series.map((r,i) => [r.date, r.growth, p.drawdown_series[i].drawdown])]
      : [["Frequency", "Period", "Net return (decimal)"], ...p.monthly_returns.map(r => ["Monthly", r.month, r.return]), ...p.annual_returns.map(r => ["Annual / YTD", r.period, r.return])];
    const csv = rows.map(row => row.map(v => '"' + String(v ?? "").replace(/"/g, '""') + '"').join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = frequency === "daily" ? "MVAR_Completed_Daily_Wealth_Drawdown.csv" : "MVAR_Completed_Monthly_Annual_Returns.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  if (error) return <main className="f2r-static"><div className="f2r-wrap"><h1>MVAR · Multi-View Asset Rotation</h1><p role="alert">Portfolio data are temporarily unavailable.</p><a href="/systems/mvar/">Return to system overview</a></div><style>{styles}</style></main>;
  if (!state) return <main className="f2r-static"><div className="f2r-wrap"><h1>MVAR · Multi-View Asset Rotation</h1><p>Loading portfolio data…</p></div><style>{styles}</style></main>;
  const { official, preview, current_mtd: mtd } = state.live_state;
  const perf = state.completed_performance;
  const targetReady = isTargetReady(state);
  const lastExecuted = state.historical_targets.full_history.at(-1);
  const latestCompleted = perf.monthly_returns.at(-1);
  const marketThrough = [perf.support_end, mtd.available ? mtd.as_of_date : null, preview.available ? preview.market_cutoff_date : null].filter((v): v is string => !!v).sort().at(-1) ?? perf.support_end;
  // Each open-month field can be published independently by the source.
  const metrics = [["CAGR", percent(perf.metrics.cagr)], ["Annualized Volatility", percent(perf.metrics.ann_vol)], ["Sharpe (Rf=0)", number(perf.metrics.sharpe_rf0)], ["Maximum Drawdown", percent(perf.metrics.max_drawdown)], ["Calmar", number(perf.metrics.calmar)], ["Terminal Wealth", number(perf.metrics.terminal_wealth)+"×"], ["Completed Months", String(perf.metrics.months)]];
  const completedYear = perf.support_end.slice(0, 4);
  const completedAnnual = perf.annual_returns.find(r => r.period.startsWith(completedYear));
  const yearLabel = completedAnnual?.period.includes("YTD") ? "Completed YTD" : "Latest annual return";
  const valuationThrough = mtd.available && mtd.as_of_date ? mtd.as_of_date : perf.support_end;
  const valuationYear = valuationThrough.slice(0,4);
  const completedInYear = perf.monthly_returns.filter(row=>row.month.startsWith(valuationYear+"-"));
  const expectedMonths = Number(valuationThrough.slice(5,7)) - (mtd.available ? 1 : 0);
  const fullYearCoverage = valuationYear===marketThrough.slice(0,4) && completedInYear.length===expectedMonths && completedInYear.every((row,i)=>row.month===valuationYear+"-"+String(i+1).padStart(2,"0") && Number.isFinite(row.return) && row.return>-1) &&
    perf.support_start.slice(0,4)<valuationYear;
  const currentYtd = fullYearCoverage && (!mtd.available || (mtd.mtd_return!==null && Number.isFinite(mtd.mtd_return) && mtd.mtd_return>-1))
    ? completedInYear.reduce((wealth,row)=>wealth*(1+row.return),1)*(mtd.available?1+mtd.mtd_return!:1)-1 : null;
  if (completedAnnual) metrics.unshift([yearLabel, percent(completedAnnual.return)]);
  return <main className="f2r-static"><style>{styles}</style><div className="f2r-wrap">
    <header className="f2r-head"><nav className="f2r-head-links" aria-label="Related research"><a className="f2r-back" href="/systems/mvar/">← MVAR system</a><a href="/research/mvar/">Strategy research</a><a href="/resources/systems/f2r/MVAR_System_Documentation_v3.0.pdf" target="_blank" rel="noopener noreferrer">System documentation ↗</a></nav><span className="f2r-status">{dataSource === "backup" ? "SAVED SNAPSHOT · PUBLIC" : "CURRENT MODEL · PUBLIC"}</span></header>
    <section className="f2r-hero"><div className="f2r-kicker">PORTFOLIO STRATEGY SYSTEM</div><h1>Multi-View Asset Rotation</h1><p>Conventional machine-learning and pretrained time-series forecasts guide the monthly selection of four equally weighted assets.</p><div className="f2r-issued">{dataSource === "backup" ? "Latest saved data · update unavailable" : "MVAR model portfolio"} · {state.issued_at_display}</div></section>
    {targetReady ? <div className="f2r-freshness" role="status"><strong>Month-end target ready.</strong><span> Performance is complete through {perf.support_end}. The {official.holding_month} target awaits its first scheduled execution close. Current MTD and intramonth Preview have not opened.</span></div> : (!mtd.available || !preview.available) && <div className="f2r-freshness" role="status"><strong>Open-month data not fully published.</strong><span> Latest source release: {state.issued_at_display}. Official targets for holding {official.holding_month} are available. {!mtd.available ? "Current MTD is not published. " : ""}{!preview.available ? "Preview is not published. " : ""}Unavailable fields are not zero values. The viewer displays only validated source-owned data.</span></div>}
    <section className="f2r-summary">
      <div><small>{targetReady ? "LATEST FINALIZED SIGNAL" : "EFFECTIVE SIGNAL"}</small><strong>{official.signal_period}</strong></div>
      <div><small>{targetReady ? "NEXT HOLDING MONTH" : "CURRENT HOLDING"}</small><strong>{official.holding_month}</strong></div>
      <div className={!mtd.available ? "f2r-pending" : ""}><small>CURRENT MTD</small><strong>{mtd.available ? percent(mtd.mtd_return) : targetReady ? "Not started" : "Pending source"}</strong></div>
      <div><small>CURRENT YTD</small><strong>{percent(currentYtd)}</strong><small>{currentYtd===null?"Current-year valuation unavailable":`Through ${valuationThrough}${mtd.available ? " · includes MTD" : " · completed valuation"}`}</small></div>
      <div className={!preview.available ? "f2r-pending" : ""}><small>PREVIEW SIGNAL</small><strong>{preview.available ? preview.signal_period : targetReady ? "Not open" : "Pending source"}</strong></div>
      <div><small>COMPLETED THROUGH</small><strong>{perf.as_of_date}</strong></div>
      <div><small>PUBLISHED MARKET THROUGH</small><strong>{marketThrough}</strong></div>
    </section>
    <nav className="f2r-tabs" aria-label="Dashboard sections">{tabs.map(t => <button type="button" key={t} aria-current={active === t ? "page" : undefined} onClick={() => setActive(t)}>{t}</button>)}</nav>
    {active === "Current Portfolio" && <section className="f2r-current-section">
      <div className="f2r-section-heading"><div><div className="f2r-kicker">{targetReady ? "FINALIZED MONTH-END DECISION" : "EFFECTIVE MONTHLY DECISION"}</div><h2>{targetReady ? "Next model portfolio" : "Current model portfolio"}</h2><p className="f2r-muted">Signal {official.signal_period} → {targetReady ? "scheduled holding" : "holding"} {official.holding_month} · Four equally weighted ETFs</p></div><span className="f2r-decision-label">{targetReady ? "TARGET READY · NOT EXECUTED" : "OFFICIAL · 100% TARGET"}</span></div>
      <div className="f2r-primary-holdings"><Holdings title={targetReady ? "Next portfolio target" : "Effective target"} holdings={official.holdings} note={targetReady ? "The month-end signal is complete. These weights are scheduled targets, not executed holdings." : "Approved target for the current holding month. The weights shown are targets, not live investment-account holdings."} /></div>
      {targetReady && lastExecuted && <div className="f2r-primary-holdings"><Holdings title={`Effective target · ${lastExecuted.holding_month}`} holdings={[lastExecuted.rank1,lastExecuted.rank2,lastExecuted.rank3,lastExecuted.rank4].map((asset,i)=>({asset,rank:i+1,target_weight:0.25}))} note={`Signal ${lastExecuted.month} · executed ${lastExecuted.execution_date}. Original target weights, not marked holdings or account balances.`} /></div>}
      {targetReady && latestCompleted && <p className="f2r-muted">Completed {latestCompleted.month} return: <strong>{percent(latestCompleted.return)}</strong></p>}
      <div className="f2r-secondary-status">
        <section className="f2r-status-item"><div className="f2r-status-top"><strong>Return measurement</strong><span>{mtd.available ? "MARKED" : targetReady ? "NOT STARTED" : "SOURCE NOT PUBLISHED"}</span></div>
          <p className="f2r-muted">{mtd.available ? `Current MTD is the model portfolio return from the preceding calendar month-end close (${perf.support_end}) through ${mtd.as_of_date}. It excludes Preview.` : targetReady ? "The next calendar month has not opened. See Performance for completed returns." : "The open-month return is not published. This does not represent a zero return."}</p>
        </section>
        <section className="f2r-status-item f2r-status-preview"><div className="f2r-status-top"><strong>Intramonth Preview</strong><span>{preview.available ? "PROVISIONAL" : targetReady ? "NOT OPEN" : "SOURCE NOT PUBLISHED"}</span></div>
          {preview.available ? <Holdings title={`Preview as of ${preview.market_cutoff_date} · prospective holding ${preview.prospective_holding_month}`} holdings={preview.holdings} preview note="Provisional only · not executed and excluded from completed performance." /> : <p className="f2r-muted">No provisional target is available yet.</p>}
        </section>
      </div>
      <p className="f2r-boundary">Completed performance ends {perf.as_of_date}; effective targets, open-month MTD, and Preview use separate clocks. Current YTD is measured from the prior year-end close to the latest valid valuation, including current MTD when available. Completed performance excludes current MTD.</p>
    </section>}
    {active === "Performance" && <section><h2>Completed current-model performance</h2><p className="f2r-muted">{perf.support_start} → {perf.support_end}. Current MTD and Preview excluded.</p><div className="f2r-metrics">{metrics.map(([label,value]) => <div className="f2r-metric" key={label}><small>{label}</small><strong>{value}</strong></div>)}</div><LineChart points={perf.growth_series} field="growth" label="Daily cumulative wealth · net" /><LineChart points={perf.drawdown_series} field="drawdown" label="Daily drawdown" percentAxis /><div className="f2r-panel"><div className="f2r-panel-title">Reference portfolio comparison</div><p className="f2r-muted">{state.benchmark_comparison.support_start} → {state.benchmark_comparison.support_end} · Net performance over the same completed daily period. Reference portfolios provide context rather than a benchmark-relative mandate. The charts above show MVAR; the table compares all three portfolios.</p><div className="f2r-table f2r-reference-table"><table><thead><tr><th>Portfolio</th><th>Cumulative return</th><th>CAGR</th><th>Ann. volatility</th><th title="Annualized Sharpe ratio, risk-free rate = 0">Sharpe (Rf=0)</th><th>MDD</th><th>Calmar</th></tr></thead><tbody>{(state.benchmark_comparison?.summary || []).map(r=><tr key={r.series} className={/^(F2R|MVAR)\b/.test(r.series) ? "f2r-model-reference" : undefined}><td>{r.series === "F2R · current canonical model" ? "MVAR" : r.series === "Equal Weight 11 · matched universe" ? "Equal weight · 11 ETFs" : r.series === "SPY / AGG 60 / 40 · practitioner" ? "SPY / AGG 60/40" : r.series.replace(/\bF2R\b/g, "MVAR")}</td><td>{percent(r.cumulative_return)}</td><td>{percent(r.cagr)}</td><td>{percent(r.ann_vol)}</td><td>{number(r.sharpe_rf0)}</td><td>{percent(r.max_drawdown)}</td><td>{number(r.calmar)}</td></tr>)}</tbody></table></div></div><CompletedReturnMatrix monthly={perf.monthly_returns} annual={perf.annual_returns} /><div className="f2r-downloads"><button type="button" className="f2r-export" onClick={() => exportPerformance("daily")}>Download daily wealth &amp; drawdown</button><button type="button" className="f2r-export" onClick={() => exportPerformance("period")}>Download monthly &amp; annual returns</button></div><p className="f2r-muted">CSV files contain completed, source-published values in decimal form (0.01 = 1%); wealth is a growth multiple.</p><p className="f2r-muted">{perf.performance_note.replace(/\bF2R\b/g, "MVAR")}</p></section>}
    {active === "Portfolio History" && <section><div className="f2r-title-row"><div><h2>Portfolio target history</h2><p className="f2r-muted">Latest decision and executed history · 25% per selected ETF</p></div><button className="f2r-export" onClick={exportCsv}>Export CSV</button></div><div className="f2r-table"><table aria-label="MVAR portfolio target history"><thead><tr><th>State</th><th>Signal</th><th>Holding</th><th>Execution</th><th>Rank 1</th><th>Rank 2</th><th>Rank 3</th><th>Rank 4</th></tr></thead><tbody>{!state.historical_targets.full_history.some(r=>r.month===official.signal_period) && <tr data-target-state={targetReady?"TARGET_READY":"OFFICIAL"}><td>{targetReady?"Target ready":"Official"}</td><td>{official.signal_period}</td><td>{official.holding_month}</td><td>—</td>{official.holdings.map(h=><td key={h.asset}>{h.asset}</td>)}</tr>}{[...state.historical_targets.full_history].reverse().map((r,i)=><tr key={r.month+i}><td>Executed</td><td>{r.month}</td><td>{r.holding_month}</td><td>{r.execution_date}</td><td>{r.rank1}</td><td>{r.rank2}</td><td>{r.rank3}</td><td>{r.rank4}</td></tr>)}</tbody></table></div><p className="f2r-muted">CSV includes the 11-ETF target matrix for completed history, Official or Target Ready, and available Preview. Targets use 25% per selected ETF. Unexecuted targets are excluded from completed performance.</p><p className="f2r-muted">Target history starts with the earliest published executed allocation ({state.historical_targets.full_history[0]?.execution_date}). Completed performance has its own support, {perf.support_start} → {perf.support_end}. Any later finalized target is listed separately; provisional Preview is available in the current-portfolio view and CSV only.</p></section>}
    {active === "System" && <section><h2>Investment approach</h2><div className="f2r-split"><div className="f2r-panel"><div className="f2r-panel-title">Forecast → Rank → Allocate</div><p>{state.system.architecture_note.replace(/\bF2R\b/g, "MVAR")}</p><p>Monthly Top-4, equal-weight portfolio. Investment universe: {state.system.universe.join(", ")}.</p></div><div className="f2r-panel"><div className="f2r-panel-title">Timing & accounting</div><p>{state.system.execution_note}</p><p>Provisional targets are not included in historical returns.</p></div></div><div className="f2r-panel"><div className="f2r-panel-title">A broader allocation framework</div><p>Forecast-based rankings offer a different way of selecting assets from momentum and persistent allocation rules. ADAA combines complementary investment decisions; this dashboard reports the standalone MVAR strategy, not its contribution to an integrated portfolio.</p><a href="/systems/adaa/">Explore ADAA →</a></div><div className="f2r-resource-links"><a href="/systems/mvar/">System overview →</a><a href="/research/mvar/">Strategy research →</a><a href="/resources/systems/f2r/MVAR_System_Documentation_v3.0.pdf" target="_blank" rel="noopener noreferrer">System documentation (PDF) ↗</a></div></section>}
    <footer className="f2r-footer">MVAR reports model-portfolio results, not actual investor returns.</footer>
  </div></main>;
}

const styles = `
.f2r-chart-hit{cursor:crosshair;touch-action:pan-y}.f2r-chart svg:focus-visible{outline:1px solid #6e9ab2;outline-offset:-1px}.f2r-chart-focus{display:flex;gap:12px;align-items:center;flex-wrap:wrap;font-size:12px;font-variant-numeric:tabular-nums;color:#a9bdcc;background:#142635;border:1px solid #304554;padding:8px 11px;border-radius:6px;margin:4px 0 10px}.f2r-chart-focus strong{color:#e4f1f6}
@media(min-width:1200px){.f2r-summary{grid-template-columns:repeat(7,minmax(0,1fr))}.f2r-summary>div{padding:14px 11px}.f2r-summary strong{font-size:18px}.f2r-metrics{grid-template-columns:repeat(4,minmax(0,1fr))}}

.f2r-static{min-height:100vh;background:#0a121a;color:#eef4f6;font-family:Inter,system-ui,-apple-system,Segoe UI,sans-serif;padding:0 20px 50px}
.f2r-static *{box-sizing:border-box}.f2r-static a{color:#79cde7;text-decoration:none}.f2r-wrap{max-width:1380px;margin:auto}
.f2r-head{padding:20px 0;display:flex;justify-content:space-between;gap:16px;border-bottom:1px solid #24313d}.f2r-back{font-size:13px}.f2r-status{font-size:11px;border:1px solid #315941;color:#9bd6ac;border-radius:20px;padding:6px 10px;white-space:nowrap}
.f2r-hero{padding:36px 0 24px}.f2r-kicker{letter-spacing:.15em;font-size:11px;color:#8ba2b3;font-weight:700}.f2r-hero h1{font:700 clamp(28px,4vw,54px)/1.12 Georgia,serif;margin:10px 0}.f2r-hero p{max-width:850px;line-height:1.7;color:#abbac5}.f2r-issued,.f2r-muted,.f2r-footer{color:#91a1ad;font-size:13px;line-height:1.65}
.f2r-summary{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:10px}.f2r-summary>div,.f2r-metric,.f2r-panel,.f2r-chart{background:#101d28;border:1px solid #273b4a;border-radius:10px;padding:18px}.f2r-summary small,.f2r-metric small{display:block;font-size:10px;letter-spacing:.09em;color:#91a6b6}.f2r-summary strong,.f2r-metric strong{display:block;font-size:20px;margin-top:9px;overflow-wrap:anywhere}
.f2r-tabs{display:flex;gap:10px;overflow:auto;border-bottom:1px solid #293b49;margin:30px 0 25px}.f2r-tabs button{background:transparent;color:#adbdc9;padding:14px;border:0;border-bottom:3px solid transparent;white-space:nowrap;cursor:pointer}.f2r-tabs button[aria-current=page]{color:#6bc6e6;border-bottom-color:#6bc6e6}
.f2r-static h2{font-size:23px;font-weight:650;margin:12px 0}.f2r-panel-title{font-size:16px;font-weight:700;margin:0 0 16px}.f2r-split{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:22px 0}.f2r-official{border-top:3px solid #48badf}.f2r-preview{border-top:3px solid #d8a54b}.f2r-holdings{display:grid;grid-template-columns:repeat(4,1fr);gap:9px}.f2r-holding{padding:15px 10px;border:1px solid #324656;border-radius:8px;text-align:center}.f2r-holding span{display:block;font-size:11px;color:#a3b5c1}.f2r-holding strong{display:block;font-size:22px;margin:8px 0}.f2r-panel p{line-height:1.7}
.f2r-metrics{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:18px 0}.f2r-chart{margin:15px 0}.f2r-chart svg{display:block;width:100%;height:auto;overflow:visible}.f2r-axis-label{font-size:13px;fill:#a9bdcc;font-variant-numeric:tabular-nums}.f2r-chart-axis{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:12px;color:#92a5b4}@media(max-width:520px){.f2r-axis-label{font-size:21px}.f2r-axis-secondary{display:none}}.f2r-table{overflow:auto;max-height:580px;border:1px solid #324656;border-radius:8px;margin:15px 0}.f2r-table table{width:100%;border-collapse:collapse;font-size:13px}.f2r-table th,.f2r-table td{padding:12px 14px;white-space:nowrap;text-align:left;border-bottom:1px solid #263b49}.f2r-table th{position:sticky;top:0;background:#183041;color:#c5d8e5}.f2r-title-row{display:flex;justify-content:space-between;gap:20px;align-items:center}.f2r-export{color:#deeff6;border:1px solid #51778b;background:#173242;padding:11px 16px;border-radius:7px;cursor:pointer}.f2r-footer{border-top:1px solid #273a49;margin-top:48px;padding-top:20px}.f2r-resource-links{display:flex;flex-wrap:wrap;gap:12px 20px;margin-top:18px}.f2r-head-links{display:flex;flex-wrap:wrap;align-items:center;gap:6px 16px;font-size:12px}.f2r-downloads{display:flex;flex-wrap:wrap;gap:10px;margin-top:18px}.f2r-downloads button{font-size:13px;text-align:left}
.f2r-matrix-scroll{max-height:none}.f2r-matrix-scroll table{font-size:12px;min-width:960px}.f2r-matrix-scroll td,.f2r-matrix-scroll th{text-align:right;padding:10px 8px}.f2r-matrix-scroll th:first-child,.f2r-matrix-scroll td:first-child{text-align:left}.f2r-matrix-scroll td:last-child,.f2r-matrix-scroll th:last-child{font-weight:700;border-left:1px solid #385060}.f2r-return-positive{color:#9ed9c1}.f2r-return-negative{color:#efacaa}.f2r-return-empty{color:#647887}.f2r-matrix-scroll small{font-weight:400;color:#a8bbca}
@media(max-width:950px){.f2r-summary{grid-template-columns:repeat(2,minmax(0,1fr))}.f2r-split{grid-template-columns:1fr}.f2r-holdings{grid-template-columns:repeat(2,1fr)}}@media(max-width:560px){.f2r-static{padding:0 12px 35px}.f2r-summary{grid-template-columns:1fr 1fr}.f2r-metrics{grid-template-columns:repeat(2,1fr)}.f2r-summary strong{font-size:15px}.f2r-head{align-items:center}.f2r-status{font-size:9px}.f2r-hero{padding-top:22px}}
/* F2R public-state readability: compact shell, authoritative targets first, 
   missing source states never rendered as empty full-height portfolios. */
.f2r-static{padding-bottom:36px;background:#0a1219}
.f2r-wrap{max-width:1200px}
.f2r-head{padding:17px 0;border-color:#213440}
.f2r-hero{padding:23px 0 19px}
.f2r-hero h1{font-size:clamp(29px,3vw,43px);margin:8px 0 9px;letter-spacing:-.035em}
.f2r-hero p{max-width:900px;margin:0 0 8px;font-size:14px;line-height:1.55}
.f2r-issued{font-size:12px}
.f2r-summary{gap:9px;margin-top:14px;grid-template-columns:repeat(7,minmax(0,1fr))}
.f2r-summary>div{padding:13px 14px;border-radius:9px;background:#101f2b}
.f2r-summary strong{font-size:17px;margin-top:6px}
.f2r-summary .f2r-pending{background:#1c2228;border-color:#594b32}
.f2r-summary .f2r-pending strong{font-size:13px;color:#e4c996}
.f2r-freshness{margin:10px 0 10px;padding:11px 15px;background:#241e19;border:1px solid #645036;border-radius:8px;color:#c8b7a0;font-size:12px;line-height:1.55}
.f2r-freshness strong{color:#f1d7ad;margin-right:5px}
.f2r-tabs{margin:22px 0 21px;gap:5px}
.f2r-tabs button{padding:11px 15px;font-size:13px}
.f2r-current-section h2{margin:5px 0 4px;font-size:24px}
.f2r-section-heading{display:flex;justify-content:space-between;align-items:center;gap:16px}
.f2r-decision-label{font-size:10px;border:1px solid #275a70;color:#8bd6f0;background:#0b2935;padding:8px 11px;border-radius:999px;white-space:nowrap}
.f2r-primary-holdings{margin:17px 0}
.f2r-primary-holdings>.f2r-panel{padding:19px 20px;background:#0f2130}
.f2r-primary-holdings .f2r-holdings{gap:12px}
.f2r-primary-holdings .f2r-holding{padding:15px;border:1px solid #375063;background:#0c1925}
.f2r-primary-holdings .f2r-holding strong{font-size:25px}
.f2r-secondary-status{display:grid;grid-template-columns:1fr 1fr;gap:11px;margin:15px 0}
.f2r-status-item{border:1px solid #30414b;background:#101c26;border-radius:9px;padding:17px 19px;min-height:115px}
.f2r-status-top{display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:14px}
.f2r-status-top span{font-size:9px;letter-spacing:.06em;color:#e0bd85}
.f2r-status-preview{border-left:3px solid #bd9148}
.f2r-status-value{font-size:23px;font-weight:700;margin:12px 0}.f2r-status-value small{font-size:12px;color:#99acbb;font-weight:400}
.f2r-boundary{border-top:1px solid #293c48;margin-top:20px;padding-top:14px;color:#8ea1ae;font-size:12px;line-height:1.65}
.f2r-secondary-status .f2r-panel{margin-top:12px;padding:10px}
.f2r-secondary-status .f2r-holdings{grid-template-columns:repeat(4,minmax(0,1fr))}
@media(max-width:850px){.f2r-summary{grid-template-columns:repeat(3,minmax(0,1fr))}.f2r-secondary-status{grid-template-columns:1fr}.f2r-section-heading{align-items:flex-start;flex-direction:column;gap:6px}}
@media(max-width:550px){.f2r-summary{grid-template-columns:repeat(2,minmax(0,1fr))}.f2r-summary>div{padding:12px}.f2r-section-heading h2{font-size:22px}.f2r-primary-holdings .f2r-holdings{grid-template-columns:repeat(2,minmax(0,1fr))}.f2r-freshness{font-size:11px}.f2r-hero h1{font-size:29px}.f2r-static{padding-inline:12px}}

/* Keep the monitoring cards and portfolio identities legible on narrow screens. */
.f2r-summary strong,.f2r-metric strong,.f2r-table td{font-variant-numeric:tabular-nums}
.f2r-matrix-scroll th:first-child,.f2r-matrix-scroll td:first-child{position:sticky;left:0;z-index:1;background:#101d28;box-shadow:1px 0 0 #324656}
.f2r-matrix-scroll th:first-child{background:#183041;z-index:2}
.f2r-tabs button:focus-visible,.f2r-export:focus-visible{outline:2px solid #79cde7;outline-offset:-2px}
@media(min-width:851px) and (max-width:1120px){.f2r-summary{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media(max-width:550px){
  .f2r-secondary-status .f2r-holdings{grid-template-columns:repeat(2,minmax(0,1fr))}
  .f2r-summary strong{font-size:15px}
  .f2r-chart{padding:12px}
  .f2r-title-row{align-items:flex-start;flex-wrap:wrap;gap:8px}
  .f2r-decision-label{white-space:normal}
}

.f2r-reference-table th:not(:first-child),.f2r-reference-table td:not(:first-child){text-align:right}
.f2r-reference-table td:first-child,.f2r-reference-table th:first-child{position:sticky;left:0;background:#101d28;z-index:1}
.f2r-reference-table th:first-child{background:#183041;z-index:2}
.f2r-reference-table .f2r-model-reference td{background:#142c3a;font-weight:650}
.f2r-reference-table .f2r-model-reference td:first-child{box-shadow:inset 3px 0 #52bddf}

/* Consistent separation of peer panels without changing dashboard density. */
.f2r-static{--mvar-panel-gap:16px}
.f2r-wrap>section:not(.f2r-summary):not(.f2r-hero)>:is(.f2r-panel,.f2r-chart,.f2r-split,.f2r-metrics,.f2r-primary-holdings,.f2r-secondary-status)+:is(.f2r-panel,.f2r-chart,.f2r-split,.f2r-metrics,.f2r-primary-holdings,.f2r-secondary-status){margin-top:var(--mvar-panel-gap)}
.f2r-wrap>section>.f2r-panel{margin-bottom:var(--mvar-panel-gap)}
.f2r-split,.f2r-secondary-status{gap:var(--mvar-panel-gap)}
.f2r-panel>p:last-child,.f2r-panel>.f2r-table:last-child{margin-bottom:0}
@media(max-width:850px){.f2r-static{--mvar-panel-gap:12px}}
/* Keep narrow charts tall enough to inspect daily observations. */
.f2r-chart[data-compact="true"] .f2r-axis-label{font-size:10px}
.f2r-chart[data-compact="true"] .f2r-axis-secondary{display:none}
.f2r-table td{color:inherit}
.f2r-secondary-status{align-items:start}
@media(min-width:1200px){.f2r-static .f2r-metrics{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media(max-width:550px){.f2r-tabs{flex-wrap:wrap;gap:2px}.f2r-tabs button{padding:10px 7px;font-size:12px}}


`;
