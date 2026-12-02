import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getSystem } from "@/data/systems";
import { MethodsUsed } from "@/components/MethodsUsed";
import { IntegratedPortfolioMap, publishedDesignComponents } from "@/components/IntegratedPortfolioMap";
import { LivePerformanceChart } from "@/components/LivePerformanceChart";
import { LiveMonthlyReturnsChart } from "@/components/LiveMonthlyReturnsChart";
import { getLiveSystemEvidence, getPublishedCoreVersion, assertAdaaCoreEvidence, getAdaaDisplayComparison, getAdaaReferenceMetrics } from "@/lib/liveSystemEvidence";

const item = getSystem("adaa");

export const metadata: Metadata = {
  title: "ADAA — Decision-Diversified Portfolio Architecture",
  description:
    "Decision-diversified portfolio architecture with a live multi-asset implementation combining complementary allocation rules under a defined monthly decision and execution process.",
  alternates: { canonical: "/systems/adaa/" },
};


function pct(value: number, digits = 2) { return `${(value * 100).toFixed(digits)}%`; }
function num(value: number, digits = 2) { return value.toFixed(digits); }

export default function AdaaSystemPage() {
  if (!item) notFound();
  const liveEvidence = getLiveSystemEvidence("adaa");
  const version = getPublishedCoreVersion();
  assertAdaaCoreEvidence(version, liveEvidence);
  const integrated = version.integrated;
  const comparison = integrated ? getAdaaDisplayComparison(liveEvidence) : null;
  const references = integrated ? getAdaaReferenceMetrics(liveEvidence) : [];
  const designComponents = version.integrated ? version.components : publishedDesignComponents;
  const dashboardHref = item.links.publicDashboard ?? item.links.liveDashboard;
  const dashboardIsFirstPartyApp = Boolean(item.links.publicDashboard);

  return (
    <main>
      <section className="paper-hero system-hero adaa-system-hero">
        <div className="shell">
          <div className="paper-track-row">
            <div className="eyebrow">SlackQuant Systems</div>
            <span className="track-chip">{item.category}</span>
          </div>
          <h1 className="paper-title">{item.title}</h1>
          <div className="paper-subtitle">{item.subtitle}</div>
          <div className="paper-meta">
            <span>{integrated ? "Public model portfolio" : item.status}</span>
            <span>Monthly decision cycle</span>
            <span>{integrated ? "Effective · Current MTD · Preview / Ready" : "Official · Current MTD · Preview"}</span>
          </div>
          {integrated ? <p className="body-copy">Model portfolio targets and performance follow the stated execution convention. The dashboard does not place trades or represent actual account holdings.</p> : null}
          <div className="actions">
            {dashboardHref ? (
              <a className="btn primary" href={dashboardHref} target="_blank" rel="noopener noreferrer" data-sq-dashboard-app={dashboardIsFirstPartyApp ? "true" : undefined}>
                Open Dashboard ↗
              </a>
            ) : null}
            {item.links.relatedResearch ? (
              <Link className="btn soft" href={item.links.relatedResearch}>
                View Related Research
              </Link>
            ) : null}
            {item.links.ssrn ? (
              <a className="btn soft" href={item.links.ssrn} target="_blank" rel="noopener noreferrer">
                Working Paper (SSRN) ↗
              </a>
            ) : null}
          </div>
        </div>
      </section>

      <div className="shell detail-layout system-detail-layout">
        <aside className="toc">
          <strong>On this page</strong>
          <a href="#overview">System Role</a>
          <a href="#operating-state">Operating States</a>
          <a href="#architecture">Strategy Architecture</a>
          <a href="#components">Strategy Components</a>
          <a href="#empirical-evidence">Empirical Evidence</a>
          <a href="#evidence">Research & Public Artifacts</a>
          <a href="#methods">Quantitative Methods</a>
        </aside>

        <article>
          <section className="prose-section" id="overview">
            <div className="kicker">System role</div>
            <h2>Decision diversification in multi-asset allocation</h2>
            <p className="lede">
              ADAA combines complementary allocation strategies into one multi-asset ETF portfolio. Its guiding principle is decision diversification: strategies should differ not only in the assets they hold, but also in how they identify opportunities, respond to market risk and adjust exposures. The objective is to reduce dependence on a single allocation rule.
            </p>
            <p className="body-copy">
              The constituent strategies contribute different investment horizons, defensive rules and allocation methods. Their combined decisions form a single target portfolio, reviewed monthly. The dashboard distinguishes effective targets, current weights and the next potential allocation.
            </p>
            <div className="metrics system-metrics">
              <div className="metric"><div className="value">Monthly</div><div className="label">Official decision cycle</div></div>
              <div className="metric"><div className="value">{version.integrated ? version.components.length : 3}</div><div className="label">{integrated ? "Constituent strategies" : "Separated operating states"}</div></div>
              <div className="metric"><div className="value">Live</div><div className="label">Public operating interface</div></div>
              <div className="metric"><div className="value">Versioned</div><div className="label">Research record</div></div>
            </div>
          </section>

          <section className="prose-section" id="operating-state">
            <div className="kicker">Decision timing</div>
            <h2>{integrated ? "Effective portfolio, current mark and next target" : "Three operating states, one decision process"}</h2>
            <p className="body-copy">
              {integrated ? "The effective target is the portfolio implemented under the model execution convention. Current MTD measures the model portfolio return since the previous calendar month-end close; current weights track market drift. Preview is provisional. Target Ready is a completed month-end target awaiting its scheduled common ETF close." : "The official month-end decision is the portfolio target. Current MTD measures the portfolio return since the previous calendar month-end close, while Intramonth Preview estimates a possible next target from partial-month data. Keeping these states separate makes the live interface useful for monitoring without blurring what is actionable."}
            </p>
            <div className="system-role-grid adaa-state-grid">
              <div className="system-role-card adaa-state-card official">
                <div className="kicker">01 · Official</div>
                <h3>{integrated ? "Effective Target" : "Official Decision"}</h3>
                <p>{integrated ? "The target implemented at the first common ETF trading-day close after its signal month. A new month-end signal does not replace it until execution." : "The latest completed month-end target, effective from the first common trading-day close after month-end."}</p>
              </div>
              <div className="system-role-card adaa-state-card current">
                <div className="kicker">02 · Mark</div>
                <h3>Current MTD</h3>
                <p>Marked portfolio return since the previous calendar month-end close. Current weights separately reflect price-driven drift; neither creates a new target.</p>
              </div>
              <div className="system-role-card adaa-state-card preview">
                <div className="kicker">{integrated ? "03 · Next decision" : "03 · Provisional"}</div>
                <h3>{integrated ? "Preview or Target Ready" : "Intramonth Preview"}</h3>
                <p>{integrated ? "Preview may change before month-end; Target Ready is a completed signal, not yet effective. Neither is a realized holding until the scheduled execution close." : "A provisional next-target estimate using the latest available month-to-date data. It may change before month-end and is not an executable target."}</p>
              </div>
            </div>
            <div className="boundary-note">
              <b>Decision timing:</b> {integrated ? "The executed target and subsequent market drift determine current holdings. Target Ready does not reset the calendar-month return. The dashboard does not place trades." : "only the Official Decision defines the portfolio target. Current MTD and Intramonth Preview are monitoring views; the dashboard itself does not place trades."}
            </div>
          </section>

          <section className="prose-section" id="architecture">
            <div className="kicker">Portfolio architecture</div>
            <h2>Diversify the decision process before diversifying the portfolio</h2>
            <IntegratedPortfolioMap components={version.integrated ? version.components : undefined} />
            <p className="body-copy">
              The constituent strategies address different sources of allocation uncertainty: trend persistence, cross-asset leadership, defensive switching, risk-based sizing and forecast-ranked selection. Combining these approaches seeks to balance responsiveness to changing markets with stability of the overall portfolio.
            </p>
            <div className="system-role-grid adaa-architecture-grid">
              <div className="system-role-card">
                <div className="kicker">State adaptation</div>
                <h3>Different horizons, different regime responses</h3>
                <p>Decision engines react at different speeds and with different defensive behavior as market conditions change.</p>
              </div>
              <div className="system-role-card">
                <div className="kicker">Opportunity selection</div>
                <h3>Multiple views of cross-asset opportunity</h3>
                <p>Opportunity selection is informed by complementary views of leadership and persistence rather than one ranking lens alone.</p>
              </div>
              <div className="system-role-card">
                <div className="kicker">Persistence & risk control</div>
                <h3>Avoid one-path portfolio transitions</h3>
                <p>Persistent and risk-aware components help prevent the entire portfolio from changing for the same reason at the same moment.</p>
              </div>
            </div>
            <div className="evidence-note">
              The portfolio is built around complementary investment decisions. The seven-strategy design is described below;
              the research page documents the underlying design and historical evidence.
            </div>
            <div className="system-operating-list adaa-pds-relationship">
              <div><strong>Relationship to PDS.</strong><span>{integrated ? " ADAA determines the USD Core allocation for the " : " ADAA is a systematic asset-allocation strategy used within the "}</span><Link href="/systems/pds/">Portfolio Decision System</Link><span>{integrated ? ". PDS applies Adaptive risk control and currency management to the ADAA portfolio." : ". The PDS overview describes how ADAA is used in the current portfolio."}</span></div>
            </div>
          </section>

          <section className="prose-section" id="components">
            <div className="kicker">Constituent decision engines</div>
            <h2>Complementary strategies, one integrated portfolio</h2>
            <p className="body-copy">The seven-strategy design combines published-rule adaptations and independent SlackQuant strategies in pursuit of competitive long-term returns and disciplined risk management. The faster momentum rules vary their selection and defensive decisions; LAA retains most of its strategic allocation, TFAA introduces risk-based sizing, and MVAR seeks return through forecast-ranked selection. PDS applies portfolio-level controls to the resulting single USD Core.</p>
            <div className="evidence-note">Seven constituent strategies. The descriptions below explain their investment roles; individual strategy allocations are not disclosed. {!integrated ? "The operating dashboard still displays the previous portfolio definition." : ""}</div>
            <div className="system-role-grid adaa-architecture-grid">
              {designComponents.map(c => <div className="system-role-card" key={c.id}>
                <div className="kicker">{c.origin}</div><h3>{c.id === "RAMA" ? "TFAA · Threefold Asset Allocation" : c.id === "F2R" ? "MVAR · Multi-View Asset Rotation" : c.id + (c.name === c.id ? "" : " · " + c.name)}</h3>
                <p>{c.role}</p>
                {c.system_url ? <Link className="btn soft" href={c.id === "RAMA" ? "/systems/tfaa/" : c.id === "F2R" ? "/systems/mvar/" : c.system_url}>System &amp; research</Link> : <Link className="btn soft" href="/research/adaa/">Research lineage</Link>}
              </div>)}
            </div>
            <div className="boundary-note"><b>Monitoring:</b> {integrated ? "The ADAA dashboard reports aggregate holdings and completed USD returns." : "The current dashboard reports the previous portfolio definition. For the seven-strategy historical comparison, see the revised ADAA research."} MVAR and TFAA have separate performance records; those results should not be interpreted as their contributions to ADAA.</div>
          </section>

          <section className="prose-section" id="empirical-evidence">
            <div className="kicker">{integrated ? "Current portfolio evidence" : "Live operational evidence"}</div>
            <h2>{integrated ? "Completed Performance · Current Portfolio" : "Live Completed Performance"}</h2>
            <p className="body-copy adaa-live-performance-copy">
              {integrated ? "Historical USD Core performance is reconstructed using the current allocation rules and the latest accepted data vintage. Previously issued model results are retained separately; revised historical returns are not a record of actual trades or an unchanged live track record. See PDS for currency-managed portfolios and Adaptive risk control. Current MTD and prospective targets are excluded." : " For a Korean investor implementation, ADAA Core + Dynamic FX is the primary live series: the asset-allocation Core remains intact while Dynamic FX manages currency exposure. The cumulative and recent-return charts compare that implementation directly with ADAA Core. The 60/40 SPY/IEF portfolio remains a secondary market reference in the summary table. Current MTD and Intramonth Preview are excluded throughout."}
            </p>
            <LivePerformanceChart
              points={comparison?.path ?? liveEvidence.path}
              primaryLabel={liveEvidence.primaryLabel}
              benchmarkLabel={comparison?.label ?? liveEvidence.benchmarkLabel}
              subtitle={comparison ? `Common USD comparison rebased to 1.00 at ${liveEvidence.path[0].date} · through ${liveEvidence.completedThrough} · current MTD excluded` : `${liveEvidence.supportStart} → ${liveEvidence.supportEnd} · completed through ${liveEvidence.completedThrough} · current MTD excluded`}
            />
            <LiveMonthlyReturnsChart
              rows={comparison?.recentMonthly ?? liveEvidence.recentMonthly}
              primaryLabel={liveEvidence.primaryLabel}
              benchmarkLabel={comparison?.label ?? liveEvidence.benchmarkLabel}
              subtitle={`Latest 12 completed holding months · ${liveEvidence.recentMonthly[0]?.month} → ${liveEvidence.recentMonthly[liveEvidence.recentMonthly.length - 1]?.month} · current MTD excluded`}
            />
            {integrated && <p className="body-copy">{comparison ? "The market reference uses the same completed calendar-month observations; cumulative series are rebased to the first common month-end for comparison. The Core statistics below retain their full published history, including the initial partial month." : "An aligned market reference is not available in this snapshot; the Core is shown alone."} The full dashboard also includes the cash reference.</p>}
            <div className="metrics system-metrics">
              <div className="metric"><div className="value">{pct(liveEvidence.metrics.primary.cagr)}</div><div className="label">{integrated ? "USD Core CAGR" : "Core + Dynamic FX CAGR"}</div></div>
              <div className="metric"><div className="value">{num(liveEvidence.metrics.primary.sharpe)}</div><div className="label">Sharpe (Rf=0)</div></div>
              <div className="metric"><div className="value">{pct(liveEvidence.metrics.primary.mdd)}</div><div className="label">Maximum drawdown</div></div>
              <div className="metric"><div className="value">{pct(liveEvidence.metrics.primary.annVol)}</div><div className="label">Annualized volatility</div></div>
            </div>
            <div className="evidence-table-wrap" role="region" aria-label="ADAA live completed performance summary" tabIndex={0}>
              <table className="evidence-table adaa-live-performance-table">
                <thead><tr><th>Series</th><th>Cumulative</th><th>CAGR</th><th>Vol</th><th>Sharpe</th><th>MDD</th><th>Calmar</th></tr></thead>
                <tbody>
                  <tr className="adaa-primary-row"><th scope="row">{liveEvidence.primaryLabel}</th><td>{pct(liveEvidence.metrics.primary.cumulativeReturn)}</td><td>{pct(liveEvidence.metrics.primary.cagr)}</td><td>{pct(liveEvidence.metrics.primary.annVol)}</td><td>{num(liveEvidence.metrics.primary.sharpe)}</td><td>{pct(liveEvidence.metrics.primary.mdd)}</td><td>{num(liveEvidence.metrics.primary.calmar)}</td></tr>
                  {integrated && references.map(({label,metrics}) => <tr className="adaa-reference-row" key={label}><th scope="row">{label}</th><td>{pct(metrics.cumulativeReturn)}</td><td>{pct(metrics.cagr)}</td><td>{pct(metrics.annVol)}</td><td>{num(metrics.sharpe)}</td><td>{pct(metrics.mdd)}</td><td>{num(metrics.calmar)}</td></tr>)}
                  {!integrated && liveEvidence.metrics.benchmark ? <tr><th scope="row">{liveEvidence.benchmarkLabel}</th><td>{pct(liveEvidence.metrics.benchmark.cumulativeReturn)}</td><td>{pct(liveEvidence.metrics.benchmark.cagr)}</td><td>{pct(liveEvidence.metrics.benchmark.annVol)}</td><td>{num(liveEvidence.metrics.benchmark.sharpe)}</td><td>{pct(liveEvidence.metrics.benchmark.mdd)}</td><td>{num(liveEvidence.metrics.benchmark.calmar)}</td></tr> : null}
                  {!integrated && liveEvidence.metrics.reference ? <tr className="adaa-reference-row"><th scope="row">{liveEvidence.referenceLabel}</th><td>{pct(liveEvidence.metrics.reference.cumulativeReturn)}</td><td>{pct(liveEvidence.metrics.reference.cagr)}</td><td>{pct(liveEvidence.metrics.reference.annVol)}</td><td>{num(liveEvidence.metrics.reference.sharpe)}</td><td>{pct(liveEvidence.metrics.reference.mdd)}</td><td>{num(liveEvidence.metrics.reference.calmar)}</td></tr> : null}
                </tbody>
              </table>
            </div>
            <div className="evidence-note"><b>Implementation note:</b> {integrated ? "ADAA and its market references are denominated in USD. The summary uses each published series’ own initial mark; the cumulative chart uses the first common month-end. See PDS for Adaptive risk control and currency-managed portfolios." : "ADAA Core + Dynamic FX is the investor-facing implementation shown here. ADAA Core isolates the underlying allocation engine; 60/40 SPY/IEF is retained as a secondary reference rather than the direct FX-overlay comparison."}</div>
            <div className="actions">
              {dashboardHref ? (
                <a className="btn primary" href={dashboardHref} target="_blank" rel="noopener noreferrer" data-sq-dashboard-app={dashboardIsFirstPartyApp ? "true" : undefined}>
                  Open Full ADAA Dashboard ↗
                </a>
              ) : null}
            </div>

            <div className="evidence-note">For historical research results, including the seven-strategy extension and original-study exhibits, see the <Link href="/research/adaa/">ADAA Foundation Research page</Link>.</div>
          </section>

          <section className="prose-section" id="evidence">
            <div className="kicker">Research & versioning</div>
            <h2>Model portfolio and foundation research</h2>
            <div className="dual adaa-evidence-dual">
              <div className="dual-card operational">
                <div className="kicker">Live operation</div>
                <h3>ADAA Model Portfolio</h3>
                <p>
                  Before release, ADAA refreshes its {integrated ? "market inputs" : "market and FX inputs"}, recalculates the current state, and runs consistency
                  checks. The public dashboard then displays that prepared state; it does not rerun the strategy or fetch source
                  data during a public session.
                </p>
                {dashboardHref ? (
                  <a className="btn inverse" href={dashboardHref} target="_blank" rel="noopener noreferrer" data-sq-dashboard-app={dashboardIsFirstPartyApp ? "true" : undefined}>
                    Open Dashboard ↗
                  </a>
                ) : null}
              </div>
              <div className="dual-card">
                <div className="kicker">Published research record</div>
                <h3>Diversify the Decisions, Not Just the Assets</h3>
                <p>
                  The Foundation Research paper examines decision diversification, robustness to strategy weights and the seven-strategy extension. Its research experiments are distinct from the model portfolio and performance history published on the dashboard.
                </p>
                {item.links.relatedResearch ? (
                  <Link className="btn soft" href={item.links.relatedResearch}>Open Research Page</Link>
                ) : null}
              </div>
            </div>
            <div className="system-operating-list adaa-evidence-list">
              <div><strong>Published research.</strong><span> The current SSRN paper and public evidence companion are linked below; original-study archives remain available on the research page.</span></div>
              <div><strong>Live dashboard.</strong><span> Market data are refreshed and the current strategy state is checked before release; the public application displays the prepared result.</span></div>
              <div><strong>Interpretation.</strong><span> The dashboard reports a rules-based model portfolio. Historical simulations and current model returns do not establish future investment performance.</span></div>
            </div>
            <div className="repro-links documentation-artifacts adaa-artifact-grid compact-artifact-grid">
              {item.links.ssrn ? (
                <a className="artifact artifact-primary" href={item.links.ssrn} target="_blank" rel="noopener noreferrer">
                  <span className="artifact-kicker">SSRN</span><strong>Working Paper (SSRN)</strong>
                  <small>Citable research record for the Decision Diversification study.</small><span className="artifact-action">Open SSRN ↗</span>
                </a>
              ) : null}
              {item.links.replicationRepository ? (
                <a className="artifact" href={item.links.replicationRepository} target="_blank" rel="noopener noreferrer">
                  <span className="artifact-kicker">GITHUB</span><strong>Replication Repository</strong>
                  <small>Versioned public research and replication source.</small><span className="artifact-action">Open Repository ↗</span>
                </a>
              ) : null}
              {item.links.archivalRelease ? (
                <a className="artifact" href={item.links.archivalRelease} target="_blank" rel="noopener noreferrer">
                  <span className="artifact-kicker">ARCHIVE</span><strong>Zenodo Archive</strong>
                  <small>Latest archived research source snapshot; not operational code.</small><span className="artifact-action">Open Zenodo ↗</span>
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
