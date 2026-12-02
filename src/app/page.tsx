import type { Metadata } from "next";
import Link from "next/link";
import { researchItems } from "@/data/research";
import { quantitativeMethods } from "@/data/methods";
import { quantumLabs } from "@/data/quantum";
import { site } from "@/data/site";
import { canonicalStrategyRoute, getRelatedSystem, systemItems } from "@/data/systems";
import { methodsRootHref } from "@/lib/methodsHref";
import { IntegratedPortfolioMap } from "@/components/IntegratedPortfolioMap";
import { getPublishedCoreVersion } from "@/lib/liveSystemEvidence";

export const metadata: Metadata = {
  title: "SlackQuant Research",
  description:
    site.description,
  alternates: { canonical: "/" },
};

export default function HomePage() {
  const version = getPublishedCoreVersion();
  const investmentFeatured =
    researchItems.find((item) => item.stream === "investment" && item.featured) ??
    researchItems.find((item) => item.stream === "investment") ??
    researchItems[0];
  const relatedFeaturedSystem = getRelatedSystem(investmentFeatured.slug);
  const featuredSystem =
    systemItems.find((item) => item.prominence === "flagship") ?? systemItems[0];
  const supportingSystems = systemItems.filter(
    (item) => item.slug !== featuredSystem?.slug,
  );
  const publicRepositoryCount = new Set(
    [
      ...researchItems.map((item) => item.links.github),
      ...systemItems.map((item) => item.links.deploymentRepository),
      ...systemItems.map((item) => item.links.replicationRepository),
    ].filter((href): href is string => Boolean(href)),
  ).size;

  return (
    <main>
      <section className="hero">
        <div className="shell">
          <div className="eyebrow">Research platform</div>
          <h1>{site.tagline}</h1>
          <p className="hero-copy">
            Explore investment research and model portfolios for systematic investing, alongside academic work in economic forecasting, financial AI and quantum computing.
          </p>
          <div className="actions">
            <Link className="btn primary" href="/research/">
              Explore Research
            </Link>
            <Link className="btn soft" href="/systems/">
              Explore Systems
            </Link>
            <a className="btn soft" href={methodsRootHref}>
              Quantitative Methods
            </a>
            <Link className="btn soft" href="/quantum/">
              Quantum Lab
            </Link>
          </div>
        </div>
      </section>

      <section className="section" aria-label="SlackQuant investment philosophy">
        <div className="shell">
          <div className="kicker">Investment philosophy</div>
          <h2>Diversify the decisions, not just the assets.</h2>
          <p className="hero-copy">ADAA combines complementary investment rules: what to own, when to take risk and how much to allocate. The objective is long-term return with disciplined risk management, without depending on a single decision rule.</p>
          <IntegratedPortfolioMap compact components={version.integrated ? version.components : undefined} />
          <div className="system-role-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 260px), 1fr))" }}>
            <div className="system-role-card"><div className="kicker">Multi-asset investing</div><h3>ADAA</h3><p>{version.integrated ? "Seven constituent strategies form one integrated USD portfolio. PDS monitors the resulting portfolios and applies risk and currency controls." : "Seven complementary strategies define the revised research architecture. The live dashboard still reports the previous portfolio definition."}</p><Link className="btn soft" href="/systems/adaa/">Explore ADAA</Link></div>
            <div className="system-role-card"><div className="kicker">Equity investing</div><h3>Equity Alpha</h3><p>A separate global equity strategy designed to generate benchmark-relative excess returns.</p><Link className="btn soft" href="/systems/equity-alpha/">Explore Equity Alpha</Link></div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <div className="section-head">
            <div className="section-title">Featured Research</div>
            <Link className="section-link" href="/research/">
              View all research &#8594;
            </Link>
          </div>

          <div className="featured-stack">
            <article className="feature-card">
              <div className="feature-copy">
                <div className="kicker">{investmentFeatured.streamLabel}</div>
                <h2 className="feature-title">{investmentFeatured.title}</h2>
                {investmentFeatured.subtitle ? (
                  <p className="card-subtitle">{investmentFeatured.subtitle}</p>
                ) : null}
                <p className="feature-text">{investmentFeatured.shortSummary}</p>
                <div className="actions">
                  <Link className="btn primary" href={canonicalStrategyRoute(`/research/${investmentFeatured.slug}/`)}>
                    Read Research
                  </Link>
                  {investmentFeatured.links.ssrn ? (
                    <a
                      className="btn soft"
                      href={investmentFeatured.links.ssrn}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Working Paper (SSRN) ↗
                    </a>
                  ) : null}
                  {relatedFeaturedSystem ? (
                    <Link className="btn soft" href={canonicalStrategyRoute(`/systems/${relatedFeaturedSystem.slug}/`)}>
                      Related System
                    </Link>
                  ) : null}
                </div>
              </div>
              <aside className="feature-side">
                <div>
                  <div className="side-label">{investmentFeatured.investmentTrackLabel ?? investmentFeatured.streamLabel}</div>
                  <div className="side-number">
                    {investmentFeatured.ssrnId ?? investmentFeatured.publicVersion}
                  </div>
                  <div className="side-note">
                    {investmentFeatured.status}{" · "}{investmentFeatured.dateLabel}
                  </div>
                </div>
                <div>
                  <div className="side-label">Research question</div>
                  <div className="side-note">
                    {investmentFeatured.researchQuestion}
                  </div>
                </div>
              </aside>
            </article>
          </div>
        </div>
      </section>

      <section className="section home-systems-section">
        <div className="shell">
          <div className="section-head">
            <div className="section-title">Featured System</div>
            <Link className="section-link" href="/systems/">
              Explore all systems &#8594;
            </Link>
          </div>

          {featuredSystem ? (
            <>
              <article className="home-system-feature">
                <div className="home-system-feature-copy">
                  <div className="kicker">Portfolio monitoring and implementation</div>
                  <h2>{featuredSystem.title}</h2>
                  <div className="home-system-feature-subtitle">{featuredSystem.subtitle}</div>
                  <p>{featuredSystem.shortSummary}</p>
                  <div className="actions">
                    <Link
                      className="btn primary"
                      href="/systems/pds/dashboard/"
                      target="_blank"
                      rel="noopener noreferrer"
                      data-sq-dashboard-app="true"
                    >
                      Open PDS Dashboard ↗
                    </Link>
                    <Link className="btn inverse-soft" href="/systems/pds/">
                      View System Architecture
                    </Link>
                  </div>
                </div>
                <aside className="home-system-feature-meta">
                  <div>
                    <span>System role</span>
                    <strong>{featuredSystem.role}</strong>
                  </div>
                  <div>
                    <span>Public state</span>
                    <strong>{featuredSystem.status}</strong>
                  </div>
                  <div>
                    <span>Architecture</span>
                    <strong>{version.integrated ? "ADAA-based portfolio monitoring" : "Portfolio operating layer"}</strong>
                    <small>{version.integrated ? "Integrated USD Core, Adaptive risk control and Dynamic FX." : "The live Core uses the previous portfolio definition. The revised ADAA design is presented separately."}</small>
                  </div>
                </aside>
              </article>

              {supportingSystems.length ? (
                <div className="home-system-supporting" aria-label="Supporting SlackQuant systems">
                  {supportingSystems.map((system) => (
                    <Link className={`home-system-mini ${system.systemGroup === "equity-alpha" ? "home-system-mini-equity-alpha" : ""}`} href={canonicalStrategyRoute(`/systems/${system.slug}/`)} key={system.slug}>
                      <div className="kicker">{system.category}</div>
                      <h3>{system.title}</h3>
                      <p>{system.role}</p>
                      <span>{system.status.startsWith("Public live") ? "Public live" : system.status} &#8594;</span>
                    </Link>
                  ))}
                </div>
              ) : null}
            </>
          ) : null}
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <div className="section-head">
            <div className="section-title">Research Streams</div>
          </div>
          <div className="grid-2">
            <article className="stream">
              <div className="kicker">01</div>
              <h3>Investment Research Series</h3>
              <p>
                Practitioner-oriented research on systematic investing, asset
                allocation, portfolio decision design, robustness, and implementation.
              </p>
              <Link className="section-link" href="/research/#investment-research-heading">
                Explore Investment Research &#8594;
              </Link>
            </article>
            <article className="stream">
              <div className="kicker">02</div>
              <h3>Academic Research</h3>
              <p>
                Academic and technical research across forecasting, financial
                data science, AI/ML, and empirical methodology.
              </p>
              <Link className="section-link" href="/research/#academic-research-heading">
                Explore Academic Research &#8594;
              </Link>
            </article>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <div className="section-head">
            <div className="section-title">Methods &amp; Experiments</div>
            <a className="section-link" href={methodsRootHref}>
              Open methods library &#8594;
            </a>
          </div>
          <div className="grid-2">
            <article className="stream">
              <div className="kicker">Methods library</div>
              <h3>Understand the methods behind the research and systems.</h3>
              <p>
                A practical library of statistical, econometric, portfolio, time-series,
                data-design, and model-evaluation methods used across SlackQuant
                research and systems. Each article connects intuition, formal definitions,
                implementation, common failure modes, and reproducible examples.
              </p>
              <a className="section-link strong-link" href={methodsRootHref}>
                Explore Quantitative Methods &#8594;
              </a>
            </article>
            <article className="stream">
              <div className="kicker">Quantum Lab</div>
              <h3>Explore the foundations of quantum computing.</h3>
              <p>
                The first four experiments connect statevectors, phase interference,
                tensor products, and Bell states to reproducible NumPy and Qiskit
                calculations. The lab develops the foundations for further quantum
                information and machine-learning research; current results are ideal simulations.
              </p>
              <Link className="section-link strong-link" href="/quantum/">
                Explore Quantum Lab &#8594;
              </Link>
            </article>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <div className="section-head">
            <div className="section-title">Public Output</div>
          </div>
          <div className="output-metrics" aria-label="Current SlackQuant public output">
            <div className="output-metric">
              <div className="output-value">{researchItems.length}</div>
              <div className="output-label">Research Papers</div>
            </div>
            <div className="output-metric">
              <div className="output-value">{systemItems.length}</div>
              <div className="output-label">Public Systems</div>
            </div>
            <div className="output-metric">
              <div className="output-value">{quantitativeMethods.length}</div>
              <div className="output-label">Methods Articles</div>
            </div>
            <div className="output-metric">
              <div className="output-value">{quantumLabs.length}</div>
              <div className="output-label">Quantum Experiments</div>
            </div>
          </div>
          <p className="output-note">
            Counts reflect the current public catalog across Research, Systems, Quantitative Methods, and Quantum Lab. The research and system records link to {publicRepositoryCount} distinct public repositories.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <div className="section-head">
            <div className="section-title">Research Papers &amp; Working Papers</div>
            <Link className="section-link" href="/research/">Browse research by category &#8594;</Link>
          </div>
          <div className="release-list">
            {[...researchItems].reverse().map((item) => (
              <Link className="release release-link" href={canonicalStrategyRoute(`/research/${item.slug}/`)} key={item.slug}>
                <div className="date">{item.dateLabel}</div>
                <div>
                  <strong>{item.title}</strong>
                  <br />
                  <span className="meta">
                    {item.status}
                    {item.ssrnId ? (
                      <> &middot; SSRN {item.ssrnId}</>
                    ) : null}
                  </span>
                </div>
                <div className="meta">{item.streamLabel}</div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="shell about-grid">
          <div>
            <div className="section-title identity-label">About</div>
            <h2>
              One research platform.
              <br />
              Clear roles.
            </h2>
          </div>
          <div className="about-copy">
            <p>
              SlackQuant Research connects investment and academic research with
              computational methods, experiments, and operational systems. Published
              evidence, educational material, and current model portfolios serve distinct purposes.
            </p>
            <div className="researcher-line">
              <span className="researcher-prefix">Research by</span>
              <strong>{site.researcher.displayName}</strong>
            </div>
            <Link className="section-link about-link" href="/about/">
              About SlackQuant Research &#8594;
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
