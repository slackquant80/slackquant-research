import type { Metadata } from "next";
import { SystemCard } from "@/components/SystemCard";
import { IntegratedPortfolioMap } from "@/components/IntegratedPortfolioMap";
import { systemGroupDefinitions, systemItems, systemLayerDefinitions } from "@/data/systems";
import { getPublishedCoreVersion } from "@/lib/liveSystemEvidence";
import { assertSystemPresentationCoverage } from "@/lib/systemPresentation";

export const metadata: Metadata = {
  title: "Systems",
  description:
    "Operational investment systems from SlackQuant, organized into portfolio operations, portfolio architecture, investment strategies, and risk & scenario analysis.",
  alternates: { canonical: "/systems/" },
};

export default function SystemsPage() {
  assertSystemPresentationCoverage();
  const version = getPublishedCoreVersion();
  return (
    <main className="platform-catalog">
      <section className="index-hero systems-index-hero">
        <div className="shell">
          <div className="eyebrow">Systems</div>
          <h1>Investment strategies and portfolio systems.</h1>
          <p className="hero-copy">
            Systematic multi-asset, equity and fixed income strategies, balanced portfolios, portfolio risk and currency management, and scenario analysis. Explore the model portfolios, their investment frameworks and related research.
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
                                item={item}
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
