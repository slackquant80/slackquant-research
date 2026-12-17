import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MethodsUsed } from "@/components/MethodsUsed";
import { StrategyDecisionDiagram, AllocationFrameworkContext } from "@/components/InvestmentDecisionDiagrams";
import { LivePerformanceChart } from "@/components/LivePerformanceChart";
import { getMvarDailyChartPath } from "@/lib/completedDailyEvidence";
import { LiveMonthlyReturnsChart } from "@/components/LiveMonthlyReturnsChart";
import { getLiveSystemEvidence, getPublishedCoreVersion } from "@/lib/liveSystemEvidence";
import { getSystem, mvarSystemDocumentation } from "@/data/systems";
import { f2rPublishedEvidence } from "@/data/systemEvidence";

const item = getSystem("f2r");

export const metadata: Metadata = {
  title: "Multi-View Asset Rotation (MVAR) — Portfolio Strategy System",
  description:
    "Multi-View Asset Rotation (MVAR), a live cross-asset strategy combining conventional supervised machine learning with Chronos-2 before converting forecasts into ranked portfolio decisions.",
  alternates: { canonical: "/systems/mvar/" },
};

function pct(value: number, digits = 2) { return `${(value * 100).toFixed(digits)}%`; }
function num(value: number, digits = 2) { return value.toFixed(digits); }

export default function F2rSystemPage() {
  if (!item) notFound();
  const liveEvidence = getLiveSystemEvidence("f2r");
  const dailyPath = getMvarDailyChartPath(liveEvidence);
  const integrated = getPublishedCoreVersion().integrated;
  const dashboardHref = item.links.publicDashboard ?? item.links.liveDashboard;
  const dashboardIsFirstPartyApp = Boolean(item.links.publicDashboard);

  return (
    <main>
      <section className="paper-hero system-hero f2r-system-hero">
        <div className="shell">
          <div className="paper-track-row">
            <div className="eyebrow">SlackQuant Systems</div>
            <span className="track-chip">{item.category}</span>
          </div>
          <h1 className="paper-title">{item.title}</h1>
          <div className="paper-subtitle">{item.subtitle}</div>
          <div className="paper-meta">
            <span>{item.status}</span>
            <span>Monthly decision cycle</span>
            <span>Completed through {liveEvidence.completedThrough}</span>
            <span>Conventional ML + Chronos-2 · rank-based portfolio formation</span>
          </div>
          <div className="actions">
            {dashboardHref ? (
              <a className="btn primary" href={dashboardHref} target="_blank" rel="noopener noreferrer" data-sq-dashboard-app={dashboardIsFirstPartyApp ? "true" : undefined}>
                Open Dashboard ↗
              </a>
            ) : null}
            {item.links.relatedResearch ? (
              <Link className="btn soft" href={item.links.relatedResearch}>View Research</Link>
            ) : null}
            {item.links.ssrn ? <a className="btn soft" href={item.links.ssrn} target="_blank" rel="noopener noreferrer">Working Paper (SSRN) ↗</a> : null}
            <a
              className="btn soft"
              href={mvarSystemDocumentation.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              {mvarSystemDocumentation.title} ↗
            </a>
          </div>
        </div>
      </section>

      <div className="shell detail-layout system-detail-layout">
        <aside className="toc">
          <strong>On this page</strong>
          <a href="#overview">System Role</a>
          <a href="#process">Forecast-to-Rank Process</a>
          <a href="#empirical-evidence">Empirical Evidence</a>
          <a href="#live">Live Operation</a>
          <a href="#evidence">Research Context</a>
          <a href="#methods">Quantitative Methods</a>
        </aside>

        <article>
          <section className="prose-section" id="overview">
            <div className="kicker">System role</div>
            <h2>Forecast first, rank second, allocate last</h2>
            <p className="lede">
              MVAR is a systematic multi-asset strategy that seeks additional return through machine learning-based forecasting and rank-based ETF selection.
              Conventional supervised models and Chronos-2 produce distinct forecasts, which are brought into a common
              cross-sectional ranking process before the portfolio is formed.
            </p>
            <div className="metrics system-metrics">
              <div className="metric"><div className="value">Heterogeneous</div><div className="label">Forecast architecture</div></div>
              <div className="metric"><div className="value">Chronos-2</div><div className="label">Pretrained time-series model</div></div>
              <div className="metric"><div className="value">Rank</div><div className="label">Portfolio translation</div></div>
              <div className="metric"><div className="value">Monthly</div><div className="label">Decision cycle</div></div>
            </div>
            <div className="system-operating-list f2r-pds-relationship">
              <div><strong>Relationship to ADAA and PDS.</strong>{integrated ? <span> Within <Link href="/systems/adaa/">ADAA</Link>, MVAR complements momentum-based selection in pursuit of additional return; it is not a separate downside hedge. Its role is judged by the combined portfolio's return and risk, not just its standalone performance. <Link href="/systems/pds/">PDS</Link> manages portfolio-level risk and currency exposure.</span> : <span> MVAR is an independent investment strategy included in the current Core of <Link href="/systems/pds/">PDS</Link>. PDS manages the combined portfolio without changing MVAR's investment rules.</span>}</div>
            </div>
          </section>

          <section className="prose-section" id="process">
            <div className="kicker">Strategy architecture</div>
            <h2>Rank-Based Forecast Combination</h2>
            <p className="body-copy">The investable universe comprises eleven ETFs: SPY, QQQ, IWM, EFA, EEM, VNQ, DBC, IEF, TLT, EWY and GLD.</p>
            <StrategyDecisionDiagram kind="forecast" />
            <div className="f2r-process-grid">
              <div className="system-role-card">
                <div className="kicker">01 · Forecast</div>
                <h3>Combine distinct forecasting views</h3>
                <p>Ridge, Elastic Net and XGBoost learn from price-derived features; the Chronos-2 time-series foundation model uses pretrained forecasting. Their forecasts enter the same cross-asset ranking process.</p>
              </div>
              <div className="system-role-card">
                <div className="kicker">02 · Rank</div>
                <h3>Weighted rank aggregation</h3>
                <p>Rank each model’s predicted returns across the eligible ETFs, then combine the ranks using prescribed weights. This makes the views comparable without averaging predicted return magnitudes.</p>
              </div>
              <div className="system-role-card">
                <div className="kicker">03 · Allocate</div>
                <h3>Translate ranks into the portfolio target</h3>
                <p>The four highest-ranked ETFs receive equal 25% target weights. Signals use completed month-end data, with the new target effective at the next trading-day close and 10 basis points charged per dollar bought or sold.</p>
              </div>
            </div>
            <p className="body-copy">Rank combination emphasizes relative opportunities rather than the size of a predicted return. The trade-off is that information about forecast magnitudes is discarded. Distinct model architectures may yield complementary rankings, but their shared price inputs can also lead to correlated errors.</p>
            <div className="evidence-note">
              <strong>Public disclosure names the forecasting technologies and the decision architecture.</strong> Exact feature horizons,
              the exact estimation settings and forecast-combination weights are not disclosed.
            </div>
          </section>

          <section className="prose-section" id="empirical-evidence">
            <div className="kicker">Live operational evidence</div>
            <h2>Live Completed Performance</h2>
            <p className="body-copy">
              Updated with each MVAR release. The chart and statistics show completed performance for the current MVAR model. Current MTD and Preview are kept separate and are excluded until the holding month is complete.
            </p>
            <LivePerformanceChart
              points={dailyPath}
              frequency="daily"
              primaryLabel={liveEvidence.primaryLabel.replace(/\bF2R\b/g, "MVAR")}
              subtitle={`${liveEvidence.supportStart} → ${liveEvidence.supportEnd} · daily net wealth · completed through ${liveEvidence.completedThrough} · current MTD excluded`}
            />
            <LiveMonthlyReturnsChart
              rows={liveEvidence.recentMonthly}
              primaryLabel={liveEvidence.primaryLabel.replace(/\bF2R\b/g, "MVAR")}
              title="Recent Completed Monthly Returns"
              subtitle={`Recent 12 completed months · ${liveEvidence.recentMonthly[0]?.month} → ${liveEvidence.recentMonthly[liveEvidence.recentMonthly.length - 1]?.month} · current MTD and Preview excluded`}
            />
            <div className="metrics system-metrics">
              <div className="metric"><div className="value">{pct(liveEvidence.metrics.primary.cagr)}</div><div className="label">Current-model CAGR</div></div>
              <div className="metric"><div className="value">{num(liveEvidence.metrics.primary.sharpe)}</div><div className="label">Sharpe (Rf=0)</div></div>
              <div className="metric"><div className="value">{pct(liveEvidence.metrics.primary.mdd)}</div><div className="label">Maximum drawdown</div></div>
              <div className="metric"><div className="value">{pct(liveEvidence.metrics.primary.annVol)}</div><div className="label">Annualized volatility</div></div>
            </div>
            <div className="evidence-table-wrap" role="region" aria-label="MVAR live completed performance summary" tabIndex={0}>
              <table className="evidence-table">
                <thead><tr><th>Series</th><th>Cumulative</th><th>CAGR</th><th>Vol</th><th>Sharpe</th><th>MDD</th><th>Calmar</th></tr></thead>
                <tbody>
                  <tr><th scope="row">{liveEvidence.primaryLabel.replace(/\bF2R\b/g, "MVAR")}</th><td>{pct(liveEvidence.metrics.primary.cumulativeReturn)}</td><td>{pct(liveEvidence.metrics.primary.cagr)}</td><td>{pct(liveEvidence.metrics.primary.annVol)}</td><td>{num(liveEvidence.metrics.primary.sharpe)}</td><td>{pct(liveEvidence.metrics.primary.mdd)}</td><td>{num(liveEvidence.metrics.primary.calmar)}</td></tr>
                  {liveEvidence.metrics.benchmark ? <tr><th scope="row">{liveEvidence.benchmarkLabel}</th><td>{pct(liveEvidence.metrics.benchmark.cumulativeReturn)}</td><td>{pct(liveEvidence.metrics.benchmark.cagr)}</td><td>{pct(liveEvidence.metrics.benchmark.annVol)}</td><td>{num(liveEvidence.metrics.benchmark.sharpe)}</td><td>{pct(liveEvidence.metrics.benchmark.mdd)}</td><td>{num(liveEvidence.metrics.benchmark.calmar)}</td></tr> : null}
                </tbody>
              </table>
            </div>
            <div className="evidence-note"><b>Performance boundary:</b> Completed history only. Current MTD and Preview are excluded.</div>
            <div className="actions">
              {dashboardHref ? (
                <a className="btn primary" href={dashboardHref} target="_blank" rel="noopener noreferrer" data-sq-dashboard-app={dashboardIsFirstPartyApp ? "true" : undefined}>
                  Open Dashboard ↗
                </a>
              ) : null}
            </div>

            <div className="research-snapshot-block">
              <div className="kicker">Historical research evidence</div>
              <h3>The model-adoption study remains a separate retrospective record</h3>
              <p className="body-copy">Earlier technical documentation: <a href="/resources/systems/f2r/MVAR_System_Documentation_v3.0.pdf" target="_blank" rel="noopener noreferrer">Previous System Documentation (v3.0) ↗</a> · <a href="/resources/systems/f2r/F2R_System_Documentation_v2.1.pdf" target="_blank" rel="noopener noreferrer">Previous System Documentation (v2.1) ↗</a>. The current document explains the strategy under its MVAR identity and revised portfolio relationship.</p>
              <p className="body-copy">The model-adoption study examines how Chronos-2 changes portfolio decisions. Its historical comparisons are distinct from the performance of the MVAR strategy shown above. The <Link href="/research/mvar/">revised MVAR strategy paper</Link> separately compares matched momentum portfolios at the 10 bp reference charge, using daily risk statistics and complete calendar-year returns.</p>
              <div className="metrics system-metrics research-snapshot-metrics">
                {f2rPublishedEvidence.metrics.map(([value, label]) => <div className="metric" key={label}><div className="value">{value}</div><div className="label">{label}</div></div>)}
              </div>
              <div className="evidence-note">{f2rPublishedEvidence.sourceLabel}. {f2rPublishedEvidence.boundary}</div>
            </div>
          </section>

          <section className="prose-section" id="live">
            <div className="kicker">Live operation</div>
            <h2>Effective decisions, ready targets and provisional previews</h2>
            <p className="body-copy">
              The dashboard distinguishes an effective monthly target from a completed month-end target awaiting execution.
              Intramonth Preview is provisional and can change before the signal closes. Neither an unexecuted target
              nor a Preview is included in completed performance. Research evidence remains separate from current operation.
            </p>
            <div className="repro-links documentation-artifacts">
              {dashboardHref ? (
                <a className="artifact artifact-primary" href={dashboardHref} target="_blank" rel="noopener noreferrer" data-sq-dashboard-app={dashboardIsFirstPartyApp ? "true" : undefined}>
                  <span className="artifact-kicker">PUBLIC DASHBOARD</span>
                  <strong>MVAR Public Dashboard</strong>
                  <small>Official decision, intramonth preview, historical performance, and portfolio target history.</small>
                  <span className="artifact-action">Open Dashboard ↗</span>
                </a>
              ) : null}
              {item.links.deploymentRepository ? (
                <a className="artifact" href={item.links.deploymentRepository} target="_blank" rel="noopener noreferrer">
                  <span className="artifact-kicker">PUBLIC DATA SOURCE</span>
                  <strong>GitHub Repository</strong>
                  <small>Public model-portfolio data and supporting documentation.</small>
                  <span className="artifact-action">Open Repository ↗</span>
                </a>
              ) : null}
            </div>
          </section>

          <AllocationFrameworkContext kind="forecast" integrated={integrated} />
          <section className="prose-section" id="evidence">
            <div className="kicker">Related research</div>
            <h2>Research on forecasting and portfolio selection</h2>
            <p className="body-copy">
              The earlier information-set study tests whether historical-vintage macro
              information adds decision value beyond price information under matched
              forecasting, ranking, portfolio, and timing rules. The newer model-adoption
              study keeps the portfolio-side price-data domain and portfolio interface
              fixed while asking how Chronos-2 changes rankings, Top-4 decisions, and
              historical portfolio outcomes.
            </p>
            <p className="body-copy">
              The studies examine different questions about forecast information and portfolio decisions. Neither provides the complete forecasting specification used by MVAR.
            </p>
            <div className="repro-links documentation-artifacts">
              {item.links.relatedResearch ? (
                <Link className="artifact artifact-primary" href={item.links.relatedResearch}>
                  <span className="artifact-kicker">STRATEGY RESEARCH</span>
                  <strong>Multi-View Asset Rotation (MVAR)</strong>
                  <small>Standalone strategy design, matched momentum comparisons, costs and historical return and risk.</small>
                  <span className="artifact-action">View Research →</span>
                </Link>
              ) : null}
              <Link className="artifact" href="/research/second-opinion-portfolio/">
                  <span className="artifact-kicker">MODEL-ADOPTION RESEARCH</span>
                  <strong>A Second Opinion for the Portfolio</strong>
                  <small>Chronos-2 model adoption, forecast integration, changed decisions, and portfolio consequences.</small>
                  <span className="artifact-action">View Research →</span>
              </Link>
              <Link className="artifact" href="/research/price-macro-decision/">
                <span className="artifact-kicker">INFORMATION-SET RESEARCH</span>
                <strong>The Decision Value of Price and Macro Information</strong>
                <small>Matched price-versus-macro comparison with explicit information-timing controls.</small>
                <span className="artifact-action">View Research →</span>
              </Link>
            </div>
          </section>

          <MethodsUsed researchSlug={item.methodsKey ?? item.slug} context="system" />

       </article>
      </div>
    </main>
  );
}
