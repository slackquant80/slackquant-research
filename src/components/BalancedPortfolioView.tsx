"use client";
import { useState } from "react";
import { LivePerformanceChart } from "@/components/LivePerformanceChart";
import { LiveMonthlyReturnsChart } from "@/components/LiveMonthlyReturnsChart";
import { bookKeys, costKeys, comparison, labels, type BalancedEvidence, type Cost } from "@/lib/balancedEvidence";

const name = labels.EA_AFI;
const bm = labels.ACWI_AGG;
const pct = (v:number) => `${(100*v).toFixed(2)}%`;
const fmt = (v:number) => v.toFixed(2);
const provenanceLabels = {ANCHOR:"Anchor",DIRECT_APPEND:"Direct append",RECOVERED_MARK:"Recovered mark"} as const;
function Stats({e,c}:{e:BalancedEvidence;c:Cost}) {
  const m=e.historical.books.EA_AFI[c].metrics;
  return <div className="metrics system-metrics">{[[pct(m.cagr),"CAGR"],[pct(m.vol),"Annualized volatility"],[pct(m.mdd),"Maximum drawdown"],[fmt(m.sharpe),"BIL-excess Sharpe"]].map(([value,label])=><div className="metric" key={label}><div className="value">{value}</div><div className="label">{label}</div></div>)}</div>;
}
function Comparators({e,c}:{e:BalancedEvidence;c:Cost}) {
  return <div className="evidence-table-wrap" role="region" aria-label="Portfolio comparison" tabIndex={0}><table className="evidence-table"><thead><tr><th>Portfolio</th><th>CAGR</th><th>Vol.</th><th>MDD</th><th>Sharpe¹</th><th>Annual L1²</th></tr></thead><tbody>{bookKeys.map(k=>{const m=e.historical.books[k][c].metrics;return <tr key={k}><th scope="row">{labels[k]}</th><td>{pct(m.cagr)}</td><td>{pct(m.vol)}</td><td>{pct(m.mdd)}</td><td>{fmt(m.sharpe)}</td><td>{pct(m.turn)}</td></tr>})}</tbody></table></div>;
}
function Drawdown({e,c}:{e:BalancedEvidence;c:Cost}) {
  const dates=e.historical.dates;const values=(v:number[])=>{let peak=1;return v.map(w=>{peak=Math.max(peak,w);return w/peak-1;});};const a=values(e.historical.books.EA_AFI[c].nav),b=values(e.historical.books.ACWI_AGG[c].nav);
  const lo=Math.min(-.05,Math.floor(Math.min(...a,...b)*20)/20);const x=(i:number)=>58+(Date.parse(dates[i])-Date.parse(dates[0]))/(Date.parse(dates.at(-1)!)-Date.parse(dates[0]))*778;const y=(v:number)=>24+v/lo*232;
  return <figure className="live-performance-figure"><figcaption className="live-performance-head"><div><h3>Drawdown</h3><p>From each portfolio’s prior daily wealth peak.</p></div><div className="live-performance-legend"><span><i className="live-series-swatch primary"/>{name}</span><span><i className="live-series-swatch benchmark"/>{bm}</span></div></figcaption><div className="live-performance-scroll" role="region" aria-label="Historical drawdown chart" tabIndex={0}><svg className="live-performance-svg" viewBox="0 0 860 292" role="img" aria-label="Daily drawdown comparison" data-observations={dates.length}>{Array.from({length:5},(_,i)=>lo*i/4).map(v=><g key={v}><line className="live-chart-grid" x1={58} x2={836} y1={y(v)} y2={y(v)}/><text className="live-chart-axis" x={50} y={y(v)+4} textAnchor="end">{Math.round(v*100)}%</text></g>)}{[a,b].map((v,i)=><path key={i} className={`live-chart-line ${i?"benchmark":"primary"}`} d={v.map((q,j)=>`${j?"L":"M"}${x(j).toFixed(2)},${y(q).toFixed(2)}`).join(" ")}/>)}<text className="live-chart-date" x={58} y={280}>{dates[0]}</text><text className="live-chart-date" x={836} y={280} textAnchor="end">{dates.at(-1)}</text></svg></div></figure>;
}
export function HistoricalEvidence({e,c="10",extended=false}:{e:BalancedEvidence;c?:Cost;extended?:boolean}) {
  const v=comparison(e,c);return <><p className="body-copy">{e.historical.dates[0]} → {e.historical.dates.at(-1)} · {e.historical.dates.length.toLocaleString("en-US")} daily wealth marks · {c} bp per side · retrospective model comparison.</p><Stats e={e} c={c}/><LivePerformanceChart points={v.points} frequency="daily" primaryLabel={name} benchmarkLabel={bm} title="Historical Net Wealth" subtitle="Common support; initial wealth = 1.0"/>{extended&&<Drawdown e={e} c={c}/>}<LiveMonthlyReturnsChart rows={v.recentMonthly} primaryLabel={name} benchmarkLabel={bm} title="Recent Completed Monthly Returns" subtitle="Latest 12 months within the frozen research window"/><Comparators e={e} c={c}/><p className="body-copy">¹ Excess-return Sharpe relative to BIL. ² Gross annualized L1 turnover (buys plus sells). Higher returns in the selected historical sample do not establish future excess returns.</p></>;
}
function Annual({e,c}:{e:BalancedEvidence;c:Cost}) {return <div className="evidence-table-wrap" role="region" aria-label="Annual returns" tabIndex={0}><table className="evidence-table"><thead><tr><th>Year</th>{bookKeys.map(k=><th key={k}>{labels[k]}</th>)}</tr></thead><tbody>{Object.keys(e.historical.books.EA_AFI[c].annual).map(y=><tr key={y}><th scope="row">{y}{y==="2019"||y==="2026"?"*":""}</th>{bookKeys.map(k=><td key={k}>{pct(e.historical.books[k][c].annual[y])}</td>)}</tr>)}</tbody></table></div>;}
function signed(v:number){return (v>0?"+":"")+pct(v);}
function delta(v:number){return (v>0?"+":"")+fmt(100*v)+" pp";}
function tone(v:number){return v>0?"positive":v<0?"negative":"neutral";}
export function BalancedDashboard({e}:{e:BalancedEvidence}) {
  const [c,setCost]=useState<Cost>("10");
  const p=e.portfolio,z=e.shadow,book=z.books[c],available=z.dates.length>1;
  const current=book.portfolio.at(-1)!-1,benchmark=book.benchmark.at(-1)!-1;
  const points=z.dates.map((date,i)=>({date,primary:book.portfolio[i],benchmark:book.benchmark[i]}));
  const positions=[...p.positions].sort((a,b)=>b.drift-a.drift||a.ticker.localeCompare(b.ticker));
  const top=positions.slice(0,5),largest=positions[0]?.drift??0;
  return <main className="shell balanced-dashboard">
    <header className="bd-hero">
      <div><div className="bd-eyebrow">Investment strategies / Balanced portfolios</div>
        <h1>Balanced Portfolio</h1><p className="bd-subtitle">Equity Alpha / Adaptive Fixed Income 60:40</p>
        <p className="bd-description">Global equity and active fixed income, combined at the ETF level. Monthly decisions, daily valuation.</p>
      </div>
      <div className="bd-hero-meta"><span className="bd-model-label">Unfunded model portfolio</span><span>USD · Benchmark ACWI / AGG 60:40</span><span>Valuation <strong>{p.through}</strong></span></div>
    </header>
    <nav className="bd-nav" aria-label="Dashboard sections">{[["snapshot","Overview"],["performance","Performance"],["portfolio","Portfolio"],["annual","Annual returns"],["shadow","Monitoring"]].map(([id,l])=><a key={id} href={"#"+id}>{l}</a>)}</nav>
    <section id="snapshot" className="bd-overview">
      <div className="bd-panel bd-strategy">
        <div className="bd-panel-label">Strategic capital allocation</div>
        <div className="bd-allocation" role="img" aria-label="Target capital budgets: Equity Alpha 60 percent, AFI 40 percent"><span className="bd-equity">60%</span><span className="bd-bonds">40%</span></div>
        <div className="bd-sleeves"><a href="/systems/equity-alpha/"><i/>Equity Alpha →</a><a href="/systems/afi/"><i/>Adaptive Fixed Income →</a></div>
        <p>Fixed monthly target budgets, not current sleeve attribution.</p>
      </div>
      <div className="bd-panel bd-current">
        <div className="bd-panel-label">Model return since anchor <span>{c} bp / side</span></div>
        <div className="bd-current-values">
          <div><small>Strategy</small><strong className={available?tone(current):"neutral"}>{available?signed(current):"—"}</strong></div>
          <div><small>Benchmark</small><strong>{available?signed(benchmark):"—"}</strong></div>
          <div><small>Difference</small><strong className={available?tone(current-benchmark):"neutral"}>{available?delta(current-benchmark):"—"}</strong></div>
        </div>
        <p>{z.dates[0]} → {z.dates.at(-1)} · Separate model record, not MTD or YTD.</p>
      </div>
      <div className="bd-panel bd-state"><div className="bd-panel-label">Effective portfolio</div><dl><div><dt>Signal</dt><dd>{p.signal}</dd></div><div><dt>Execution</dt><dd>{p.execution}</dd></div><div><dt>ETF positions</dt><dd>{p.positions.length}</dd></div></dl></div>
    </section>
    <section id="performance" className="prose-section bd-section">
      <div className="bd-section-head"><div><div className="bd-eyebrow">Historical evidence</div><h2>Performance & risk</h2></div><div className="bd-cost"><span>Transaction cost / side</span><div className="actions" role="group" aria-label="Transaction cost per side">{costKeys.map(k=><button key={k} className={`btn ${c===k?"primary":"soft"}`} aria-pressed={c===k} onClick={()=>setCost(k)}>{k} bp</button>)}</div></div></div>
      <HistoricalEvidence e={e} c={c} extended/>
    </section>
    <section id="portfolio" className="prose-section bd-section">
      <div className="bd-section-head"><div><div className="bd-eyebrow">Consolidated ETF exposure</div><h2>Current portfolio</h2></div><div className="bd-date">Valuation {p.through}</div></div>
      <p className="body-copy">Effective target {p.signal} · executed {p.execution}. Holdings drift between monthly rebalances. The figures below are consolidated ETF weights, not attributed sleeve exposures.</p>
      <div className="bd-panel bd-holdings-summary"><div><div className="bd-panel-label">Largest position</div><strong>{positions[0]?.ticker??"—"}</strong><span>{pct(largest)} of drifted portfolio</span></div><div><div className="bd-panel-label">Top five positions</div><strong>{pct(top.reduce((a,q)=>a+q.drift,0))}</strong><span>Combined drift weight</span></div><div><div className="bd-panel-label">ETF positions</div><strong>{p.positions.length}</strong><span>Consolidated holdings</span></div></div>
      <div className="evidence-table-wrap" role="region" aria-label="Consolidated target and drift weights" tabIndex={0}><table className="evidence-table bd-weights"><thead><tr><th>ETF</th><th>Drift weight</th><th>Target</th><th>Drift</th><th>Difference (pp)</th></tr></thead><tbody>{positions.map(q=><tr key={q.ticker}><th scope="row">{q.ticker}</th><td><div className="bd-weight-track" aria-hidden="true"><span style={{width:`${q.drift*100}%`}}/></div></td><td>{pct(q.target)}</td><td>{pct(q.drift)}</td><td className={tone(q.drift-q.target)}>{fmt(100*(q.drift-q.target))}</td></tr>)}</tbody><tfoot><tr><th scope="row">Total</th><td/><td>{pct(p.positions.reduce((a,q)=>a+q.target,0))}</td><td>{pct(p.positions.reduce((a,q)=>a+q.drift,0))}</td><td>{fmt(100*p.positions.reduce((a,q)=>a+q.drift-q.target,0))}</td></tr></tfoot></table></div>
    </section>
    <section id="annual" className="prose-section bd-section"><div className="bd-eyebrow">Historical evidence · {c} bp / side</div><h2>Calendar-year returns</h2><Annual e={e} c={c}/><p className="body-copy">* Partial years: 2019 begins on February 1; 2026 ends on November 30.</p></section>
    <section id="shadow" className="prose-section bd-section">
      <div className="bd-section-head"><div><div className="bd-eyebrow">Separate model record</div><h2>Model monitoring</h2></div><span className="bd-date">{c} bp / side</span></div>
      <div className="bd-monitor-grid"><div className="bd-panel"><small>Anchor</small><strong>{z.dates[0]}</strong></div><div className="bd-panel"><small>Marked through</small><strong>{z.dates.at(-1)}</strong></div><div className="bd-panel"><small>Direct appends</small><strong>{z.direct}</strong></div><div className="bd-panel"><small>Recovered marks</small><strong>{z.recovered}</strong></div></div>
      <p className="body-copy">The unfunded model record has its own wealth base. The strategy starts from inherited drift; the benchmark starts at target weights. Recovered marks use later verified data, not contemporaneous execution evidence. Calendar MTD/YTD are not reported.</p>
      {available?<LivePerformanceChart points={points} frequency="daily" primaryLabel={name} benchmarkLabel={bm} title="Model wealth since anchor" subtitle={`Separate unfunded record · ${c} bp per side · no annualized metrics`}/>:<p className="body-copy">Anchor only. No forward return has been recorded.</p>}
      <h3>Session provenance</h3><div className="evidence-table-wrap" role="region" aria-label="Shadow session provenance" tabIndex={0}><table className="evidence-table bd-provenance"><thead><tr>{["Session","Record type","Source data through"].map(h=><th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{[...z.provenance].reverse().map(q=><tr key={q.date}><th scope="row">{q.date}</th><td>{provenanceLabels[q.kind]}</td><td>{q.source_observed_through}</td></tr>)}</tbody></table></div>
    </section>
    <footer className="bd-footer"><strong>Model and implementation</strong><p>Historical results are retrospective model evidence, not actual account performance. The portfolio is independent of ADAA and PDS. Transaction costs apply to consolidated traded notional.</p><a href="/systems/balanced-6040/">View System →</a></footer>
  </main>;
}
