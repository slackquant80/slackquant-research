import { adaaPublication, publicArtifactLabels } from "@/data/site";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArtifactLink } from "@/components/ArtifactLink";
import { CitationBox } from "@/components/CitationBox";
import { EvidenceFigure } from "@/components/EvidenceFigure";
import { MethodsUsed } from "@/components/MethodsUsed";
import { DecisionDiversificationDiagram } from "@/components/InvestmentDecisionDiagrams";
import { ResearchPaperHero } from "@/components/ResearchPaperHero";
import { getResearch } from "@/data/research";
import { adaaPublishedEvidence } from "@/data/systemEvidence";

export const metadata: Metadata = {
  title: "ADAA | Autonomous Dynamic Asset Allocation",
  description: "Research on decision diversification and robust strategy combination in dynamic asset allocation, with public evidence and replication links.",
  alternates: { canonical: "/research/adaa/" },
};

export default function AdaaPage() {
  const item = getResearch("adaa");
  if (!item) notFound();

  return (
    <main>
      <ResearchPaperHero item={item} />

      <div className="shell detail-layout">
        <aside className="toc">
          <strong>On this page</strong>
          <a href="#overview">Overview</a>
          <a href="#question">Research Question</a>
          <a href="#findings">Key Findings</a>
          <a href="#extension">Current Research Evidence</a>
          <a href="#evidence">Original-Study Evidence</a>
          <a href="#method">Methodology</a>
          <a href="#methods">Quantitative Methods</a>
          <a href="#repro">Reproducibility</a>
          <a href="#dashboards">Research &amp; Implementation</a>
          <a href="#citation">Citation</a>
        </aside>

        <div>
          <section className="prose-section" id="overview">
            <h2>ADAA · Decision Diversification</h2>
            <p className="lede">
              Autonomous Dynamic Asset Allocation (ADAA) is a portfolio design
              framework, not a single trading rule. It treats strategy selection as
              a source of uncertainty rather than assuming that one allocation rule
              can be identified as best in advance. Historical performance and risk
              still matter: do the strategies worth holding actually make different
              portfolio decisions?
            </p>
            <p className="body-copy">
              The framework compares several dynamic allocation sleeves by what
              they choose, when they change, and how strongly they move toward
              defensive exposure. The goal is to identify genuine differences
              in decision behavior and to evaluate whether combining those
              differences can reduce dependence on a single rule.
            </p>
            <div className="system-role-grid research-architecture-cards">
              <div className="system-role-card">
                <div className="kicker">Foundation Research</div>
                <h3>ADAA · Portfolio architecture</h3>
                <p>Decision diversification, robust allocation across complementary strategies, and disciplined systematic responses under strategy uncertainty.</p>
                <Link className="btn soft" href="/systems/adaa/">View System</Link>
              </div>
              <div className="system-role-card">
                <div className="kicker">Strategy Research</div>
                <h3>TFAA and MVAR</h3>
                <p><Link href="/research/tfaa/">TFAA</Link> introduces risk-based position sizing; <Link href="/research/mvar/">MVAR</Link> introduces forecast-ranked asset selection. Their standalone historical results do not establish their incremental contribution to ADAA.</p>
              </div>
              <div className="system-role-card">
                <div className="kicker">Portfolio operation</div>
                <h3>PDS · Portfolio Decision System</h3>
                <p>Portfolio-level monitoring, Adaptive risk control and currency management are separate from the allocation-framework research.</p>
                <Link className="btn soft" href="/systems/pds/">View System</Link>
              </div>
            </div>
          </section>

          <section className="prose-section" id="question">
            <h2>Research Question</h2>
            <div className="question">{item.researchQuestion}</div>
          </section>

          <section className="prose-section" id="findings">
            <h2>Key Findings</h2>
            <div className="finding-list">
              {item.findings.map((finding) => (
                <div className="finding" key={finding}>
                  <div>{finding}</div>
                </div>
              ))}
            </div>
          </section>

          <section className="prose-section" id="extension">
            <h2>Current Research Evidence · Strategy Extensions</h2>
            <p>
              The {adaaPublication.pages}-page December 2026 revision extends the original five-rule study to HAA, BAA, ADM, FAA, LAA, TFAA and MVAR, and separately examines the addition of Defense First. The comparison covers 110 monthly holding periods (May 2017–June 2026), net of 10 basis points per dollar bought or sold, with risk measured from daily portfolio values.
            </p>
            <div className="metrics">
              <div className="metric"><div className="value">20.3%</div><div className="label">HAA–TFAA mean target distance</div></div>
              <div className="metric"><div className="value">0.91</div><div className="label">HAA–TFAA monthly return correlation</div></div>
              <div className="metric"><div className="value">12.61%</div><div className="label">Illustrative seven-rule annualized return</div></div>
              <div className="metric"><div className="value">−13.67%</div><div className="label">Illustrative seven-rule daily maximum drawdown</div></div>
            </div>
            <p className="body-copy">The HAA–TFAA comparison illustrates why the study examines both allocations and returns. A monthly return correlation of 0.91 coexists with a mean target distance of 20.3%. The two measures describe different aspects of strategy behavior: realized co-movement and differences in portfolio decisions. Neither alone establishes the value of combining the strategies.</p>
            <p>
              Omitting MVAR lowers annualized return to 11.79% and reduces drawdown depth to 12.94%. At matched estimated risk, forecast-ranked selection improves annualized return by 0.15–0.19 percentage points against twelve-month momentum and 0.23–0.32 points against multiple-horizon momentum, but deepens drawdowns. The family-conditioned momentum control outperforms MVAR on both measures, but uses MVAR's own family allocations. The comparison illustrates trade-offs, not an independent out-of-sample advantage.
            </p>
            <p>LAA is the least tactical constituent. Removing it raises annualized one-way turnover from 242.0% to 318.5%, with a slightly lower Sharpe ratio, despite higher CAGR. These omission tests also redistribute capital; they do not establish isolated causal effects or optimal current weights.</p>
            <div className="evidence-note">
              Source: December 2026 working-paper revision, Section 10 and Tables 4A–4C. The illustrative portfolio uses 25% LAA and equal tactical weights; it is not the current operational allocation. The original-study archive does not cover this extension.
            </div>
            <h3 className="section-title">Defense First allocation sensitivity</h3>
            <p className="body-copy">In a separate seven-strategy reference portfolio, adding a 15% Defense First allocation raises annualized return from 11.47% to 11.71%, lowers annualized volatility by 0.44 percentage points and reduces daily maximum drawdown depth from 13.43% to 12.44%. LAA and MVAR remain fixed at 25% and 10%; the other five allocations decline proportionately.</p>
            <p className="body-copy">The 15% case loses less in 2022 (−6.82% versus −8.09%) but more in the fourth quarter of 2018 (−5.15% versus −4.26%). This is a historical allocation sensitivity, not the earlier equal-tactical-weight comparison or a guarantee of future downside protection.</p>
            <div className="evidence-note">Source: December 2026 working-paper revision, Tables 4D and C2. The Defense First supplement reports aggregate results rather than redistributing its daily portfolio paths.</div>
            <p><a href={item.links.replication} target="_blank" rel="noopener noreferrer">Download extension evidence ↗</a> · <Link href="/research/tfaa/">Read TFAA</Link> · <Link href="/research/mvar/">Read MVAR</Link> · <Link href="/systems/adaa/">Current ADAA system</Link></p>
          </section>

          <section className="prose-section" id="evidence">
            <h2>Original-Study Evidence</h2>
            <p>
              Selected summary statistics from the five-strategy historical simulation, June 2008–July 2026, as reported in Table 2A of the December revision.
            </p>
            <div className="metrics">
              {adaaPublishedEvidence.metrics.map(([value, label]) => (
                <div className="metric" key={label}>
                  <div className="value">{value}</div>
                  <div className="label">{label}</div>
                </div>
              ))}
            </div>
            <div className="evidence-note">
              The metrics use daily risk measures and 10 bp/side. The SPY/IEF 60/40 reference earns 8.41% with a daily maximum drawdown of −30.87%. HAA alone earns more than ADAA; the mean-return advantage over 60/40 is not statistically significant. The figures below are retained from the original published study and are distinct from the revised daily performance table. Neither describes the current operating mix.
            </div>

            {item.selectedEvidence?.length ? (
              <div className="selected-exhibits">
                <div className="selected-exhibits-head">
                  <div className="section-title">Selected Exhibits</div>
                  <p>
                    Three figures from the original five-strategy study summarize its evidence.
                    Click any figure to inspect the full-resolution public
                    research image.
                  </p>
                </div>

                <div className="evidence-figure-list">
                  {item.selectedEvidence.map((figure) => (
                    <EvidenceFigure key={figure.id} figure={figure} />
                  ))}
                </div>

                {item.links.researchDashboard ? (
                  <a
                    className="section-link strong-link evidence-dashboard-link"
                    href={item.links.researchDashboard}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Explore the original-study research dashboard &#8599;
                  </a>
                ) : null}
              </div>
            ) : null}
          </section>

          <section className="prose-section" id="method">
            <h2>Methodology</h2>
            <DecisionDiversificationDiagram />
            <div className="method-grid">
              <div className="method-card">
                <div className="num">01 · WHAT</div>
                <h3>Portfolio decisions</h3>
                <p>
                  Compare which exposures the rules choose and how far their
                  target weights differ.
                </p>
              </div>
              <div className="method-card">
                <div className="num">02 · WHEN</div>
                <h3>Decision clocks</h3>
                <p>
                  Measure whether different rules actually change their targets
                  at the same times.
                </p>
              </div>
              <div className="method-card">
                <div className="num">03 · HOW MUCH</div>
                <h3>Risk response</h3>
                <p>
                  Track the amount of defensive exposure and the scale of
                  allocation changes.
                </p>
              </div>
            </div>
          </section>

          <MethodsUsed researchSlug={item.slug} />

          <section className="prose-section" id="repro">
            <h2>Reproducibility</h2>
            <p>
              The public repository preserves versioned research materials. The current companion provides derived daily and annual performance evidence for the original five-strategy and broader seven-strategy studies, with selected currency-study summaries. It contains 104 daily portfolio paths and a 148-record performance index; some single-ETF and currency paths are not redistributed. The Defense First supplement adds aggregate allocation and cost sensitivities, stress comparisons and annual returns, without daily Defense First paths. It verifies portfolio arithmetic, not a full replay of trading decisions or raw market data. For the original five-strategy study, use its <a href="https://github.com/slackquant80/adaa-decision-diversification/releases/tag/v1.1.4" target="_blank" rel="noopener noreferrer">original replication package (v1.1.4)</a> and <a href="https://doi.org/10.5281/zenodo.22006841" target="_blank" rel="noopener noreferrer">original Zenodo archive</a>.
            </p>
            <div className="repro-links">
              {item.links.github ? (
                <div className="artifact">
                  <div className="type">Public code</div>
                  <h3>Replication Repository</h3>
                  <p>Research code and public reproducibility material.</p>
                  <a
                    href={item.links.github}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Open GitHub &#8599;
                  </a>
                </div>
              ) : null}

              {item.links.replication ? (
                <div className="artifact">
                  <div className="type">Replication</div>
                  <h3>Research Evidence Companion</h3>
                  <p>
                    Derived daily portfolio paths, annual returns, monthly evidence, Defense First aggregate sensitivity and verification scripts.
                  </p>
                  <a
                    href={item.links.replication}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Open release &#8599;
                  </a>
                </div>
              ) : null}

              {item.links.archivalRelease ? (
                <div className="artifact">
                  <div className="type">Archival record</div>
                  <h3>{publicArtifactLabels.archive}</h3>
                  <p>Versioned research evidence archive ({adaaPublication.version}), including the Defense First aggregate supplement. Earlier archives remain historical references.</p>
                  <a
                    href={item.links.archivalRelease}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {publicArtifactLabels.openArchive} &#8599;
                  </a>
                </div>
              ) : null}
            </div>
          </section>

          <section className="prose-section" id="dashboards">
            <h2>Research and Implementation</h2>
            <p>
              The <Link href="/systems/adaa/">ADAA System</Link> describes the current portfolio and the roles of <Link href="/systems/tfaa/">TFAA</Link> and <Link href="/systems/mvar/">MVAR</Link>. The historical evidence remains tied to the original five-strategy study, the seven-strategy extension or the separate Defense First sensitivity, as labeled.
            </p>

            <div className="dual">
              <div className="dual-card">
                <div className="kicker">Public research evidence</div>
                <h3>ADAA Research Evidence</h3>
                <p>
                  This page presents the current working paper, seven-strategy extension and Defense First sensitivity. The original research dashboard is retained as a historical archive.
                </p>
                <ArtifactLink href="#extension" primary>View Current Research Evidence</ArtifactLink>
              </div>

              <div className="dual-card operational">
                <div className="kicker">Implementation</div>
                <h3>ADAA Dashboard</h3>
                <p>
                  Current portfolio-monitoring views for the validated operating snapshot. Portfolio returns and targets remain separate from the historical research evidence.
                </p>
                {item.links.operationalDashboard ? (
                  <ArtifactLink
                    href={item.links.operationalDashboard}
                    dashboardApp
                    variant="inverse"
                  >
                    Open Dashboard ↗
                  </ArtifactLink>
                ) : null}
              </div>
            </div>

          </section>

          <section className="prose-section" id="citation">
            <h2>Citation</h2>
            <CitationBox item={item} />
          </section>
        </div>
      </div>
    </main>
  );
}
