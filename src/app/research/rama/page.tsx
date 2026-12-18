import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ResearchPaperHero } from "@/components/ResearchPaperHero";
import { CitationBox } from "@/components/CitationBox";
import { MethodsUsed } from "@/components/MethodsUsed";
import { StrategyDecisionDiagram, AllocationFrameworkContext } from "@/components/InvestmentDecisionDiagrams";
import { getResearch } from "@/data/research";

export const metadata: Metadata = {
  title: "Threefold Asset Allocation (TFAA)",
  description: "Historical evidence on canary momentum, momentum selection and constrained minimum-variance allocation.",
  alternates: { canonical: "/research/tfaa/" },
};

// Fixed 9 December 2026 working-paper evidence, not the evolving model dashboard.
// All numeric values below are transcribed from Tables 2–5 and 7.
const full = [
  ["TFAA", "10.59%", "10.27%", "−12.38%", "1.03", "0.86", "6.98", "0"],
  ["Matched equal weight", "10.55%", "11.18%", "−16.22%", "0.96", "0.65", "6.26", "0"],
  ["60/40", "9.01%", "11.15%", "−28.26%", "0.83", "0.32", "0.25", "0"],
];
const peers = [
  { name: "TFAA", cagr: 10.90, dd: 12.38, vol: 10.21, sharpe: 1.07, calmar: 0.88 },
  { name: "Matched equal weight", cagr: 10.77, dd: 16.22, vol: 11.11, sharpe: 0.98, calmar: 0.66 },
  { name: "HAA Balanced", cagr: 9.32, dd: 14.82, vol: 11.07, sharpe: 0.86, calmar: 0.63 },
  { name: "AAA (120/60)", cagr: 5.65, dd: 20.72, vol: 9.73, sharpe: 0.61, calmar: 0.27 },
  { name: "KDA (unlevered)", cagr: 6.46, dd: 21.19, vol: 9.07, sharpe: 0.74, calmar: 0.31 },
  { name: "60/40", cagr: 9.11, dd: 28.26, vol: 11.15, sharpe: 0.84, calmar: 0.32 },
];
const mature = [
  ["TFAA", "9.35%", "8.62%", "−12.38%", "1.08", "0.76", "7.23"],
  ["Matched equal weight", "9.58%", "9.83%", "−16.22%", "0.98", "0.59", "6.52"],
  ["Diagonal covariance", "9.52%", "8.96%", "−12.74%", "1.06", "0.75", "6.88"],
  ["Forecast-risk match", "8.51%", "8.80%", "−14.11%", "0.97", "0.60", "6.38"],
  ["Family-budget match", "8.92%", "9.04%", "−12.62%", "0.99", "0.71", "6.95"],
  ["60/40", "9.83%", "9.79%", "−21.20%", "1.01", "0.46", "0.22"],
];
const example = [["DBC",25],["SPY",25],["EFA",25],["EEM",13.80],["QQQ",9.46],["IWM",1.74]] as const;
function Table({ title, headers, rows, note, source }: { title: string; headers: string[]; rows: string[][]; note: string; source: string }) {
  return <div className="selected-table-block">
    <div className="selected-exhibits-head"><h3 className="section-title">{title}</h3><p>{note}</p></div>
    <div className="evidence-table-wrap" role="region" aria-label={title} tabIndex={0}><table className={`evidence-table${headers.length === 3 ? " rama-compact-table" : ""}`}>
      <thead><tr>{headers.map(h => <th scope="col" key={h}>{h}</th>)}</tr></thead>
      <tbody>{rows.map(row => <tr key={row[0]}>{row.map((v,i) => i === 0 ? <th scope="row" key={i}>{v}</th> : <td key={i}>{v}</td>)}</tr>)}</tbody>
    </table></div><div className="evidence-table-source">{source}</div>
  </div>;
}
function PeerRiskFigure() {
  const x = (v: number) => 68 + (v - 10) / 20 * 580;
  const y = (v: number) => 268 - (v - 3) / 9 * 222;
  const labels = [{dx:10,dy:-9},{dx:10,dy:17},{dx:10,dy:16},{dx:10,dy:15},{dx:10,dy:-10},{dx:-10,dy:-11}];
  return <figure className="live-performance-figure">
    <figcaption className="live-performance-head"><div><h3>Return and drawdown across allocation rules</h3><p>214 common holding periods, net of 10 bp per dollar bought or sold. Smaller maximum drawdowns appear farther to the left.</p></div></figcaption>
    <div className="live-performance-scroll" role="region" aria-label="Peer comparison scatter chart" tabIndex={0}>
      <svg className="live-performance-svg" viewBox="0 0 700 330" role="img" aria-label="Annualized return against absolute daily maximum drawdown for six strategies">
        {[4,6,8,10,12].map(v => <g key={v}><line className="live-chart-grid" x1={68} x2={648} y1={y(v)} y2={y(v)}/><text className="live-chart-axis" x={56} y={y(v)+4} textAnchor="end">{v}%</text></g>)}
        {[10,15,20,25,30].map(v => <g key={v}><line className="live-chart-grid" x1={x(v)} x2={x(v)} y1={46} y2={268}/><text className="live-chart-date" x={x(v)} y={287} textAnchor="middle">{v}%</text></g>)}
        <text className="live-chart-axis" x={68} y={23}>CAGR</text>
        <text className="live-chart-axis" x={358} y={314} textAnchor="middle">Absolute daily maximum drawdown</text>
        {peers.map((p,i) => <g key={p.name}><circle cx={x(p.dd)} cy={y(p.cagr)} r={i===0?6:4.5} fill={i===0?"#167c80":"#64748b"}><title>{`${p.name}: ${p.cagr.toFixed(2)}% CAGR; ${p.dd.toFixed(2)}% drawdown`}</title></circle><text className="live-chart-axis" x={x(p.dd)+labels[i].dx} y={y(p.cagr)+labels[i].dy} textAnchor={i===5?"end":"start"}>{p.name}</text></g>)}
      </svg>
    </div><div className="evidence-table-source">Source: TFAA working paper, Table 5.</div>
  </figure>;
}
export default function RamaResearchPage() {
  const item = getResearch("rama");
  if (!item) notFound();
  return (
    <main>
      <ResearchPaperHero item={item} />
      <div className="shell detail-layout rama-detail-layout">
        <aside className="toc"><strong>On this page</strong>
          <a href="#overview">Overview</a><a href="#question">Research Question</a><a href="#findings">Key Findings</a>
          <a href="#design">Research Design</a><a href="#evidence">Selected Evidence</a>
          <a href="#interpretation">Robustness &amp; Limitations</a><a href="#implementation">Research &amp; Implementation</a>
          <a href="#methods">Quantitative Methods</a><a href="#citation">Citation</a>
        </aside>
        <article>
          <section className="prose-section" id="overview"><h2>Overview</h2>
            <p className="lede">TFAA combines a canary-based market exposure decision with relative momentum selection and constrained minimum-variance portfolio construction. It asks whether risk-based sizing can reduce realized portfolio risk while preserving much of the return earned by momentum selection.</p>
            <p className="body-copy">The historical study compares TFAA with an otherwise identical equal-weight rule, other matched sizing controls and established tactical allocation strategies. The main question is whether smaller drawdowns justify the additional turnover and potential return shortfall.</p>
            <p className="body-copy">The evidence below describes a historical strategy study; standalone model performance and the strategy's role in ADAA are presented separately on the system page.</p>
            <div className="metrics">{[["215","Holding months"],["10.59%","Net CAGR"],["−12.38%","Daily maximum drawdown"],["0.86","Calmar ratio"]].map(([v,l]) => <div className="metric" key={l}><div className="value">{v}</div><div className="label">{l}</div></div>)}</div>
          </section>
          <section className="prose-section" id="question"><h2>Research Question</h2><div className="question">{item.researchQuestion}</div>
            <p className="body-copy">Momentum helps determine what to own, but not how much to own. TFAA draws on Adaptive Asset Allocation (AAA) for momentum selection and minimum-variance weighting, and Hybrid Asset Allocation (HAA) for the TIP canary. Kipnis Defensive Adaptive Asset Allocation (KDA) combines both ideas and is the closest precedent. TFAA differs in its single-canary decision, selection rule, covariance window, fixed shrinkage and position limits.</p>
          </section>
          <section className="prose-section" id="findings"><h2>Key Findings</h2><div className="finding-list">{item.findings.map(f => <div className="finding" key={f}><div>{f}</div></div>)}</div>
            <p className="body-copy">The return difference from equal weight is small in the full sample, while daily maximum drawdown is 3.84 percentage points smaller. After the initialization period, TFAA earns less than equal weighting, while a simpler rule that uses only individual asset variances achieves similar risk-adjusted results.</p>
          </section>
          <section className="prose-section" id="design"><h2>Research Design</h2>
            <StrategyDecisionDiagram kind="momentum" historical />
            <div className="f2r-process-grid">
              <div className="system-role-card"><div className="kicker">01 · Exposure</div><h3>Canary momentum</h3><p>Uses TIP momentum to determine market participation and select a defensive Treasury allocation when the signal weakens.</p></div>
              <div className="system-role-card"><div className="kicker">02 · Selection</div><h3>Rank Global10</h3><p>Selects relative leaders across the global ETF universe using the same momentum framework.</p></div>
              <div className="system-role-card"><div className="kicker">03 · Position sizing</div><h3>Constrained minimum variance</h3><p>Sizes selected assets using constrained minimum variance, accounting for estimated volatility and correlation.</p></div>
            </div>
            <p className="body-copy">The tested rule averages 1-, 3-, 6- and 12-month returns. Positive TIP momentum permits offensive investment; otherwise hold the stronger of IEF and BIL (ties go to BIL). Select the six highest of ten ETF ranks regardless of sign, breaking exact ties alphabetically. Covariance uses 36 monthly returns and 50% shrinkage toward the diagonal, with long-only weights summing to one and a 25% cap per offensive ETF. Signals use adjusted USD prices at completed common month-end closes and execute at the next common trading close. The primary comparator holds the signal, selected assets, execution and cost assumptions fixed, changing only position sizing. Before sufficient covariance history is available, offensive positions are equally weighted.</p>
            <Table title="Example of historical portfolio weights" headers={["ETF","TFAA weight","Matched equal weight"]} rows={example.map(([ticker,w]) => [ticker,w.toFixed(2)+"%","16.67%"])} note="Historical target weights based on the 29 May 2026 signal, effective at the 1 June 2026 close. Equal weights are rounded to two decimal places." source="Source: TFAA working paper, Table 2." />
          </section>
          <section className="prose-section" id="evidence"><h2>Selected Evidence</h2>
            <Table title="Matched historical comparison" headers={["Strategy","CAGR","Volatility","Daily MDD","Sharpe (0%)","Calmar","Ann. L1","36m losses"]} rows={full} note="215 holding intervals, 1 August 2008–1 July 2026; net 10 bp per purchase or sale. Volatility and zero-rate Sharpe use daily returns; MDD uses daily marks. Annual L1 turnover counts purchases and sales as a multiple of portfolio value. Losses count negative cumulative returns in 180 overlapping 36-month windows." source="Source: TFAA working paper, Table 3." />
            <p className="body-copy">The 60/40 reference holds SPY and IEF. None of the three portfolios recorded a negative three-year cumulative return in the overlapping windows. The rolling windows overlap, so these counts should not be interpreted as independent observations.</p>
            <Table title="Net returns by complete holding year (%)" headers={["Year","TFAA","Equal weight","HAA","AAA","KDA","60/40"]} rows={[["2009","22.72","22.72","13.59","1.35","17.24","13.00"],["2010","18.59","17.56","17.40","10.04","15.15","12.80"],["2011","11.92","6.73","−0.41","16.90","11.50","8.05"],["2012","12.13","14.07","12.38","−2.67","12.18","12.04"],["2013","6.53","5.61","7.24","9.82","9.41","13.56"],["2014","2.72","−0.48","−1.55","6.41","1.95","12.55"],["2015","−1.11","−3.09","−5.54","−7.42","−6.69","0.87"],["2016","11.08","11.90","10.36","1.04","−0.73","8.87"],["2017","12.07","13.15","14.59","15.66","12.25","13.57"],["2018","5.34","4.58","5.06","−4.32","3.57","−2.12"],["2019","12.74","12.16","6.07","11.26","1.51","22.54"],["2020","15.50","23.07","22.07","7.84","14.18","14.79"],["2021","17.24","18.92","22.23","17.79","1.37","15.99"],["2022","−2.16","−1.08","3.62","−15.32","−5.64","−16.55"],["2023","5.60","7.97","7.06","2.39","−4.51","16.13"],["2024","6.67","5.43","−0.35","17.19","7.48","14.58"],["2025","21.54","18.19","14.82","11.31","18.12","14.14"]]} note="USD, net 10 bp per traded dollar; first January trading close to first January trading close of the next year. Incomplete 2008 and 2026 excluded. Comparator definitions follow in the paper." source="Source: TFAA working paper, Table 4." />
            <PeerRiskFigure />
            <Table title="Common-period strategy comparison" headers={["Strategy","CAGR","Volatility","Daily MDD","Sharpe (0%)","Calmar"]} rows={peers.map(p => [p.name,p.cagr.toFixed(2)+"%",p.vol.toFixed(2)+"%","−"+p.dd.toFixed(2)+"%",p.sharpe.toFixed(2),p.calmar.toFixed(2)])} note="214 common holding periods, 1 August 2008–1 June 2026; net of 10 bp per dollar bought or sold. AAA uses 120-day momentum and 60-day covariance estimation; KDA is unlevered with zero-return cash." source="Source: TFAA working paper, Table 5." />
            <p className="body-copy">TFAA has the smallest daily maximum drawdown in this common-period comparison. Differences in universe, exposure rules and sizing all contribute to peer results; they do not isolate the incremental effect of covariance estimation.</p>
          </section>
          <section className="prose-section" id="interpretation"><h2>Robustness and Limitations</h2>
            <Table title="Mature-period matched sizing controls" headers={["Strategy","CAGR","Volatility","Daily MDD","Sharpe (0%)","Calmar","Ann. L1"]} rows={mature} note="178 holding intervals, September 2011–June 2026; net 10 bp, excluding initialization; risk statistics use daily returns or marks. Forecast-risk matching combines equal weighting with BIL to match TFAA’s estimated variance. Family-budget matching retains TFAA’s asset-group weights but equally weights the selected assets within each group." source="Source: TFAA working paper, Table 7." />
            <p className="body-copy">Diagonal covariance earns more with less turnover and nearly the same Sharpe and Calmar ratios. The incremental contribution of off-diagonal covariance is therefore modest in this sample.</p>
            <div className="system-role-grid rama-two-column">
              <div className="system-role-card"><div className="kicker">Trading costs</div><h3>Sensitivity to trading costs</h3><p>Full-sample CAGR is 10.59% at the 10 bp reference charge, 9.45% at the conservative 25 bp sensitivity and 7.55% under the deliberately severe 50 bp stress test per traded dollar. The 50 bp charge is not an estimate of normal ETF trading costs. Matched equal weight overtakes TFAA at about 15.3 bp in the full sample and earns more even before costs in the mature sample.</p></div>
              <div className="system-role-card"><div className="kicker">Universe</div><h3>Sensitivity to the asset universe</h3><p>Adding EWY raises historical CAGR to 11.66% but increases daily maximum drawdown to 14.63%. Removing QQQ and IWM reduces return. The 25% cap constrains each ETF, not the combined weight of an asset class.</p></div>
            </div>
            <div className="evidence-note"><strong>Limitations.</strong> The universe and parameters were developed using this historical sample; no independent out-of-sample test is reported. The simulation uses adjusted ETF prices and simplified transaction costs.</div>
          </section>
          <AllocationFrameworkContext kind="momentum" historical />
          <section className="prose-section" id="implementation"><h2>Research and Implementation</h2>
            <p className="body-copy">The working paper describes the strategy, historical tests and comparison portfolios. The accompanying system page explains how the strategy is operated, and the dashboard tracks the model portfolio. The revised paper and dashboard use a reference charge of 10 basis points per dollar bought or sold. The historical comparison and current model portfolio remain distinct in their evaluation samples and implementation conventions. Replication code and source price histories are not publicly distributed.</p>
            <div className="repro-links documentation-artifacts" aria-label="TFAA research and implementation resources">
              <Link className="artifact" href="/systems/tfaa/"><span className="artifact-kicker">RELATED SYSTEM</span><strong>Threefold Asset Allocation (TFAA)</strong><small>Investment rules, standalone model performance and the strategy's role in the ADAA framework.</small><span className="artifact-action">View System →</span></Link>
              {item.links.operationalDashboard ? <a href={item.links.operationalDashboard} className="artifact artifact-primary" target="_blank" rel="noopener noreferrer" data-sq-dashboard-app="true"><span className="artifact-kicker">PUBLIC DASHBOARD</span><strong>TFAA Public Dashboard</strong><small>Current and provisional allocations, portfolio history and performance.</small><span className="artifact-action">Open Dashboard ↗</span></a> : null}
            </div>
          </section>
          <MethodsUsed researchSlug={item.slug} />
          <section className="prose-section" id="citation"><h2>Citation</h2><CitationBox item={item} /></section>
        </article>
      </div>
    </main>
  );
}
