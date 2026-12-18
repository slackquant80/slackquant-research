import { sortResearch } from "@/lib/researchPresentation";
import type { Metadata } from "next";
import Link from "next/link";
import { ResearchCard } from "@/components/ResearchCard";
import { researchItems } from "@/data/research";
import { methodsRootHref } from "@/lib/methodsHref";

export const metadata: Metadata = {
  title: "Research",
  description: "Working papers and academic studies in systematic investing, economics, forecasting, financial data science and computational methods.",
  alternates: { canonical: "/research/" },
};

export default function ResearchPage() {
  const investmentResearch = sortResearch(researchItems.filter((item) => item.stream === "investment"));
  const academicResearch = sortResearch(researchItems.filter((item) => item.stream === "academic"));

  return (
    <main className="platform-catalog">
      <section className="index-hero">
        <div className="shell">
          <div className="eyebrow">Research</div>
          <h1>Investment research and computational finance.</h1>
          <p className="hero-copy">
            Working papers and academic studies on systematic investing, economics, forecasting and computational methods.
          </p>
          <nav className="actions" aria-label="Research categories">
            <a className="btn soft" href="#investment-foundation-heading">Foundation Research</a>
            <a className="btn soft" href="#investment-empirical-heading">Empirical Research</a>
            <a className="btn soft" href="#investment-strategy-heading">Strategy Research</a>
            <a className="btn soft" href="#academic-research-heading">Academic Research</a>
          </nav>
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <section className="research-stream-group" aria-labelledby="investment-research-heading">
            <div className="research-stream-head">
              <div className="kicker">Research stream 01</div>
              <h2 id="investment-research-heading">Investment Research Series</h2>
              <p>
                Asset allocation, investment decisions and portfolio construction.
              </p>
              <p>
                <Link href="/research/adaa/">Autonomous Dynamic Asset Allocation (ADAA)</Link> develops the principle of decision diversification. The strategy papers examine multi-asset allocation, global equity ETF selection and active fixed income, including strategies that operate independently of ADAA.
                <Link href="/systems/adaa/"> Explore the ADAA portfolio</Link>.
              </p>
            </div>
            {([
              ["foundation", "Foundation Research", "Investment principles, persistent market properties, and portfolio design frameworks."],
              ["empirical", "Empirical Research", "Evidence on investment decisions, robustness, and economic trade-offs."],
              ["strategy", "Strategy Research", "Independent investment strategies, their rules, and historical evaluation."],
            ] as const).map(([track, title, description]) => {
              const items = investmentResearch.filter((item) => item.investmentTrack === track);
              if (!items.length) return null;
              return (
                <section className="research-stream-group" key={track} aria-labelledby={`investment-${track}-heading`}>
                  <div className="research-stream-head">
                    <h3 id={`investment-${track}-heading`}>{title}</h3>
                    <p>{description}</p>
                  </div>
                  <div className="research-list">
                    {items.map((item) => <ResearchCard key={item.slug} item={item} />)}
                  </div>
                </section>
              );
            })}
          </section>

          <section className="research-stream-group" aria-labelledby="academic-research-heading">
            <div className="research-stream-head">
              <div className="kicker">Research stream 02</div>
              <h2 id="academic-research-heading">Academic Research</h2>
              <p>
                Studies in economics, macroeconomic forecasting, financial data science and artificial intelligence.
              </p>
            </div>
            <div className="research-list">
              {academicResearch.map((item) => (
                <ResearchCard key={item.slug} item={item} />
              ))}
            </div>
          </section>

          <article className="stream quantitative-methods-card" aria-labelledby="quantitative-methods-heading">
            <div className="kicker">Methods library</div>
            <h3 id="quantitative-methods-heading">Quantitative Methods</h3>
            <p>
              Statistical, econometric, portfolio and machine-learning methods, with mathematical foundations, implementation examples and methodological limitations.
            </p>
            <a className="section-link strong-link" href={methodsRootHref}>
              Explore Quantitative Methods &#8594;
            </a>
          </article>
          <article className="stream quantitative-methods-card" aria-labelledby="quantum-lab-heading">
            <div className="kicker">Computational experiments</div>
            <h3 id="quantum-lab-heading">Quantum Lab</h3>
            <p>
              Reproducible experiments in quantum computing and quantum information, with analytic predictions and ideal circuit simulations.
            </p>
            <Link className="section-link strong-link" href="/quantum/">
              Explore Quantum Lab &#8594;
            </Link>
          </article>
        </div>
      </section>
    </main>
  );
}

