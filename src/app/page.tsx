import { sortResearch, researchDateKey, canonicalRepository } from "@/lib/researchPresentation";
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
import {blogPosts} from "@/lib/blog";
import {BlogList} from "@/components/BlogList";
import "./blog/blog.css";

export const metadata: Metadata = {
  title: { absolute: "SlackQuant Research | Systematic Investing and Quantitative Research" },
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
    ].map(canonicalRepository).filter((href): href is string => Boolean(href)),
  ).size;

  return (
    <main className="platform-home">
      <section className="hero">
        <div className="shell">
          <div className="eyebrow">Research platform</div>
          <h1>{site.tagline}</h1>
          <p className="hero-copy">
            Systematic investing, portfolio construction and computational finance, alongside research in economic forecasting, artificial intelligence and quantum computing.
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
          <p className="hero-copy">ADAA combines distinct multi-asset allocation decisions. Equity Alpha and AFI pursue equity and bond selection independently; Balanced Portfolio integrates their allocations at strategic 60:40 weights.</p>
          <IntegratedPortfolioMap compact components={version.integrated ? version.components : undefined} showIndependent />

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
                    View Research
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
                      View System
                    </Link>
                  ) : null}
                </div>
              </div>
              <aside className="feature-side">
                <div>
                  <div className="side-label">{investmentFeatured.investmentTrackLabel ?? investmentFeatured.streamLabel} · SSRN</div>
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

      {blogPosts.length ? <section className="section" aria-label="Latest research notes"><div className="shell"><div className="section-head"><div className="section-title">Latest research notes</div><Link className="section-link" href="/blog/">Visit the blog →</Link></div><BlogList posts={blogPosts.slice(0,3)}/></div></section> : null}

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
                      Open Dashboard ↗
                    </Link>
                    <Link className="btn inverse-soft" href="/systems/pds/">
                      View System
                    </Link>
                  </div>
                </div>
                <aside className="home-system-feature-meta">
                  <div>
                    <span>System role</span>
                    <strong>{featuredSystem.role}</strong>
                  </div>
                  <div>
                    <span>Availability</span>
                    <strong>{featuredSystem.status}</strong>
                  </div>
                  <div>
                    <span>Portfolio construction</span>
                    <strong>{version.integrated ? "ADAA-based allocation" : "Portfolio operating layer"}</strong>
                    <small>{version.integrated ? "USD Core, Adaptive risk control and Dynamic FX." : "The live Core uses the previous portfolio definition. The revised ADAA design is presented separately."}</small>
                  </div>
                </aside>
              </article>

              {supportingSystems.length ? (
                <div className="home-system-supporting" aria-label="Supporting SlackQuant systems">
                  {supportingSystems.map((system) => (
                    <article className={`home-system-mini ${system.systemGroup === "equity-alpha" ? "home-system-mini-equity-alpha" : ""}`} key={system.slug}>
                      <div className="kicker">{system.category}</div>
                      <h3>{system.title}</h3>
                      <p>{system.role}</p>
                      <div className="home-system-mini-links">
                        <Link href={canonicalStrategyRoute(`/systems/${system.slug}/`)}>View System →</Link>
                        {(system.links.publicDashboard ?? system.links.liveDashboard) && <a href={system.links.publicDashboard ?? system.links.liveDashboard} target="_blank" rel="noopener noreferrer" data-sq-dashboard-app={system.links.publicDashboard ? "true" : undefined}>Open Dashboard ↗</a>}
                      </div>
                    </article>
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
          </div>
          <div className="grid-2">
            <article className="stream">
              <div className="kicker">Methods library</div>
              <h3>Quantitative Methods</h3>
              <p>
                Statistical, econometric and machine-learning methods for forecasting and portfolio construction, with mathematical definitions, worked examples and implementation notes.
              </p>
              <a className="section-link strong-link" href={methodsRootHref}>
                Explore Quantitative Methods &#8594;
              </a>
            </article>
            <article className="stream">
              <div className="kicker">Quantum Lab</div>
              <h3>Quantum computing experiments</h3>
              <p>
                Reproducible NumPy and Qiskit experiments on statevectors, phase interference, tensor products and Bell states using ideal simulations.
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
              <div className="output-value" data-output-kind="research">{researchItems.length}</div>
              <div className="output-label">Research Papers</div>
            </div>
            <div className="output-metric">
              <div className="output-value" data-output-kind="systems">{systemItems.length}</div>
              <div className="output-label">Public Systems</div>
            </div>
            <div className="output-metric">
              <div className="output-value" data-output-kind="methods">{quantitativeMethods.length}</div>
              <div className="output-label">Methods Articles</div>
            </div>
            <div className="output-metric">
              <div className="output-value" data-output-kind="quantum">{quantumLabs.length}</div>
              <div className="output-label">Quantum Experiments</div>
            </div>
          </div>
          <p className="output-note">
            Research and system records link to {publicRepositoryCount} public repositories. Research counts include working papers hosted here; publication status appears below.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <div className="section-head">
            <div className="section-title">Research Papers</div>
            <Link className="section-link" href="/research/">Browse research by category &#8594;</Link>
          </div>
          <div className="release-list">
            {sortResearch(researchItems).map((item) => (
              <Link className="release release-link" data-research-slug={item.slug} data-research-date={researchDateKey(item.dateLabel)} href={canonicalStrategyRoute(`/research/${item.slug}/`)} key={item.slug}>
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
              Independent research
            </h2>
          </div>
          <div className="about-copy">
            <p>
              SlackQuant Research brings together investment research, quantitative methods and systematic portfolio design.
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
