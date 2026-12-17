import type { Metadata } from "next";
import fs from "node:fs";
import path from "node:path";
import { getLiveStressEvidence } from "@/lib/liveStressEvidence";
import { SystemCard } from "@/components/SystemCard";
import { IntegratedPortfolioMap } from "@/components/IntegratedPortfolioMap";
import { systemGroupDefinitions, systemItems, systemLayerDefinitions } from "@/data/systems";
import { pdsCanonicalSummary } from "@/data/pdsCanonicalSummary";
import { getAdaaPublishedDates, getLiveSystemEvidence, getPublishedCoreVersion } from "@/lib/liveSystemEvidence";
import { getEquityAlphaEvidence } from "@/lib/equityAlphaEvidence";
import { getRamaEvidence } from "@/lib/ramaEvidence";
import { getAfiEvidence } from "@/lib/afiEvidence";
import { getBalancedEvidence } from "@/lib/balancedPublicEvidence";

export const metadata: Metadata = {
  title: "Systems",
  description:
    "Operational investment systems from SlackQuant, organized into portfolio operations, portfolio architecture, investment strategies, and risk & scenario analysis.",
  alternates: { canonical: "/systems/" },
};

// Presentation only: read published snapshot dates, not run timestamps.
function readPublishedMarketDates() {
  let mvar = "Unavailable", equity = "Unavailable";
  try {
    const state = JSON.parse(fs.readFileSync(path.join(process.cwd(), "public/data/systems/f2r/public_state.json"), "utf8"));
    const dates = [state.completed_performance?.support_end,
      state.live_state?.current_mtd?.available ? state.live_state.current_mtd.as_of_date : null,
      state.live_state?.preview?.available ? state.live_state.preview.market_cutoff_date : null];
    mvar = dates.filter((v): v is string => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v)).sort().at(-1) ?? mvar;
  } catch { /* Missing presentation metadata must not block a financial refresh. */ }
  try {
    const raw = fs.readFileSync(path.join(process.cwd(), "public/dashboards/equity-alpha/data/live_overlay.js"), "utf8");
    const match = raw.match(/^\s*window\.EA_LIVE_OVERLAY\s*=\s*(\{[\s\S]*\})\s*;\s*$/);
    const mark = match && JSON.parse(match[1]).meta?.marketDataThrough;
    if (typeof mark === "string" && /^\d{4}-\d{2}-\d{2}$/.test(mark)) equity = mark;
  } catch { /* Display the unavailable date explicitly. */ }
  return {mvar, equity};
}

export default function SystemsPage() {
  // Only a published-data cutoff is release-bound; descriptions and layouts remain static.
  // Every system owns its own clock: a refresh never re-dates another system.
  const version = getPublishedCoreVersion();
  const dates = readPublishedMarketDates();
  const rama = getRamaEvidence();
  const afi = getAfiEvidence();
  const balanced = getBalancedEvidence();
  const completedAndMarket = (completed: string, market: string) =>
    `Completed through ${completed} · Market data through ${market}`;
  const dateLabels: Record<string, string> = {
    pds: completedAndMarket(pdsCanonicalSummary.completedThrough, pdsCanonicalSummary.markThrough),
    adaa: completedAndMarket(getLiveSystemEvidence("adaa").completedThrough, getAdaaPublishedDates().market),
    f2r: completedAndMarket(getLiveSystemEvidence("f2r").completedThrough, dates.mvar),
    rama: completedAndMarket(rama.completedThrough, rama.through),
    afi: completedAndMarket(afi.completedThrough, afi.through),
    "balanced-6040": `Historical evidence through ${balanced.historical.dates.at(-1)} · Model valuation through ${balanced.portfolio.through}`, 
    "equity-alpha": completedAndMarket(getEquityAlphaEvidence().supportEnd, dates.equity),
    "scenario-stress-lab": `Scenario data through ${getLiveStressEvidence().dataAsOf}`,
  };
  return (
    <main className="platform-catalog">
      <section className="index-hero systems-index-hero">
        <div className="shell">
          <div className="eyebrow">Systems</div>
          <h1>Investment strategies and portfolio systems.</h1>
          <p className="hero-copy">
            Systematic multi-asset, equity and fixed income strategies, balanced portfolios, portfolio risk and currency management, and scenario analysis. The investment dashboards show model portfolios, not funded account performance.
          </p>
          <nav className="actions" aria-label="System categories">
            {systemLayerDefinitions.map(layer => <a className="btn soft" href={`#layer-${layer.key}`} key={layer.key}>{layer.title}</a>)}
          </nav>
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <div className="research-stream-head systems-stream-head">
            <div className="kicker">System architecture</div>
            <h2>How the investment systems fit together</h2>
            <p>
              Two distinct portfolio paths: ADAA / PDS for multi-asset allocation and portfolio controls; Equity Alpha / AFI for independent strategies and their 60:40 combination.
            </p>
          </div>

          <IntegratedPortfolioMap components={version.integrated ? version.components : undefined} showIndependent />
          <div className="systems-layer-stack">
            {systemLayerDefinitions.map((layer) => {
              const families = systemGroupDefinitions.filter((group) => layer.groupKeys.includes(group.key));
              const layerItems = systemItems.filter((item) => layer.groupKeys.includes(item.systemGroup));
              if (!layerItems.length) return null;

              return (
                <section id={`layer-${layer.key}`} className={`systems-layer systems-layer-${layer.key}`} key={layer.key} style={{ scrollMarginTop: "110px" }}>
                  <div className="systems-layer-head">
                    <div className="kicker">{layer.kicker}</div>
                    <h2>{layer.title}</h2>
                    <p>{version.integrated && layer.key === "portfolio-operating" ? "PDS monitors the integrated ADAA USD Core and applies portfolio-level Adaptive risk control and currency management." : version.integrated && layer.key === "portfolio-architecture" ? `ADAA combines ${version.components.length === 8 ? "eight" : "seven"} complementary allocation strategies into the USD Core, including independent SlackQuant strategies MVAR and TFAA.` : layer.description}</p>
                  </div>

                  <div className="systems-family-stack">
                    {families.map((family) => {
                      const items = systemItems.filter((item) => item.systemGroup === family.key);
                      if (!items.length) return null;
                      const showFamilyHeading = families.length > 1;

                      return (
                        <section className={`systems-family systems-family-${family.key}`} key={family.key}>
                          {showFamilyHeading ? (
                            <div className="systems-family-head">
                              <div className="kicker">{family.kicker}</div>
                              <h3>{family.title}</h3>
                              <p>{family.description}</p>
                            </div>
                          ) : null}
                          <div className="research-list">
                            {items.map((item) => (
                              <SystemCard
                                key={item.slug}
                                item={
                                  dateLabels[item.slug] ? { ...item, dateLabel: dateLabels[item.slug] } : item
                                }
                              />
                            ))}
                          </div>
                        </section>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>

          <p className="systems-rollout-note">
            {version.integrated ? "TFAA and MVAR are also available as standalone strategies. Equity Alpha, AFI and Balanced Portfolio are independent portfolios, not ADAA or PDS constituents." : "These roles are not performance rankings or a claim that every strategy is currently used in ADAA or PDS. Multi-Asset Strategies, Equity Alpha Strategies, Fixed Income Strategies and Balanced Portfolios are peer investment domains; the Stress Lab supports analysis across portfolios."}
          </p>
        </div>
      </section>
    </main>
  );
}
