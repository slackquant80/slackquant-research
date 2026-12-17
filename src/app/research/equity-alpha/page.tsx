import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CitationBox } from "@/components/CitationBox";
import { MethodsUsed } from "@/components/MethodsUsed";
import { ResearchPaperHero } from "@/components/ResearchPaperHero";
import { getResearch } from "@/data/research";

const paperMetrics = [
  ["18.9%", "Global Equity Alpha CAGR"],
  ["13.8%", "ACWI CAGR"],
  ["0.819", "Information ratio vs. ACWI"],
  ["6.15%", "Tracking error vs. ACWI"],
  ["5.04%", "Annualized active return vs. ACWI"],
  ["−8.10%", "Maximum relative drawdown vs. ACWI"],
] as const;

export const metadata: Metadata = {
  title: "Global Equity Alpha: A Multi-Engine Approach to ETF Portfolio Construction",
  description:
    "Strategy research on Global Equity Alpha, multi-engine ETF portfolio construction, and ACWI-relative return and risk. SSRN 7622538.",
  alternates: { canonical: "/research/equity-alpha/" },
};

export default function EquityAlphaResearchPage() {
  const item = getResearch("equity-alpha");
  if (!item) notFound();

  return (
    <main>
      <ResearchPaperHero item={item} />

      <div className="shell detail-layout">
        <aside className="toc">
          <strong>On this page</strong>
          <a href="#overview">Strategy Overview</a>
          <a href="#question">Research Question</a>
          <a href="#findings">Key Findings</a>
          <a href="#architecture">Research Design</a>
          <a href="#evidence">Published Evidence</a>
          <a href="#limitations">Robustness &amp; Limitations</a>
          <a href="#connection">Research &amp; System</a>
          <a href="#methods">Quantitative Methods</a>
          <a href="#citation">Citation</a>
        </aside>

        <div>
          <section className="prose-section" id="overview">
            <h2>Strategy Overview</h2>
            <p className="lede">
              Global Equity Alpha is a systematic equity ETF strategy designed to seek
              long-term excess returns relative to ACWI. It combines machine learning-based primary ETF
              selection, benchmark-aware regional allocation and selective alpha
              opportunities in one portfolio. The study tests what each engine adds
              rather than assuming that more models necessarily improve results.
            </p>
            <p className="body-copy">
              The study examines one investable global equity ETF portfolio, not three
              separate model accounts. Overlapping ETF targets are consolidated before
              turnover, transaction costs, and benchmark-relative performance are
              measured. It tests the value of additional decision layers through their
              effect on the portfolio an investor would actually hold.
            </p>
          </section>

          <section className="prose-section" id="question">
            <h2>Research Question</h2>
            <div className="question">{item.researchQuestion}</div>
          </section>

          <section className="prose-section" id="findings">
            <h2>Key Findings</h2>
            <div className="finding-list">
              {item.findings.map((finding) => (
                <div className="finding" key={finding}>
                  <div>{finding}</div>
                </div>
              ))}
            </div>
          </section>

          <section className="prose-section" id="architecture">
            <h2>Research Design and Portfolio Architecture</h2>
            <div className="method-grid">
              <div className="method-card">
                <div className="num">01 · PRIMARY</div>
                <h3>Cross-Sectional Return-Rank Prediction</h3>
                <p>
                  The main return-seeking engine uses Ridge and Elastic Net to predict future return ranks within the eligible equity ETF universe. Chronos-2 forecasts holding-period returns, which are converted to ranks before combination. A complementary fixed-universe model combines regression and Chronos-2 ranks with conventional price signals. Forecast ranks guide ETF selection rather than directly determining position size.
                </p>
              </div>
              <div className="method-card">
                <div className="num">02 · REGIONAL</div>
                <h3>Regional Allocation</h3>
                <p>
                  Short- and medium-horizon trend ranks guide allocations among SPY, QQQ, VEA and EEM. The two allocations are combined at 35% and 65%; concentration controls moderate U.S. growth and international equity exposure.
                </p>
              </div>
              <div className="method-card">
                <div className="num">03 · SELECTIVE</div>
                <h3>Selective Alpha</h3>
                <p>
                  Longer-horizon momentum portfolios and a separately forecast-ranked portfolio explore theme, sector, style and factor ETFs. Their holdings are combined by ticker rather than their scores being pooled into a single rank.
                </p>
              </div>
            </div>
            <p className="body-copy">
              The historical specification tested in the paper assigns 75% to Primary selection,
              20% to Regional allocation, and 5% to Selective Alpha. These are
              capital allocations to the three components; their internal
              ranking and portfolio weights are different quantities. This is a tested specification, not a claim of optimal or permanent weights. ETF
              positions are merged by ticker before the final portfolio is
              traded and evaluated.
            </p>
            <p className="body-copy">
              Monthly signals use information available at the decision date and execute at the next trading-day close. The study charges 10 basis points per dollar bought or sold on the consolidated portfolio and measures performance daily. The current regression policy retains the full admissible expanding history and gives recent observations greater weight, with a 60-month half-life. Primary adopted it from the September 2026 signal and Selective Alpha from December 2026. Historical results use unweighted regression; Chronos-2 retains its 252-session context.
            </p>
          </section>

          <section className="prose-section" id="evidence">
            <h2>Published Evidence</h2>
            <p className="body-copy">
              The common daily reconstructed evaluation runs from
              31 January 2019 to 31 August 2026. It uses one ACWI benchmark
              and applies portfolio-level transaction costs after all three
              components&apos; ETF targets are combined.
            </p>
            <div className="metrics">
              {paperMetrics.map(([value, label]) => (
                <div className="metric" key={label}>
                  <div className="value">{value}</div>
                  <div className="label">{label}</div>
                </div>
              ))}
            </div>
            <div className="evidence-note">
              <strong>Research history versus current operation.</strong>{" "}
              Figures above describe the published study through August 2026.
              The separate operating dashboard shows subsequently completed periods,
              current MTD/YTD, Official holdings, and proposed Preview weights.
              Its operating clock is independent of this paper&apos;s historical sample.
            </div>
            <div className="selected-table-block">
              <div className="selected-exhibits-head">
                <div className="section-title">What Each Additional Layer Changes</div>
                <p>
                  Selected published, common-accounting comparisons. The full
                  window ends in August 2026; the later diagnostic covers
                  November 2024 through August 2026.
                </p>
              </div>
              <div
                className="evidence-table-wrap"
                role="region"
                aria-label="Published Equity Alpha component contribution comparison"
                tabIndex={0}
              >
                <table className="evidence-table">
                  <thead>
                    <tr>
                      <th>Configuration</th>
                      <th>Window</th>
                      <th>CAGR</th>
                      <th>TE</th>
                      <th>IR</th>
                      <th>Relative DD</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <th scope="row">Primary only</th>
                      <td>Full</td><td>19.6%</td><td>7.0%</td><td>0.816</td><td>−11.6%</td>
                    </tr>
                    <tr>
                      <th scope="row">+ Regional</th>
                      <td>Full</td><td>18.9%</td><td>6.1%</td><td>0.821</td><td>−9.9%</td>
                    </tr>
                    <tr>
                      <th scope="row">+ Selective</th>
                      <td>Full</td><td>18.9%</td><td>6.2%</td><td>0.819</td><td>−8.1%</td>
                    </tr>
                    <tr>
                      <th scope="row">Primary only</th>
                      <td>Later</td><td>26.3%</td><td>7.2%</td><td>0.690</td><td>−8.4%</td>
                    </tr>
                    <tr>
                      <th scope="row">+ Regional</th>
                      <td>Later</td><td>25.5%</td><td>6.2%</td><td>0.682</td><td>−7.2%</td>
                    </tr>
                    <tr>
                      <th scope="row">+ Selective</th>
                      <td>Later</td><td>24.7%</td><td>6.2%</td><td>0.582</td><td>−7.1%</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="evidence-table-source">
                Source: Published working paper, Section 6; fixed historical
                configurations and original reported rounding
              </div>
            </div>
            <p className="body-copy">
              Primary selection alone compounds faster, while Regional allocation
              reduces tracking error and relative drawdown at the cost of some
              active return. Adding Selective Alpha further improves full-period
              relative drawdown, but the later-period information ratio declines.
              The principal benefit of the combination is lower relative drawdown with little change in full-period IR. An ACWI core provides a further means of sizing active risk.
            </p>
          </section>

          <section className="prose-section" id="limitations">
            <h2>Robustness and Limitations</h2>
            <p className="body-copy">
              The integrated history contains a limited number of monthly decisions. The architecture and capital allocations were selected using the historical sample; the later-period and nearby-weight comparisons are sensitivity diagnostics, not independent out-of-sample confirmation. The current weighting policy likewise has no independently established out-of-sample advantage. A holdout chosen after strategy selection would not remove that selection bias.
            </p>
            <p className="body-copy">
              Longer histories of individual components do not extend the integrated backtest. Chronos-2 was unavailable during part of the reconstructed sample, and historical inference dates alone do not exclude overlap with its pretraining data. The reported history should not be interpreted as contemporaneous live investment performance.
            </p>
            <div className="evidence-note">
              <strong>Portfolio implications.</strong> Lower relative risk may partly reflect U.S. and Nasdaq-100 exposure rather than geographic alpha. The Selective sleeve&apos;s weaker later-period results warrant continued observation. Future decisions and net active performance, tracking error and relative drawdown should be assessed prospectively, without reoptimizing the same historical sample.
            </div>
          </section>

          <section className="prose-section" id="connection">
            <h2>Research and Operational System</h2>
            <p className="body-copy">
              This page describes the published research record. The Equity
              Alpha System page explains the operating portfolio architecture
              and presents current completed-history evidence. Its live
              dashboard separates effective holdings, open-month performance when available, and prospective portfolio decisions.
            </p>
            <div className="repro-links documentation-artifacts">
              <Link className="artifact artifact-primary" href="/systems/equity-alpha/">
                <span className="artifact-kicker">RELATED SYSTEM</span>
                <strong>Equity Alpha System</strong>
                <small>Portfolio structure, benchmark-relative risk, and live-system context.</small>
                <span className="artifact-action">View System →</span>
              </Link>
              {item.links.operationalDashboard ? (
                <a className="artifact" href={item.links.operationalDashboard} target="_blank" rel="noopener noreferrer" data-sq-dashboard-app="true">
                  <span className="artifact-kicker">PUBLIC DASHBOARD</span>
                  <strong>Global Equity Alpha Dashboard</strong>
                  <small>Completed performance, current month, Official portfolio, and Preview.</small>
                  <span className="artifact-action">Open Dashboard ↗</span>
                </a>
              ) : null}
            </div>
          </section>

          <MethodsUsed researchSlug={item.slug} />

          <section className="prose-section" id="citation">
            <h2>Citation</h2>
            <CitationBox item={item} />
          </section>
        </div>
      </div>
    </main>
  );
}
