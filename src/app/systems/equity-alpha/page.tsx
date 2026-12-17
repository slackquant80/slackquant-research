import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MethodsUsed } from "@/components/MethodsUsed";
import { LivePerformanceChart } from "@/components/LivePerformanceChart";
import { LiveMonthlyReturnsChart } from "@/components/LiveMonthlyReturnsChart";
import { getSystem } from "@/data/systems";
import { getEquityAlphaEvidence } from "@/lib/equityAlphaEvidence";

const item = getSystem("equity-alpha");

function pct(value: number, digits = 2) {
  return `${(value * 100).toFixed(digits)}%`;
}

function num(value: number, digits = 2) {
  return value.toFixed(digits);
}

export const metadata: Metadata = {
  title: "Equity Alpha — Benchmark-Aware Global Equity ETF Portfolio",
  description:
    "SlackQuant Equity Alpha combines ML-based ETF selection, regional momentum allocation, and a selective Theme / Sector / Style layer in one ACWI-benchmarked global equity portfolio.",
  alternates: { canonical: "/systems/equity-alpha/" },
};

export default function EquityAlphaSystemPage() {
  if (!item) notFound();
  const evidence = getEquityAlphaEvidence();

  return (
    <main>
      <section className="paper-hero system-hero">
        <div className="shell">
          <div className="paper-track-row">
            <div className="eyebrow">SlackQuant Systems</div>
            <span className="track-chip">{item.category}</span>
          </div>
          <h1 className="paper-title">Equity Alpha</h1>
          <div className="paper-subtitle">Benchmark-Aware Global Equity ETF Portfolio</div>
          <div className="paper-meta">
            <span>{item.status}</span>
            <span>ACWI benchmark</span>
            <span>Daily valuation</span>
            <span>Official + Preview</span>
          </div>
          <div className="actions">
            {item.links.publicDashboard ? (
              <a
                className="btn primary"
                href={item.links.publicDashboard}
                target="_blank"
                rel="noopener noreferrer"
                data-sq-dashboard-app="true"
              >
                Open Dashboard ↗
              </a>
            ) : null}
            {item.links.relatedResearch ? (
              <Link className="btn soft" href={item.links.relatedResearch}>
                View Research
              </Link>
            ) : null}
            {item.links.ssrn ? <a className="btn soft" href={item.links.ssrn} target="_blank" rel="noopener noreferrer">Working Paper (SSRN) ↗</a> : null}
          </div>
        </div>
      </section>

      <div className="shell detail-layout system-detail-layout">
        <aside className="toc">
          <strong>On this page</strong>
          <a href="#overview">System Role</a>
          <a href="#architecture">Portfolio Architecture</a>
          <a href="#clocks">Operating Clocks</a>
          <a href="#risk">Benchmark & Risk</a>
          <a href="#empirical-evidence">Empirical Evidence</a>
          <a href="#public">Dashboard</a>
          <a href="#paper">Published Research</a>
          <a href="#methods">Quantitative Methods</a>
        </aside>

        <article>
          <section className="prose-section" id="overview">
            <div className="kicker">Global equity alpha</div>
            <h2>Three distinct decision layers, one unified portfolio</h2>
            <p className="lede">
              Equity Alpha is a benchmark-aware global equity ETF strategy built from three decision layers: machine learning (ML) ETF selection, regional momentum allocation and Selective Alpha. Their ETF-level targets are merged into one final portfolio before turnover, transaction costs, and performance are calculated.
            </p>
            <p className="body-copy">
              The iShares MSCI ACWI ETF (ACWI) is the primary benchmark. The dashboard presents absolute and benchmark-relative performance, current holdings and proposed portfolio changes together.
            </p>
            <div className="metrics system-metrics">
              <div className="metric"><div className="value">ACWI</div><div className="label">Primary benchmark</div></div>
              <div className="metric"><div className="value">3</div><div className="label">Decision layers</div></div>
              <div className="metric"><div className="value">ETF-level</div><div className="label">Unified portfolio</div></div>
              <div className="metric"><div className="value">Daily</div><div className="label">Performance accounting</div></div>
            </div>
          </section>

          <section className="prose-section" id="architecture">
            <div className="kicker">Portfolio architecture</div>
            <h2>ETF selection and portfolio construction</h2>
            <div className="f2r-process-grid equity-decision-flow">
              <div className="system-role-card">
                <div className="kicker">01 · ML ETF Selection</div>
                <h3>Cross-Sectional Return-Rank Prediction</h3>
                <p>Ridge and Elastic Net predict future cross-sectional return ranks, while Chronos-2 forecasts returns. Their forecast-derived ranks are combined before ETF selection. A separate fixed-universe portfolio also uses conventional price signals. Entry and retention rules translate the rankings into holdings. Current regression refits use expanding histories with a 60-month exponential half-life; this policy applies prospectively, not to the historical study.</p>
              </div>
              <div className="system-role-card">
                <div className="kicker">02 · Regional Momentum Allocation</div>
                <h3>Regional allocation</h3>
                <p>Short- and medium-horizon momentum allocate among SPY, QQQ, VEA and EEM. The two trend-based allocations are combined at 35% and 65%. Concentration controls moderate regional and U.S. growth exposure.</p>
              </div>
              <div className="system-role-card">
                <div className="kicker">03 · Selective Alpha</div>
                <h3>Theme, sector and style</h3>
                <p>A smaller sleeve combines portfolios selected by longer-horizon momentum and forecast rankings across themes, sectors, styles and factors. Its regression refits use the same recency policy from the December 2026 signal.</p>
              </div>
              <div className="system-role-card equity-decision-output">
                <div className="kicker">04 · Unified Final Portfolio</div>
                <h3>One ETF, one final target weight</h3>
                <p>Overlapping ETF selections are consolidated into final weights. Turnover, transaction costs and performance are calculated on the combined portfolio.</p>
              </div>
            </div>
          </section>

          <section className="prose-section" id="clocks">
            <div className="kicker">Operating clocks</div>
            <h2>Portfolio decisions and valuation dates</h2>
            <p className="body-copy">
              Monthly targets are formed at month-end and implemented in the model at the next trading-day close, with 10 basis points charged per dollar bought or sold on the consolidated portfolio. Completed history is distinct from open-month performance. A new target is not an executed holding before its execution close; current MTD is reported only when the relevant valuation is available.
            </p>
            <div className="equity-alpha-clock-grid">
              <div><span>Completed performance</span><strong>Closed daily history</strong><small>Completed model returns used for performance statistics.</small></div>
              <div><span>Official portfolio</span><strong>Current holding month</strong><small>Signal and holding month are shown explicitly.</small></div>
              <div><span>Current MTD / YTD</span><strong>Latest available closes</strong><small>Returns use the latest available market closes. MTD starts at the preceding calendar month-end close; YTD starts at the preceding year-end close. Unavailable valuations are not zero returns.</small></div>
              <div><span>Preview</span><strong>Not executed</strong><small>Proposed next-period targets, separate from executed holdings.</small></div>
            </div>
          </section>

          <section className="prose-section" id="risk">
            <div className="kicker">Benchmark & risk</div>
            <h2>ACWI anchors the active-risk view</h2>
            <p className="body-copy">
              The strategy is evaluated against ACWI using active return, tracking error, information ratio, relative wealth, and relative drawdown alongside absolute return and drawdown. The dashboard can also combine Global Alpha with an ACWI core. The allocation adjusts portfolio weights and benchmark-relative risk while preserving the underlying strategy selections.
            </p>
          </section>

          <section className="prose-section" id="empirical-evidence">
            <div className="kicker">Live operational evidence</div>
            <h2>Live Completed Performance</h2>
            <p className="body-copy">
              Completed daily performance of the 100% Global Equity Alpha portfolio against {evidence.benchmarkLabel}, excluding current MTD.
            </p>

            <LivePerformanceChart
              points={evidence.cumulativePath}
              frequency="daily"
              primaryLabel="Global Equity Alpha"
              benchmarkLabel={evidence.benchmarkLabel}
              subtitle={`${evidence.supportStart} → ${evidence.supportEnd} · daily net wealth · completed history only`}
            />

            <LiveMonthlyReturnsChart
              rows={evidence.recentMonthly}
              primaryLabel="Global Equity Alpha"
              benchmarkLabel={evidence.benchmarkLabel}
              title="Recent Completed Monthly Returns"
              subtitle={`Latest 12 completed months · ${evidence.recentMonthly[0]?.month ?? "N/A"} → ${evidence.recentMonthly[evidence.recentMonthly.length - 1]?.month ?? "N/A"} · current MTD excluded`}
            />

            <div className="metrics system-metrics">
              <div className="metric"><div className="value">{pct(evidence.activeReturn)}</div><div className="label">Annualized active return vs. ACWI</div></div>
              <div className="metric"><div className="value">{pct(evidence.trackingError)}</div><div className="label">Tracking error vs. ACWI</div></div>
              <div className="metric"><div className="value">{num(evidence.informationRatio)}</div><div className="label">Information ratio vs. ACWI</div></div>
              <div className="metric"><div className="value">{pct(evidence.relativeDrawdown)}</div><div className="label">Relative drawdown</div></div>
            </div>

            <div className="selected-table-block">
              <div className="selected-exhibits-head">
                <div className="section-title">Completed-history risk / return</div>
                <p>{evidence.supportStart} → {evidence.supportEnd} · {evidence.observations.toLocaleString("en-US")} completed daily returns · daily-first accounting</p>
              </div>

              <div className="evidence-table-wrap" role="region" aria-label="Global Equity Alpha completed daily evidence" tabIndex={0}>
                <table className="evidence-table">
                  <thead>
                    <tr>
                      <th>Series</th>
                      <th>Cumulative</th>
                      <th>CAGR</th>
                      <th>Vol</th>
                      <th>Sharpe</th>
                      <th>MDD</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <th scope="row">Global Equity Alpha</th>
                      <td>{pct(evidence.portfolio.cumulative)}</td>
                      <td>{pct(evidence.portfolio.cagr)}</td>
                      <td>{pct(evidence.portfolio.vol)}</td>
                      <td>{num(evidence.portfolio.sharpe)}</td>
                      <td>{pct(evidence.portfolio.mdd)}</td>
                    </tr>
                    <tr>
                      <th scope="row">{evidence.benchmarkLabel} benchmark</th>
                      <td>{pct(evidence.benchmark.cumulative)}</td>
                      <td>{pct(evidence.benchmark.cagr)}</td>
                      <td>{pct(evidence.benchmark.vol)}</td>
                      <td>{num(evidence.benchmark.sharpe)}</td>
                      <td>{pct(evidence.benchmark.mdd)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="evidence-table-source">Public dashboard authority · {evidence.sourceVersion}</div>
            </div>

            <div className="evidence-note">
              <b>Performance boundary:</b> Completed production-model history only. Current MTD and Preview are excluded. Investor-level ACWI Core / Global Alpha mixing changes the investor portfolio, not the underlying model selections.
            </div>

            {item.links.publicDashboard ? (
              <div className="actions">
                <a
                  className="btn primary"
                  href={item.links.publicDashboard}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-sq-dashboard-app="true"
                >
                  Open Dashboard ↗
                </a>
              </div>
            ) : null}
          </section>

          <section className="prose-section" id="public">
            <div className="kicker">Dashboard</div>
            <h2>Portfolio dashboard and historical data</h2>
            <p className="body-copy">
              The live dashboard shows Official and Preview portfolios, ETF target weights, investment-exposure groupings, current MTD/YTD, completed daily performance, ACWI-relative risk, portfolio history, and ML-layer diagnostics. A full-history workbook provides the completed daily and monthly record together with the unified target-weight history.
            </p>

          </section>

          <section className="prose-section" id="paper">
            <div className="kicker">Investment Research Series</div>
            <h2>Published Research and Model Evidence</h2>
            <p className="body-copy">
              The working paper, <em>Global Equity Alpha: A Multi-Engine Approach to ETF
              Portfolio Construction</em>, evaluates Primary selection, Regional allocation,
              and Selective Alpha together under common ACWI-relative accounting.
              The paper revised on 15 December 2026 reports a reconstructed research window ending 31 August 2026. Combining the engines reduced maximum relative drawdown from 11.6% for Primary alone to 8.1%, with little change in full-period information ratio. Its historical regression fits are unweighted; the operating results and portfolio states above follow a separately refreshed model history.
            </p>
            <div className="repro-links documentation-artifacts">
              <Link className="artifact artifact-primary" href="/research/equity-alpha/">
                <span className="artifact-kicker">PUBLISHED WORKING PAPER</span>
                <strong>Global Equity Alpha</strong>
                <small>Research design, historical evidence, limitations and citation.</small>
                <span className="artifact-action">View Research →</span>
              </Link>
              {item.links.ssrn ? (
                <a className="artifact" href={item.links.ssrn} target="_blank" rel="noopener noreferrer">
                  <span className="artifact-kicker">SSRN 7622538</span>
                  <strong>Working Paper (SSRN)</strong>
                  <small>Revised 15 December 2026 · 12 pages.</small>
                  <span className="artifact-action">Open SSRN ↗</span>
                </a>
              ) : null}
            </div>
          </section>

          <MethodsUsed researchSlug={item.methodsKey ?? item.slug} context="system" />


        </article>
      </div>
    </main>
  );
}
