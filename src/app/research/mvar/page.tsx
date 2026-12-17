import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ResearchPaperHero } from "@/components/ResearchPaperHero";
import { CitationBox } from "@/components/CitationBox";
import { MethodsUsed } from "@/components/MethodsUsed";
import { StrategyDecisionDiagram, AllocationFrameworkContext } from "@/components/InvestmentDecisionDiagrams";
import { getResearch } from "@/data/research";
import { mvarSystemDocumentation } from "@/data/systems";

export const metadata: Metadata = {
  title: "Multi-View Asset Rotation (MVAR)",
  description: "Historical evidence on forecast-ranked cross-asset allocation and matched momentum alternatives.",
  alternates: { canonical: "/research/mvar/" },
};

// Fixed strategy working-paper evidence, unchanged in the 15 December 2026 revision; not a refreshed operating record.
// Tables 2 and 4 use daily risk statistics.
const model = [
  ["MVAR", "16.85", "17.70", "−21.97", "0.970", "0.767"],
  ["Equal weight (11 ETFs)", "9.78", "13.03", "−24.12", "0.782", "0.405"],
  ["SPY/AGG 60/40", "9.53", "11.39", "−21.46", "0.857", "0.444"],
];
const matched = [
  ["MVAR", "17.79", "17.51", "−21.98", "1.025", "0.809", "223.5"],
  ["12-month momentum", "13.13", "15.30", "−23.05", "0.885", "0.570", "207.7"],
  ["Multiple-horizon momentum", "14.30", "15.37", "−18.40", "0.949", "0.777", "260.5"],
  ["Equal weight (11 ETFs)", "10.36", "13.07", "−24.12", "0.822", "0.430", "17.1"],
];
const costs = [
  ["MVAR", "17.79", "17.01", "15.73"],
  ["12-month momentum", "13.13", "12.43", "11.28"],
  ["Multiple-horizon momentum", "14.30", "13.42", "11.96"],
  ["Equal weight (11 ETFs)", "10.36", "10.31", "10.21"],
];
function EvidenceTable({ title, headers, rows, note, source }: { title: string; headers: string[]; rows: string[][]; note: string; source: string }) {
  return <div className="selected-table-block">
    <div className="selected-exhibits-head"><h3 className="section-title">{title}</h3><p>{note}</p></div>
    <div className="evidence-table-wrap" role="region" aria-label={title} tabIndex={0}><table className="evidence-table">
      <thead><tr>{headers.map(h => <th scope="col" key={h}>{h}</th>)}</tr></thead>
      <tbody>{rows.map(row => <tr key={row[0]}>{row.map((v,i) => i===0 ? <th scope="row" key={i}>{v}</th> : <td key={i}>{v}</td>)}</tr>)}</tbody>
    </table></div><div className="evidence-table-source">Source: {source}</div>
  </div>;
}
export default function MvarResearchPage() {
  const item = getResearch("mvar");
  if (!item) notFound();
  return <main>
    <ResearchPaperHero item={item} />
    <div className="shell detail-layout">
      <aside className="toc"><strong>On this page</strong>
        <a href="#overview">Overview</a><a href="#question">Research Question</a><a href="#findings">Key Findings</a><a href="#design">Research Design</a>
        <a href="#evidence">Selected Evidence</a><a href="#limitations">Robustness &amp; Limitations</a>
        <a href="#implementation">Research &amp; Implementation</a><a href="#methods">Quantitative Methods</a><a href="#citation">Citation</a>
      </aside>
      <article>
        <section className="prose-section" id="overview"><h2>Overview</h2>
          <p className="lede">MVAR combines return forecasts from supervised machine learning models and the Chronos-2 time-series foundation model. Each model's forecasts are converted to cross-asset ranks, which are aggregated rather than averaging predicted return magnitudes.</p>
          <p className="body-copy">The study evaluates standalone investment performance and compares MVAR with matched momentum rules. The historical model reconstruction is not a record of decisions issued at the time.</p>
          <div className="metrics">{[["114","Holding months"],["16.85%","Net CAGR"],["−21.97%","Daily maximum drawdown"],["0.767","Calmar ratio"]].map(([v,l]) => <div className="metric" key={l}><div className="value">{v}</div><div className="label">{l}</div></div>)}</div>
        </section>
        <section className="prose-section" id="question"><h2>Research Question</h2><div className="question">{item.researchQuestion}</div></section>
        <section className="prose-section" id="findings"><h2>Key Findings</h2>
          <div className="finding-list">{item.findings.map(f => <div className="finding" key={f}><div>{f}</div></div>)}</div>
        </section>
        <section className="prose-section" id="design"><h2>Research Design</h2>
          <StrategyDecisionDiagram kind="forecast" historical />
          <p className="body-copy">The investment universe comprises SPY, QQQ, IWM, EFA, EEM, VNQ, DBC, IEF, TLT, EWY and GLD. Each asset's price history supplies the information for four return forecasts aligned to the monthly holding period.</p>
          <div className="finding-list">
            <div className="finding"><div><strong>Regularized linear models — Ridge and Elastic Net.</strong> Coefficient penalties constrain noisy estimates and address correlated price-derived features. Elastic Net also permits sparse coefficients.</div></div>
            <div className="finding"><div><strong>Nonlinear supervised learning — XGBoost.</strong> Sequential regression trees can capture thresholds and interactions that linear models cannot express, with a corresponding risk of fitting noise.</div></div>
            <div className="finding"><div><strong>Pretrained time-series forecasting — Chronos-2.</strong> Zero-shot inference uses observed daily log-return sequences and converts the median forecast path into a holding-period point signal. The pretrained model is not fitted anew on the investment sample.</div></div>
          </div>
          <p className="body-copy">Supervised training uses realized outcomes available at each signal date and chronological validation. The models share price information, so their errors need not be independent. Relative ranks are combined before the four highest-ranked ETFs receive equal 25% target weights. Exact feature definitions, model settings and combination weights remain undisclosed.</p>
          <p className="body-copy">Signals use completed month-end data and execute at the next trading-day close. The previous holdings remain effective through execution; weights drift until the next rebalance. The matched momentum comparisons change the ranking rule, not the universe, selection count, execution clock or cost convention. The equal-weight reference instead holds all eleven ETFs.</p>
        </section>
        <section className="prose-section" id="evidence"><h2>Selected Evidence</h2>
          <EvidenceTable title="Historical model portfolio and references" headers={["Portfolio","CAGR (%)","Vol. (%)","Daily MDD (%)","Sharpe","Calmar"]} rows={model} note="May 2017–October 2026; 114 holding months. MVAR: 10 bp per traded dollar; reference cost conventions not established. Daily volatility and Sharpe (zero risk-free rate)." source="MVAR working paper, Table 2." />
          <EvidenceTable title="Matched standalone portfolio comparison" headers={["Portfolio","CAGR (%)","Vol. (%)","Daily MDD (%)","Sharpe","Calmar","Ann. one-way turnover (%)"]} rows={matched} note="110 holding months, May 2017–June 2026; additive 10 bp per traded dollar. Daily volatility and zero-rate Sharpe (252 sessions per year); daily maximum drawdown." source="MVAR working paper, Table 4." />
          <p className="body-copy">MVAR had higher historical return and Sharpe than either momentum alternative, but multiple-horizon momentum had the shallower maximum drawdown. Average equity and listed real estate target exposure was 85.00% for MVAR versus 70.45% and 71.36% for the two momentum alternatives. Differences in market exposure may explain part of the return advantage.</p>
          <p className="body-copy">Average target-weight distance from the twelve-month and multiple-horizon momentum rules was 41.14% and 41.36%, equivalent to about 1.65 different positions among four. This measures disagreement at a common decision date, not turnover through time.</p>
          <EvidenceTable title="Matched portfolio returns by calendar year (%)" headers={["Year","MVAR","12-month momentum","Multiple-horizon momentum","Equal weight"]} rows={[["2018","−9.89","−11.68","−5.39","−7.40"],["2019","27.68","14.74","9.54","20.79"],["2020","43.85","29.63","35.15","18.55"],["2021","20.93","12.55","21.96","12.13"],["2022","−14.40","−14.40","−12.40","−17.20"],["2023","27.57","12.32","10.78","15.13"],["2024","18.22","11.94","11.83","6.60"],["2025","29.37","30.54","29.00","25.61"]]} note="Complete calendar years, final trading close to final trading close; USD, additive 10 bp per traded dollar. Distinct from the full model-portfolio history." source="MVAR working paper, Table 5." />
        </section>
        <section className="prose-section" id="limitations"><h2>Robustness and Limitations</h2>
          <EvidenceTable title="Cost sensitivity: net CAGR (%)" headers={["Portfolio","10 bp","25 bp","50 bp"]} rows={costs} note="Same 110 holding months and additive cost convention; no re-estimation or reselection. The 25 bp charge is a conservative sensitivity; 50 bp is a deliberately severe stress test, not a normal ETF cost estimate." source="MVAR working paper, Table 6." />
          <p className="body-copy">MVAR retained the highest CAGR at the three charges but lagged both momentum rules from January 2025 through June 2026. The historical reconstruction uses present-day forecasting technology; pretraining coverage is not audited and development samples overlap. It does not establish an independent out-of-sample advantage.</p>
          <p className="body-copy">The strategy has no separate defensive market-timing rule. Its return-seeking contribution must be evaluated at the combined portfolio level, rather than interpreted as a downside hedge.</p>
          <AllocationFrameworkContext kind="forecast" historical />
        </section>
        <section className="prose-section" id="implementation"><h2>Research and Implementation</h2>
          <p className="body-copy">The fixed historical evidence above is distinct from the current model portfolio, target decisions and performance reported on the system dashboard. The separate model-adoption study evaluates forecasting technology rather than standalone strategy selection. Exact forecasting settings and proprietary implementation are not publicly distributed.</p>
          <div className="repro-links documentation-artifacts">
            <Link className="artifact" href="/systems/mvar/"><span className="artifact-kicker">RELATED SYSTEM</span><strong>Multi-View Asset Rotation (MVAR)</strong><small>Investment rules, standalone model performance and the strategy’s role in ADAA.</small><span className="artifact-action">View System →</span></Link>
            <a className="artifact artifact-primary" href="/systems/mvar/dashboard/" target="_blank" rel="noopener noreferrer" data-sq-dashboard-app="true"><span className="artifact-kicker">PUBLIC DASHBOARD</span><strong>MVAR Public Dashboard</strong><small>Target weights, preview and current-model performance.</small><span className="artifact-action">Open Dashboard ↗</span></a>
            <a className="artifact" href={mvarSystemDocumentation.href} target="_blank" rel="noopener noreferrer"><span className="artifact-kicker">SYSTEM DOCUMENTATION</span><strong>MVAR {mvarSystemDocumentation.title}</strong><small>Operating conventions, portfolio states and model qualification.</small><span className="artifact-action">Open Documentation ↗</span></a>
            <Link className="artifact" href="/research/second-opinion-portfolio/"><span className="artifact-kicker">RELATED RESEARCH</span><strong>A Second Opinion for the Portfolio</strong><small>Separate historical model-adoption study.</small><span className="artifact-action">View Research →</span></Link>
          </div>
        </section>
        <MethodsUsed researchSlug={item.slug} />
        <section className="prose-section" id="citation"><h2>Citation</h2><CitationBox item={item} /></section>
      </article>
    </div>
  </main>;
}
