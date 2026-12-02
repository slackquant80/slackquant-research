import type { Metadata } from "next";
import { SystemCard } from "@/components/SystemCard";
import { IntegratedPortfolioMap } from "@/components/IntegratedPortfolioMap";
import { systemGroupDefinitions, systemItems, systemLayerDefinitions } from "@/data/systems";
import { pdsCanonicalSummary } from "@/data/pdsCanonicalSummary";
import { getLiveSystemEvidence, getPublishedCoreVersion } from "@/lib/liveSystemEvidence";
import { getEquityAlphaEvidence } from "@/lib/equityAlphaEvidence";
import { getRamaEvidence } from "@/lib/ramaEvidence";

export const metadata: Metadata = {
  title: "Systems",
  description:
    "Operational investment systems from SlackQuant, organized into portfolio operations, portfolio architecture, investment strategies, and risk & scenario analysis.",
  alternates: { canonical: "/systems/" },
};

function formatPdsPublicDate(isoDate: string) {
  const [year, month, day] = isoDate.split("-").map(Number);
  if (!year || !month || !day) return isoDate;
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

export default function SystemsPage() {
  // Only a published-data cutoff is release-bound; descriptions and layouts remain static.
  // Every system owns its own clock: a refresh never re-dates another system.
  const version = getPublishedCoreVersion();
  const publishedThrough: Record<string, string> = {
    pds: pdsCanonicalSummary.completedThrough,
    adaa: getLiveSystemEvidence("adaa").completedThrough,
    f2r: getLiveSystemEvidence("f2r").completedThrough,
    rama: getRamaEvidence().completedThrough,
    "equity-alpha": getEquityAlphaEvidence().supportEnd,
  };
  return (
    <main>
      <section className="index-hero systems-index-hero">
        <div className="shell">
          <div className="eyebrow">Systems</div>
          <h1>From investment decisions to portfolio implementation.</h1>
          <p className="hero-copy">
            Explore portfolio operations, allocation architecture, independent multi-asset and equity strategies, and stress analysis.
            Each system has a distinct role and its own data and performance dates.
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
            <h2>Clear roles. Distinct strategy domains.</h2>
            <p>
              Investment strategies generate allocations. ADAA combines complementary multi-asset decisions, PDS manages portfolio-level risk and currency exposure, and the Stress Lab examines portfolio behavior under joint market stress.
            </p>
          </div>

          <IntegratedPortfolioMap components={version.integrated ? version.components : undefined} />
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
                    <p>{version.integrated && layer.key === "portfolio-operating" ? "PDS monitors the integrated ADAA USD Core and applies portfolio-level Adaptive risk control and currency management." : version.integrated && layer.key === "portfolio-architecture" ? "ADAA combines seven complementary allocation strategies into the USD Core, including independent SlackQuant strategies MVAR and TFAA." : layer.description}</p>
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
                                  item.slug === "pds" && pdsCanonicalSummary.markThrough
                                    ? {
                                        ...item,
                                        dateLabel: `Completed through ${pdsCanonicalSummary.completedThrough} · Market data through ${formatPdsPublicDate(pdsCanonicalSummary.markThrough)}`,
                                      }
                                    : publishedThrough[item.slug]
                                    ? { ...item, dateLabel: `Completed through ${publishedThrough[item.slug]}` }
                                    : item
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
            {version.integrated ? "MVAR and TFAA are constituents of ADAA and retain their standalone systems. Equity Alpha and the Stress Lab have separate investment and analytical roles." : "These roles are not performance rankings or a claim that every strategy is currently used in ADAA or PDS. Multi-Asset Strategies and Equity Alpha Strategies are peer investment domains; the Stress Lab supports analysis across portfolios."}
          </p>
        </div>
      </section>
    </main>
  );
}
