// PDS_CANONICAL_PLATFORM_PAGE_V1
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MethodsUsed } from "@/components/MethodsUsed";
import { IntegratedPortfolioMap } from "@/components/IntegratedPortfolioMap";
import { LivePerformanceChart } from "@/components/LivePerformanceChart";
import { getPublishedCoreVersion, assertPdsCoreSummary } from "@/lib/liveSystemEvidence";
import { pdsCanonicalSummary } from "@/data/pdsCanonicalSummary";
import canonicalWording from "@/data/canonicalWording.json";
import { getSystem } from "@/data/systems";

const item = getSystem("pds");

export const metadata: Metadata = {
  title: "Portfolio Decision System — Multi-Strategy Portfolio Operating System",
  description:
    "SlackQuant's multi-strategy portfolio operating system, combining independently maintained strategy providers with bounded hybrid adaptive risk control and a Dynamic FX implementation layer.",
  alternates: { canonical: "/systems/pds/" },
};

const architectureStages = [
  ["01", "Strategy / Forecast Providers", "Independent strategy systems enter through defined interfaces and keep their own research and operating records."],
  ["02", "Common Representation", "Provider outputs are translated into a consistent portfolio representation before cross-strategy comparison."],
  ["03", "Research Review", "Data timing, research quality, implementation assumptions, and operational readiness are reviewed before portfolio use."],
  ["04", "Portfolio Admission", "A sound research result does not automatically enter the portfolio; incremental portfolio usefulness is assessed separately."],
  ["05", "Portfolio Integration", "Approved providers are combined under a defined strategic allocation policy while each provider's identity and contribution remain traceable."],
  ["06", "Adaptive Risk Control", "Reinforcement learning and independent volatility confirmation guide a bounded reduction in Core risk without replacing the underlying investment strategies."],
  ["07", "Monitoring / Refresh", "Core, Adaptive, Preview, Dynamic FX, and provider states are refreshed and monitored under a common operating clock."],
] as const;

function pct(value: number, digits = 1) {
  return `${(value * 100).toFixed(digits)}%`;
}

function num(value: number, digits = 2) {
  return value.toFixed(digits);
}

const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

function compactMonth(period: string) {
  const [year, month] = period.split("-");
  const index = Number(month) - 1;
  if (!year || index < 0 || index >= MONTH_LABELS.length) return period;
  return `${MONTH_LABELS[index]} '${year.slice(-2)}`;
}

function RecentMonthlyReturnsChart({ rows }: { rows: typeof pdsCanonicalSummary.recentMonthlyReturns }) {
  if (!rows.length) return null;
  const width = 820;
  const height = 310;
  const left = 52;
  const right = 18;
  const top = 24;
  const bottom = 48;
  const plotWidth = width - left - right;
  const plotHeight = height - top - bottom;
  const zeroY = top + plotHeight / 2;
  const halfHeight = plotHeight / 2;
  const maxObservedPct = Math.max(
    ...rows.flatMap((row) => [Math.abs(row.coreDynamicFx * 100), Math.abs(row.adaptiveDynamicFx * 100)]),
  );
  const axisMaxPct = Math.max(5, Math.ceil(maxObservedPct / 5) * 5);
  const groupWidth = plotWidth / rows.length;
  const barWidth = Math.min(17, groupWidth * 0.28);
  const gap = 3;
  const ticks = [axisMaxPct, axisMaxPct / 2, 0, -axisMaxPct / 2, -axisMaxPct];
  const yForTick = (tick: number) => zeroY - (tick / axisMaxPct) * halfHeight;
  const barGeometry = (value: number) => {
    const pctValue = value * 100;
    const h = Math.max(1, (Math.abs(pctValue) / axisMaxPct) * halfHeight);
    return { pctValue, height: h, y: pctValue >= 0 ? zeroY - h : zeroY };
  };

  return (
    <figure className="pds-monthly-figure">
      <figcaption className="pds-monthly-chart-head">
        <div>
          <h3>Recent Completed Monthly Returns</h3>
          <p>Latest 12 completed holding months · {rows[0].holdingMonth} → {rows[rows.length - 1].holdingMonth} · current MTD excluded</p>
        </div>
        <div className="pds-monthly-legend" aria-label="Chart legend">
          <span><i className="pds-legend-swatch core" />Core + Dynamic FX</span>
          <span><i className="pds-legend-swatch adaptive" />Adaptive + Dynamic FX</span>
        </div>
      </figcaption>
      <div className="pds-monthly-chart-scroll" role="region" aria-label="Recent completed monthly returns chart" tabIndex={0}>
        <svg className="pds-monthly-svg" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Twelve completed holding-month returns for PDS Core plus Dynamic FX and PDS Adaptive plus Dynamic FX">
          {ticks.map((tick) => (
            <g key={tick}>
              <line className={tick === 0 ? "pds-chart-zero" : "pds-chart-grid"} x1={left} x2={width - right} y1={yForTick(tick)} y2={yForTick(tick)} />
              <text className="pds-chart-axis-label" x={left - 8} y={yForTick(tick) + 4} textAnchor="end">{tick.toFixed(tick % 1 ? 1 : 0)}%</text>
            </g>
          ))}
          {rows.map((row, index) => {
            const center = left + groupWidth * (index + 0.5);
            const core = barGeometry(row.coreDynamicFx);
            const adaptive = barGeometry(row.adaptiveDynamicFx);
            return (
              <g key={row.holdingMonth}>
                <rect className="pds-chart-bar core" x={center - barWidth - gap / 2} y={core.y} width={barWidth} height={core.height} rx={1.5}>
                  <title>{`${row.holdingMonth} · PDS Core + Dynamic FX: ${core.pctValue.toFixed(2)}%`}</title>
                </rect>
                <rect className="pds-chart-bar adaptive" x={center + gap / 2} y={adaptive.y} width={barWidth} height={adaptive.height} rx={1.5}>
                  <title>{`${row.holdingMonth} · PDS Adaptive + Dynamic FX: ${adaptive.pctValue.toFixed(2)}%`}</title>
                </rect>
                <text className="pds-chart-month-label" x={center} y={height - 18} textAnchor="middle">{compactMonth(row.holdingMonth)}</text>
              </g>
            );
          })}
        </svg>
      </div>
    </figure>
  );
}

export default function PdsSystemPage() {
  if (!item) notFound();

  const state = pdsCanonicalSummary;
  const version = getPublishedCoreVersion();
  assertPdsCoreSummary(version, state);
  const integrated = version.integrated;
  const providerLabel = state.coreProviders.join(" + ").replace(/\bF2R\b/g, "MVAR");
  const ready = version.integrated && version.lineage.decision_state === "TARGET_READY";

  return (
    <main>
      <section className="paper-hero system-hero pds-system-hero">
        <div className="shell">
          <div className="paper-track-row">
            <div className="eyebrow">SlackQuant Systems</div>
            <span className="track-chip">{item.category}</span>
          </div>
          <h1 className="paper-title">{item.title}</h1>
          <div className="paper-subtitle">{item.subtitle}</div>
          <div className="paper-meta">
            <span>{integrated ? "Public model portfolio" : item.status}</span>
            <span>Core allocation · {providerLabel}</span>
            <span>{canonicalWording.pds.adaptiveRiskMeta}</span>
          </div>
          {integrated ? <p className="body-copy">Model portfolio targets and performance follow the stated execution convention. The dashboard does not place trades or represent actual account holdings.</p> : null}
          <div className="actions">
            <Link
              className="btn primary"
              href="/systems/pds/dashboard/"
              target="_blank"
              rel="noopener noreferrer"
              data-sq-dashboard-app="true"
            >
              Open Dashboard ↗
            </Link>
            <a
              className="btn soft"
              href="/resources/systems/pds/PDS_System_Documentation_v2.0.pdf"
              target="_blank"
              rel="noopener noreferrer"
            >
              System Documentation (v2.0) ↗
            </a>
          </div>
        </div>
      </section>

      <div className="shell detail-layout system-detail-layout">
        <aside className="toc">
          <strong>On this page</strong>
          <a href="#decision-state">System Role & Operating Layers</a>
          <a href="#architecture">Decision Architecture & Admission</a>
          <a href="#providers">Strategy Providers</a>
          <a href="#performance">Performance</a>
          <a href="#monitoring">Operations & Public Boundary</a>
          <a href="#system-documentation">System Documentation</a>
          <a href="#methods">Quantitative Methods</a>
        </aside>

        <article>
          <section className="prose-section" id="decision-state">
            <div className="kicker">Portfolio operating layer</div>
            <h2>Turn independent strategy systems into one portfolio decision process</h2>
            <p className="lede">
              PDS sits above individual strategy engines. It evaluates providers, separates research credibility from portfolio
              usefulness, manages integration, forms portfolio-level decisions, and monitors whether each role remains justified.
              {integrated ? "ADAA supplies the integrated USD Core. PDS applies portfolio-level Adaptive risk control and USD/KRW currency management, and monitors the resulting model portfolios." : "The current Core combines ADAA and Multi-View Asset Rotation (MVAR). PDS manages the combined portfolio, Adaptive risk control and currency exposure."}
            </p>

            <div className="pds-state-band">
              <div>
                <span className="pds-state-label">{integrated ? "Current Model Core" : "Current Active Core"}</span>
                <strong>{providerLabel}</strong>
                <small>{integrated ? "ADAA determines the USD Core allocation. See the dashboard for current target weights." : "Core combines independent strategies at predetermined weights. See the dashboard for current target weights."}</small>
              </div>
              <div>
                <span className="pds-state-label">Adaptive Risk Control</span>
                <strong>{state.adaptiveState && state.adaptiveRiskBudget !== null ? `${state.adaptiveState} · ${pct(state.adaptiveRiskBudget, 0)} risk budget` : "Unavailable"}</strong>
                <small>{state.adaptiveState && state.adaptiveRiskBudget !== null ? "Adaptive combines a reinforcement learning (RL) signal with independent volatility confirmation to adjust Core exposure." : "Current Adaptive state is unavailable; consult the dashboard for the effective portfolio and next decision."}</small>
              </div>
              <div>
                <span className="pds-state-label">Dynamic FX Overlay</span>
                <strong>{pct(state.officialFxHedge, 0)} official hedge</strong>
                <small>{state.previewFxAvailable && state.previewFxHedge !== null ? `Monthly USD/KRW implementation overlay; the current Preview hedge is ${pct(state.previewFxHedge, 0)} under the present monitoring state.` : "Monthly USD/KRW implementation overlay; see the dashboard for the next hedge decision."}</small>
              </div>
            </div>

            <div className="metrics system-metrics pds-release-metrics">
              <div className="metric"><div className="value">{state.officialSignal}</div><div className="label">{integrated ? "Effective signal" : "Official signal"}</div></div>
              <div className="metric"><div className="value">{state.holdingMonth}</div><div className="label">Current holding</div></div>
              <div className="metric"><div className="value">{state.markThrough}</div><div className="label">Market through</div></div>
              <div className="metric"><div className="value">{ready && version.integrated ? version.lineage.market_through.slice(0, 7) : state.previewAvailable && state.previewSignal && state.previewHolding ? `${state.previewSignal} → ${state.previewHolding}` : "Unavailable"}</div><div className="label">{ready ? "Target Ready · signal month" : "Preview signal → holding"}</div></div>
            </div>

            <div className="boundary-note">
              <b>Public dashboard:</b> the PDS dashboard shows the current decision, Adaptive state, Preview, portfolio detail,
              performance, and Dynamic FX monitoring. The portfolio targets and performance are presented together for
              investment monitoring.
            </div>
            <div className="kicker pds-inline-kicker">Three operating layers</div>
            <h2>PDS Core, Adaptive Risk Control, and Dynamic FX</h2>
            <p className="body-copy">
              PDS separates the source of portfolio opportunity from the controls applied around it. PDS Core is the main
              multi-strategy portfolio. PDS Adaptive is a bounded hybrid risk-control layer that can reduce total Core exposure
              when its defensive controller is active. Dynamic FX manages USD/KRW hedge exposure on a separate monthly decision clock.
            </p>
            <div className="system-role-grid pds-role-grid">
              <div className="system-role-card">
                <div className="kicker">Core portfolio</div>
                <h3>PDS Core</h3>
                <p>{integrated ? "Uses the integrated ADAA USD portfolio as its underlying allocation." : "Combines the underlying strategies at predetermined weights."}</p>
              </div>
              <div className="system-role-card">
                <div className="kicker">Adaptive risk control</div>
                <h3>PDS Adaptive</h3>
                <p>PDS Adaptive combines a frozen reinforcement learning (RL) policy, trained using Proximal Policy Optimization (PPO), with independent point-in-time volatility confirmation. The hybrid rule can reduce Core exposure and hold the residual in BIL. It does not select securities or generate a separate return forecast.</p>
              </div>
              <div className="system-role-card">
                <div className="kicker">{canonicalWording.pds.fxImplementationKicker}</div>
                <h3>Dynamic FX Overlay</h3>
                <p>Applies a monthly USD/KRW hedge decision and cost schedule while keeping the underlying USD portfolio decision separate.</p>
              </div>
            </div>
            <div className="evidence-note">
              {integrated ? "The frozen controller was trained under the previous Core definition and is applied to the integrated Core without automatic retraining. Historical prior-parent results are therefore not a current-Core Adaptive track record." : "The frozen controller is operating under the previous portfolio definition. Applying it to the revised integrated Core requires a separate transfer assessment; the earlier Adaptive results do not establish a track record for the revised portfolio."}
              Current Adaptive state and risk budget remain visible in the public dashboard; low-level controller settings,
              seeds, and model artifacts remain internal.
            </div>
          </section>

          <section className="prose-section" id="architecture">
            <div className="kicker">Decision architecture</div>
            <h2>{integrated ? "From strategy decisions to portfolio monitoring" : "From investment strategies to one portfolio"}</h2>
            <IntegratedPortfolioMap components={version.integrated ? version.components : undefined} />
            <div className="pds-architecture-flow" aria-label="PDS decision architecture">
              {architectureStages.map(([stage, title, copy]) => (
                <div className="pds-architecture-stage" key={title}>
                  <span>{stage}</span>
                  <div><strong>{title}</strong><p>{integrated && stage === "05" ? "ADAA combines the constituent allocation decisions into one USD Core. PDS uses that portfolio as the basis for Adaptive and currency management." : copy}</p></div>
                </div>
              ))}
            </div>
            <div className="kicker pds-inline-kicker">Research review & portfolio admission</div>
            <h2>Research quality and portfolio usefulness are evaluated separately</h2>
            <p className="body-copy">
              PDS keeps research review separate from portfolio admission. A strategy can be well specified as research yet add
              little incremental portfolio value, while a useful portfolio role does not change the status of a failed or
              inconclusive research result. Admission therefore depends on both research quality and the role the strategy adds to the portfolio.
            </p>
            <div className="dual pds-gate-dual">
              <div className="dual-card">
                <div className="kicker">Research review</div>
                <h3>Is the strategy result credible?</h3>
                <p>Data timing, reproducibility, model specification, robustness, and result quality are assessed on their own terms.</p>
              </div>
              <div className="dual-card operational">
                <div className="kicker">Portfolio admission</div>
                <h3>Does it add a useful portfolio role?</h3>
                <p>Incremental diversification, role fit, operational burden, and interaction with existing providers determine whether the strategy belongs in the portfolio.</p>
              </div>
            </div>
          </section>

          <section className="prose-section" id="providers">
            <div className="kicker">{integrated ? "Current Active Core and independent strategy research" : "Strategies in the current Core"}</div>
            <h2>Portfolio architecture and constituent strategy research</h2>
            <p className="body-copy">
              {integrated ? "ADAA combines seven constituent strategies, including MVAR and TFAA. Both retain independent research and performance records. PDS manages the integrated portfolio rather than allocating separately to those strategies." : "The current Core combines ADAA and MVAR. ADAA diversifies across allocation rules, while MVAR selects assets using forecast rankings. PDS manages portfolio-level risk and currency exposure."}
            </p>
            <div className="dual pds-provider-dual">
              <div className="dual-card">
                <div className="kicker">Portfolio Architecture</div>
                <h3>ADAA</h3>
                {integrated ? <p>The integrated USD Core combines seven complementary allocation strategies. The ADAA page describes each constituent and its investment role.</p> : null}
                <p>A portfolio allocation framework built around Decision Diversification, with a current multi-asset implementation combining complementary decision horizons, opportunity views, defensive responses, and persistence.</p>
                <Link className="btn soft" href="/systems/adaa/">View ADAA</Link>
              </div>
              <div className="dual-card">
                <div className="kicker">{integrated ? "Independent Strategy Research" : "Portfolio Strategy System"}</div>
                <h3>Multi-View Asset Rotation (MVAR)</h3>
                <p>A cross-asset forecasting system combining conventional supervised machine learning with Chronos-2 pretrained time-series forecasting before rank-based portfolio formation.</p>
                <Link className="btn soft" href="/systems/mvar/">View MVAR</Link>
              </div>
              <div className="dual-card">
                <div className="kicker">Independent Strategy Research</div>
                <h3>TFAA</h3>
                <p>Threefold Asset Allocation combines momentum-based selection with constrained minimum-variance portfolio sizing.</p>
                <Link className="btn soft" href="/systems/tfaa/">View TFAA</Link>
              </div>
            </div>
          </section>

          <section className="prose-section" id="performance">
            <div className="kicker">{integrated ? "Current portfolio evidence" : "Live operational evidence"}</div>
            <h2>{integrated ? "Completed Performance · Current Portfolio" : "Live Completed Performance"}</h2>
            <p className="body-copy pds-live-performance-copy">
              {integrated ? "The cumulative chart compares Core + Dynamic FX (KRW) with USD Core (USD) over their common completed history. The different currency bases mean that the gap is not a pure estimate of the hedge contribution. The second chart compares the latest completed monthly returns of Core and Adaptive with Dynamic FX. The table shows the period covered by each portfolio; the full dashboard contains current MTD and allocation monitoring." : "The cumulative chart compares PDS Core + Dynamic FX with PDS Core over their common history beginning in May 2017. The longer historical simulation of Core with Dynamic FX begins in December 2005 and remains available in the full dashboard. The second chart shows the latest 12 completed holding months for Core + Dynamic FX and Adaptive + Dynamic FX. Adaptive begins in May 2021. Current MTD is excluded throughout."}
            </p>
            <LivePerformanceChart
              points={state.cumulativePath.map((row) => ({
                date: `${row.holdingMonth}-01`,
                primary: row.coreDynamicFxWealth,
                benchmark: row.coreWealth,
              }))}
              primaryLabel="PDS Core + Dynamic FX"
              benchmarkLabel="PDS Core"
              subtitle={integrated ? `Common comparable history from ${state.cumulativePath[0]?.holdingMonth} · completed through ${state.completedThrough} · current MTD excluded` : `Common comparable history from May 2017 · completed through ${state.performance.find((row) => row.label === "PDS Core")?.supportEnd ?? state.completedThrough} · current MTD excluded`}
            />
            <RecentMonthlyReturnsChart rows={state.recentMonthlyReturns} />
            <div className="evidence-table-wrap" role="region" aria-label="PDS four-portfolio cumulative performance summary" tabIndex={0}>
              <table className="evidence-table pds-public-table pds-live-performance-table">
                <thead>
                  <tr>
                    <th>Portfolio</th>
                    <th>Completed period</th>
                    <th>Cumulative</th>
                    <th>CAGR</th>
                    <th>Vol.</th>
                    <th>Sharpe</th>
                    <th>MDD</th>
                    <th>Calmar</th>
                  </tr>
                </thead>
                <tbody>
                  {state.performance.map((row) => (
                    <tr key={row.label}>
                      <th scope="row">{row.label}</th>
                      <td>{row.supportStart} → {row.supportEnd}</td>
                      <td>{pct(row.cumulativeReturn)}</td>
                      <td>{pct(row.cagr)}</td>
                      <td>{pct(row.annVol)}</td>
                      <td>{num(row.sharpe)}</td>
                      <td>{pct(row.mdd)}</td>
                      <td>{num(row.calmar)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="boundary-note pds-adaptive-history-note">
              <b>Adaptive history note:</b> {integrated ? "Historical returns use the current Core allocation and accepted data vintage throughout the simulation rather than combining results from different Core definitions. Previously issued model results are retained separately; the revised series is not an actual trading record. The dashboard explains the Adaptive risk rule and the period covered." : "Adaptive begins in May 2021. Results through 31 August 2026 use the earlier Core allocation. Subsequent observations use the same Adaptive risk-control model without retraining. Standalone ADAA and MVAR histories remain separate."}
            </div>
            <div className="actions">
              <Link className="btn primary" href="/systems/pds/dashboard/" target="_blank" rel="noopener noreferrer" data-sq-dashboard-app="true">
                Open Full PDS Dashboard ↗
              </Link>
            </div>
          </section>

          <section className="prose-section" id="monitoring">
            <div className="kicker">Operations & monitoring</div>
            <h2>One operating clock, with private infrastructure kept out of the public view</h2>
            <p className="body-copy">
              The public dashboard uses the model decision state, clocks, and portfolio data. It omits
              machine-specific infrastructure and private controls rather than maintaining a separate investment view. Current
              decision state, Adaptive state, Preview, portfolio weights, Dynamic FX monitoring, and performance follow the same
              data and clock conventions.
            </p>
            <div className="system-operating-list">
              <div><strong>On-demand refresh.</strong><span> On-demand updates check provider freshness and cross-system consistency. Changed, validated model results are published; an unchanged, verified release is retained.</span></div>
              <div><strong>Portfolio responsibilities.</strong><span>{integrated ? " ADAA supplies the integrated Core; independent strategy research and portfolio-level risk and FX controls retain distinct responsibilities." : " ADAA and MVAR retain distinct investment rules; PDS combines their allocations."}</span></div>
              <div><strong>Release checks.</strong><span> Release checks cover data consistency, clocks, identity, responsive layout, and private-environment boundaries before deployment.</span></div>
            </div>
            <div className="kicker pds-inline-kicker">Public and internal detail</div>
            <h2>Public operating views, private implementation</h2>
            <div className="system-boundary-grid">
              <div className="system-boundary-card allowed">
                <h3>Public</h3>
                <ul>
                  <li>System architecture, provider relationships, and governance</li>
                  <li>Current PDS Core, Adaptive, Preview, Portfolio, Performance, and Dynamic FX operating views</li>
                  <li>Current decision clock and detailed portfolio targets through the PDS dashboard</li>
                  <li>Historical performance views with support periods and evidence boundaries stated explicitly</li>
                </ul>
              </div>
              <div className="system-boundary-card prohibited">
                <h3>Internal implementation</h3>
                <ul>
                  <li>Local filesystem paths, runtime/cache details, repository controls, credentials, and debug tooling</li>
                  <li>Low-level controller training settings, seeds, and implementation-specific internal identifiers</li>
                  <li>Unpromoted research branches and internal experimental work</li>
                </ul>
              </div>
            </div>
            <div className="evidence-note">
              The platform page summarizes the operating architecture rather than repeating every portfolio parameter. The PDS
              dashboard is the public operating view for detailed targets, Preview, Dynamic FX, and performance diagnostics; it is
              for research and monitoring. PDS is not connected to brokerage accounts and does not route orders or report actual account P&amp;L.
            </div>
          </section>

          <section className="prose-section" id="system-documentation">
            <div className="kicker">System documentation</div>
            <h2>Integrated portfolio architecture and operating conventions</h2>
            <p className="body-copy">The revised design uses ADAA as the sole USD Core allocation provider. Its seven constituent strategies include MVAR and TFAA; neither is a separate allocation on top of ADAA. Equity Alpha remains an independent investment strategy. PDS applies Adaptive risk control and the Dynamic FX overlay to the integrated Core.</p>
            {!integrated ? <div className="boundary-note">The seven-strategy design is published. The operational dashboard and performance tables currently represent the previous portfolio definition, with market data through {state.markThrough}. They are not results of the revised integrated Core.</div> : null}
            <div className="system-operating-list">
              <div><strong>Portfolio views.</strong><span> Core and Adaptive are USD model portfolios. Core + Dynamic FX and Adaptive + Dynamic FX represent their currency-managed KRW implementations.</span></div>
              <div><strong>Decision timing.</strong><span> Monthly signals use the completed common ETF close. A completed next target is distinguished from the effective portfolio until the first common trading-day execution close. Current MTD is measured from the previous calendar month-end close; it is separate from completed performance and provisional forecasts.</span></div>
              <div><strong>Risk and implementation.</strong><span> Adaptive adjusts exposure through a bounded hybrid controller combining reinforcement learning and volatility confirmation; Dynamic FX manages currency exposure on its own monthly decision clock. Transaction costs are modeled at 10 basis points per side for ETF trading; the currency overlay follows its separate cost convention.</span></div>
              <div><strong>Evidence and refresh.</strong><span> Historical reconstructions under a new portfolio definition are not a live track record before adoption. Each published release binds portfolio identity, effective target, market cutoff and completed history. See the dashboard for available dated results.</span></div>
            </div>
            <p className="body-copy">Related documentation: <Link href="/systems/adaa/">ADAA architecture</Link> · <Link href="/research/adaa/">ADAA Foundation Research</Link> · <Link href="/systems/mvar/">MVAR</Link> · <Link href="/systems/tfaa/">TFAA</Link>. <a href="/resources/systems/pds/PDS_System_Documentation_v1.5.pdf" target="_blank" rel="noopener noreferrer">Previous System Documentation (v1.5) ↗</a> describes the previous architecture and is retained for historical reference.</p>
          </section>
          <MethodsUsed researchSlug={item.methodsKey ?? item.slug} context="system" />
        </article>
      </div>
    </main>
  );
}
