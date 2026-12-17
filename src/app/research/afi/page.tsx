import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getResearch } from "@/data/research";
import { ResearchPaperHero } from "@/components/ResearchPaperHero";
import { MethodsUsed } from "@/components/MethodsUsed";
import { CitationBox } from "@/components/CitationBox";
import { afiPaper } from "@/data/afiPaperEvidence";

export const metadata: Metadata = {
  title: "Adaptive Fixed Income (AFI)",
  description: "Historical evidence on tactical bond allocation, rate-conditioned machine learning and matched fixed-income portfolio comparisons.",
  alternates: {canonical:"/research/afi/"},
};
const number=(v:string)=>Number(v.replace("−","-"));
const riskHeaders=["Portfolio","CAGR (%)","Vol. (%)","Daily MDD (%)","Sharpe¹","Ann. one-way turnover (%)"];

function EvidenceTable({id,title,headers,rows,note,source}:{id:string;title:string;headers:string[];rows:string[][];note:string;source:string}){
  return <div className="selected-table-block" id={id}>
    <div className="selected-exhibits-head"><h3 className="section-title">{title}</h3><p>{note}</p></div>
    <div className="evidence-table-wrap" role="region" aria-label={title} tabIndex={0}>
      <table className="evidence-table afi-paper-table"><thead><tr>{headers.map(h=><th key={h} scope="col">{h}</th>)}</tr></thead>
      <tbody>{rows.map(r=><tr key={r[0]} className={r[0]==="AFI"?"afi-primary-row":undefined}>{r.map((v,i)=>i===0?<th scope="row" key={i}>{v}</th>:<td key={i}>{v}</td>)}</tr>)}</tbody></table>
    </div><div className="evidence-table-source">Source: AFI working paper, {source}.</div>
  </div>;
}
function PaperPathFigure({kind}:{kind:"wealth"|"drawdown"}){
  const wealth=kind==="wealth",title=wealth?"Growth of $100":"Daily drawdown from the running peak";
  const src="/assets/research/afi/"+kind+"-paper.svg";
  const series=[["AFI","#147D76"],["AGG","#B87939"],["BIL","#999B9D"],["Short EW","#805FA3"]];
  return <figure className="live-performance-figure afi-paper-figure">
    <figcaption className="live-performance-head"><div><h3>{title}</h3><p>Fixed working-paper sample · 10 bp per side · USD daily net NAV</p></div><div className="live-performance-legend">{series.map(([label,color])=><span key={label}><i className="live-series-swatch" style={{background:color}}/>{label}</span>)}</div></figcaption>
    <div className="live-performance-scroll" role="region" aria-label={title+" chart"} tabIndex={0}><a href={src} target="_blank" rel="noopener noreferrer" className="afi-figure-link" aria-label={"Open full-size "+title+" figure"}><img className="live-performance-svg afi-paper-path" src={src} width={750} height={248} alt={wealth?"Daily growth of 100 dollars for AFI, AGG, BIL and Short EW through 11 December 2026":"Daily drawdowns of AFI, AGG, BIL and Short EW through 11 December 2026"}/></a></div>
    <div className="evidence-table-source">Source: AFI working paper, Figure {wealth?"3":"4"}. Original plotted vector paths retained; axis text adapted to web.</div>
  </figure>;
}
function AnnualFigure(){
  const rows=afiPaper.annual, x=(i:number)=>66+i*57, y=(v:number)=>24+(9-v)/23*230;
  return <figure className="live-performance-figure afi-paper-figure">
    <figcaption className="live-performance-head"><div><h3>Calendar-year returns</h3><p>AFI and AGG · net of 10 bp per side · partial years marked *</p></div><div className="live-performance-legend"><span><i className="live-series-swatch primary"/>AFI</span><span><i className="live-series-swatch benchmark"/>AGG</span></div></figcaption>
    <div className="live-performance-scroll" role="region" aria-label="Annual return comparison" tabIndex={0}>
      <svg className="live-performance-svg" viewBox="0 0 860 300" role="img" aria-label="Annual AFI and AGG returns, 2014 to 2026">
        {[-14,-10,-5,0,5,9].map(v=><g key={v}><line x1={48} x2={820} y1={y(v)} y2={y(v)} stroke={v===0?"#8b9397":"#e1e4e5"} strokeWidth={v===0?1.4:1}/><text x={40} y={y(v)+4} textAnchor="end" className="live-chart-axis">{v}%</text></g>)}
        {rows.map((row,i)=><g key={row[0]}>{[1,2].map(j=>{const v=number(row[j]);return <rect key={j} x={x(i)+(j===1?-9:10)} y={Math.min(y(0),y(v))} width={16} height={Math.abs(y(v)-y(0))} fill={j===1?"#21576c":"#929da4"}><title>{row[0]} · {j===1?"AFI":"AGG"}: {row[j]}%</title></rect>})}<text x={x(i)+8} y={278} textAnchor="middle" className="live-chart-axis">{row[0]}</text></g>)}
      </svg>
    </div><div className="evidence-table-source">Chart of the fixed calendar-year results in Table 6; no subsequent market data.</div>
  </figure>;
}
function RiskFigure(){
  const entries=afiPaper.allocations, x=(v:number)=>85+(Math.abs(v)-6)/4*720,y=(v:number)=>248-(v-2)/1.8*212;
  const offsets=[[12,-12],[-12,16],[12,-9],[-12,-10],[-12,-12]];
  return <figure className="live-performance-figure afi-paper-figure">
    <figcaption className="live-performance-head"><div><h3>Matched allocation trade-offs</h3><p>Net CAGR versus daily drawdown depth · smaller drawdowns to the left</p></div></figcaption>
    <div className="live-performance-scroll" role="region" aria-label="Matched allocation return and drawdown chart" tabIndex={0}>
      <svg className="live-performance-svg" viewBox="0 0 860 300" role="img" aria-label="AFI and four allocation alternatives by CAGR and maximum drawdown">
        {[6,7,8,9,10].map(v=><g key={v}><line x1={x(v)} x2={x(v)} y1={24} y2={248} stroke="#e1e4e5"/><text x={x(v)} y={268} textAnchor="middle" className="live-chart-axis">{v}%</text></g>)}
        {[2,2.5,3,3.5].map(v=><g key={v}><line x1={85} x2={805} y1={y(v)} y2={y(v)} stroke="#e1e4e5"/><text x={76} y={y(v)+4} textAnchor="end" className="live-chart-axis">{v.toFixed(1)}%</text></g>)}
        <text x={85} y={16} className="live-chart-axis">Net CAGR</text><text x={445} y={290} textAnchor="middle" className="live-chart-axis">Maximum drawdown depth</text>
        {entries.map((r,i)=>{const xx=x(number(r[3])),yy=y(number(r[1]));return <g key={r[0]}><circle cx={xx} cy={yy} r={i===0?6:4.5} fill={i===0?"#21576c":"#839099"}><title>{r[0]}: {r[1]}% CAGR, {r[3]}% MDD</title></circle><text x={xx+offsets[i][0]} y={yy+offsets[i][1]} textAnchor={offsets[i][0]<0?"end":"start"} fontSize={12} fill={i===0?"#21576c":"#48545c"} fontWeight={i===0?700:500}>{r[0]}</text></g>})}
      </svg>
    </div><div className="evidence-table-source">Chart derived from Table 7; the historical comparison is not an independent model-selection test.</div>
  </figure>;
}
export default function AfiResearchPage(){
  const item=getResearch("afi"); if(!item)notFound();
  return <main><ResearchPaperHero item={item}/>
    <div className="shell detail-layout afi-detail-layout">
      <aside className="toc"><strong>On this page</strong>{[["overview","Overview"],["question","Research Question"],["findings","Key Findings"],["design","Research Design"],["evidence","Selected Evidence"],["components","Component Comparisons"],["application","Portfolio Application"],["limits","Robustness & Limitations"],["implementation","Research & Implementation"],["methods","Quantitative Methods"],["citation","Citation"]].map(([id,label])=><a href={"#"+id} key={id}>{label}</a>)}</aside>
      <article>
        <section id="overview" className="prose-section"><h2>Overview</h2><p className="lede">{item.shortSummary}</p>
          <p className="body-copy">The study asks whether combining a fixed momentum–risk ranking with a rate-conditioned forecast improves the return–risk trade-off of an active bond allocation. AGG represents broad bond exposure; BIL and a diversified short-duration basket provide lower-risk references.</p>
          <div className="metrics">{[["3.14%","Net CAGR"],["3.79%","Annualized volatility"],["−6.67%","Daily maximum drawdown"],["0.340","BIL-excess Sharpe"]].map(([v,l])=><div className="metric" key={l}><div className="value">{v}</div><div className="label">{l}</div></div>)}</div>
          <p className="evidence-note">Fixed working-paper sample: {afiPaper.period}. 3,131 daily returns, USD, net of 10 bp per side. This is not the refreshed model record.</p>
        </section>
        <section id="question" className="prose-section"><h2>Research Question</h2><div className="question">{item.researchQuestion}</div></section>
        <section id="findings" className="prose-section"><h2>Key Findings</h2><div className="finding-list">{item.findings.map(f=><div className="finding" key={f}><div>{f}</div></div>)}</div></section>
        <section id="design" className="prose-section"><h2>Research Design</h2>
          <div className="f2r-process-grid equity-decision-flow">{[["20% · Exposure","Tactical Core","Compare AGG and BIL relative to their 13-month means. Allocate 6/7 to the stronger and 1/7 to the other."],["40% · Selection","Rule-Based Satellite","Rank momentum, volatility and correlation (MVC), with twice the weight on momentum rank."],["40% · Prediction","Machine Learning Satellite","Pooled ridge regression predicts relative ETF returns from price ranks and Treasury yield interactions."]].map(([v,h,p])=><div className="system-role-card" key={h}><div className="kicker">{v}</div><h3>{h}</h3><p>{p}</p></div>)}<div className="system-role-card equity-decision-output"><div className="kicker">Consolidated allocation</div><h3>Independent selection, one ETF target</h3><p>Once the model is active, each satellite retains eligible top-five holdings and fills to three equal-weight ETFs. Combine target weights, then charge costs once on consolidated trades.</p></div></div>
          <h3>Rate-conditioned cross-sectional prediction</h3>
          <div className="method-grid"><div className="method-card"><div className="num">01 · Price ranks</div><h3>Seven ETF characteristics</h3><p>1-, 3-, 6- and 12-month returns; MVC momentum, negative volatility and negative correlation.</p></div><div className="method-card"><div className="num">02 · Rate environment</div><h3>Eleven Treasury variables</h3><p>2-, 5- and 10-year yield levels, slope and curvature, and one- and three-month yield changes.</p></div><div className="method-card"><div className="num">03 · Interaction design</div><h3>84 regression columns</h3><p>Seven price ranks and 77 price–yield interactions. Predict relative holding-period returns, not Treasury yields. Forecast ranks determine selection rather than sizing.</p></div></div>
          <p className="body-copy">The pooled regression uses an equally weighted expanding training sample with a fixed ridge penalty of 100 on the unnormalized Gram matrix. Standardization uses training moments only; labels use execution-to-execution returns demeaned across all 13 ETFs. Training requires 36 matured signal months. The first fit on 31 July 2017 uses 468 rows; the final fit on 30 November 2026 uses 148 months. Of 150 signals, the initial 37 use unbuffered MVC for both satellites; the remaining 113 use the forecasting model.</p>
          <p className="body-copy">Monthly decisions use completed month-end closes; existing holdings earn returns through the next trading-day execution close. Trading costs are applied once to consolidated turnover. Treasury publication times and historical data revisions were not independently verified.</p>
          <EvidenceTable id="target-example" title="Consolidated target example · 30 November 2026" headers={["ETF","Core (pp)","MVC (pp)","Ridge (pp)","Total (%)"]} rows={afiPaper.target} note="Executed on 1 December 2026. Contributions are percentages of total portfolio capital; rounding may affect displayed sums." source="Table 4"/>
        </section>
        <section id="evidence" className="prose-section"><h2>Selected Evidence</h2>
          <EvidenceTable id="paper-performance" title="Full-period risk and return" headers={riskHeaders} rows={afiPaper.performance} note="Common daily support, 1 July 2014–11 December 2026. 10 bp per dollar bought or sold. ¹Sharpe uses daily BIL-excess returns; undefined for BIL." source="Table 5"/>
          <p className="body-copy">AFI earned more and had a shallower maximum drawdown than AGG. Treasury bills and the short-duration equal-weight basket had lower drawdowns; AFI is an active bond allocation, not a cash substitute. Short EW rebalances BIL, SHY, VCSH and VTIP to equal monthly weights.</p>
          <PaperPathFigure kind="wealth"/><PaperPathFigure kind="drawdown"/>
          <AnnualFigure/>
          <EvidenceTable id="paper-annual" title="Calendar-year net returns (%)" headers={["Year","AFI","AGG","BIL","Short EW"]} rows={afiPaper.annual} note="* 2014 starts on 1 July; 2026 ends on 11 December. All returns are USD net of 10 bp per side." source="Table 6"/>
          <p className="body-copy">In 2022 AFI lost 2.84% versus 13.02% for AGG; BIL gained 1.40%. AFI lagged the two lower-duration alternatives in 2024 and partial 2026, and narrowly lagged AGG in 2025. The advantage depends on the market environment and comparator.</p>
        </section>
        <section id="components" className="prose-section"><h2>Component Comparisons</h2>
          <RiskFigure/>
          <EvidenceTable id="paper-allocations" title="Matched allocation comparisons" headers={riskHeaders} rows={afiPaper.allocations} note="Common universe, initialization, execution and cost conventions. The rule-only portfolios use unbuffered MVC; buffered MVC and Ridge use rank retention." source="Table 7"/>
          <p className="body-copy">Relative to buffered MVC, the mixed portfolio increases historical CAGR by 0.43 percentage points and reduces drawdown depth by about 2.1 percentage points. The all-Ridge satellite has higher return, volatility and turnover. The mixed design has a shallower drawdown than either matched single-satellite alternative, not a uniquely optimal allocation.</p>
          <h3>Forecast-model selection</h3>
          <div className="metrics">{[["0.121","Rate-conditioned rank IC"],["−0.040","Price-only rank IC"],["112","Scored months"]].map(([v,l])=><div className="metric" key={l}><div className="value">{v}</div><div className="label">{l}</div></div>)}</div>
          <EvidenceTable id="paper-models" title="Selected model comparisons" headers={["Specification","CAGR (%)"]} rows={[["Rate-conditioned Ridge","3.11"],["Price-only Ridge","1.59"],["Shallow rate-based tree boosting","1.46"]]} note="Mean rank IC is the Spearman correlation of predicted and realized ETF return ranks. Common 40/60 core/satellite split, 10 bp per side. These are model-selection diagnostics, not the final 20/40/40 AFI portfolio." source="Section 7, Forecast-model selection"/>
          <p className="body-copy">With expanded inputs, Bayesian shrinkage earns 2.77% versus 2.58% for its matched Ridge model. Ridge is a natural regularization choice given correlated inputs and limited monthly rate states, but its relative performance is specification-dependent.</p>
          <EvidenceTable id="paper-subperiod" title="Subperiod returns and allocation characteristics" headers={["Portfolio","ML-period CAGR (%)","Recent CAGR (%)","ACWI corr.","Effective N"]} rows={afiPaper.subperiod} note="ML period: August 2017–11 December 2026; recent: October 2024–11 December 2026. Effective N measures weight concentration, not independent risk sources. Correlation uses full-sample daily returns." source="Table 8"/>
        </section>
        <section id="application" className="prose-section"><h2>Portfolio Application</h2>
          <EvidenceTable id="paper-mixed" title="Matched 60:40 stock–bond portfolios" headers={["Bond allocation (40%)","CAGR (%)","Vol. (%)","Daily MDD (%)","Sharpe¹"]} rows={afiPaper.mixed} note="ACWI supplies the other 60% in every portfolio. Common daily support and monthly rebalancing, consolidated costs of 10 bp per side, BIL-excess Sharpe." source="Table 9"/>
          <p className="body-copy">AFI improves historical return and slightly lowers drawdown relative to the AGG mix. BIL and buffered MVC mixes have shallower drawdowns, however. This comparison uses ACWI, not the separate Equity Alpha strategy; it must not be interpreted as performance of the <Link href="/systems/balanced-6040/">Balanced Portfolio</Link>.</p>
        </section>
        <section id="limits" className="prose-section"><h2>Robustness and Limitations</h2>
          <EvidenceTable id="paper-costs" title="Transaction cost sensitivity · net CAGR (%)" headers={["Portfolio","10 bp","25 bp","50 bp"]} rows={afiPaper.costs} note="10 bp primary assumption; 25 bp adverse and 50 bp severe stress per dollar bought or sold." source="Table 10"/>
          <p className="body-copy">The return advantage over buffered MVC narrows to 0.15 percentage points at 25 bp and reverses at 50 bp. Annualized one-way turnover of 289.71% makes implementation costs material. Recency-weighted and rolling training variants did not deliver consistent improvements across the matched contrasts; equally weighted expanding estimation is retained.</p>
          <div className="metrics">{[["+0.585 pp","Annualized log-return gap"],["89.6%","Positive 36-month windows"],["−1.750 pp","Simultaneous lower bound"]].map(([v,l])=><div className="metric" key={l}><div className="value">{v}</div><div className="label">{l}</div></div>)}</div>
          <p className="body-copy">Across 112 complete months from August 2017 to November 2026, the paired circular-block bootstrap (12-month blocks, 3,000 resamples) gives a pointwise 95% interval of [−0.297, 1.426] percentage points for AFI versus buffered MVC. The interval includes zero; simultaneous lower bounds do not establish an advantage. The adjustment does not cover the full model-selection search.</p>
          <p className="body-copy">The ETF universe and model specifications were selected retrospectively. Adjusted prices and observation-dated yields do not establish historical release-vintage fidelity. The study does not establish independent out-of-sample alpha, nor a portfolio duration or drawdown cap.</p>
        </section>
        <section id="implementation" className="prose-section"><h2>Research and Implementation</h2><p className="body-copy">This page reports fixed research evidence from the December 2026 working paper. The system page and dashboard show the independently maintained model portfolio, with completed daily history and current valuation dates. Exact datasets and executable strategy code are not distributed with the paper.</p><div className="repro-links documentation-artifacts"><Link className="artifact" href="/systems/afi/"><span className="artifact-kicker">RELATED SYSTEM</span><strong>Adaptive Fixed Income (AFI)</strong><small>Investment architecture and current completed model performance.</small><span className="artifact-action">View System →</span></Link><a className="artifact artifact-primary" href="/systems/afi/dashboard/" target="_blank" rel="noopener noreferrer" data-sq-dashboard-app="true"><span className="artifact-kicker">PUBLIC DASHBOARD</span><strong>AFI Dashboard</strong><small>Current holdings, historical allocations, daily performance and risk.</small><span className="artifact-action">Open Dashboard ↗</span></a></div></section>
        <MethodsUsed researchSlug="afi"/><section id="citation" className="prose-section"><h2>Citation</h2><CitationBox item={item}/></section>
      </article>
    </div>
  </main>;
}
