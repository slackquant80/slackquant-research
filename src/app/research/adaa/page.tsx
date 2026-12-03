import { publicArtifactLabels } from "@/data/site";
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
            <div className="system-role-grid">
              <div className="system-role-card">
                <div className="kicker">Foundation Research</div>
                <h3>ADAA · Portfolio architecture</h3>
                <p>Decision diversification, robust allocation across complementary strategies, and disciplined systematic responses under strategy uncertainty.</p>
                <Link className="btn soft" href="/systems/adaa/">Explore the ADAA System</Link>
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
                <Link className="btn soft" href="/systems/pds/">View PDS</Link>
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
            <h2>Current Research Evidence · Seven-Strategy Extension</h2>
            <p>
              The 29-page revision dated 30 November 2026 extends the original five-rule study to HAA, BAA, ADM, FAA, LAA, TFAA and MVAR. The comparison covers 110 monthly holding periods (May 2017–June 2026), net of 25 basis points per dollar bought or sold.
            </p>
            <div className="metrics">
              <div className="metric"><div className="value">20.27%</div><div className="label">HAA–TFAA mean target distance</div></div>
              <div className="metric"><div className="value">0.91</div><div className="label">HAA–TFAA monthly return correlation</div></div>
              <div className="metric"><div className="value">11.81%</div><div className="label">Illustrative seven-rule annualized return</div></div>
              <div className="metric"><div className="value">−13.71%</div><div className="label">Illustrative seven-rule daily maximum drawdown</div></div>
            </div>
            <p>
              Omitting MVAR lowers annualized return to 10.91% and reduces drawdown depth to 12.97%. At matched estimated risk, forecast-ranked selection improves annualized return by 0.14–0.19 percentage points against twelve-month momentum and 0.24–0.33 points against multiple-horizon momentum, but deepens drawdowns. The family-conditioned momentum control outperforms MVAR on both measures, but uses MVAR's own family allocations. The comparison illustrates trade-offs, not an independent out-of-sample advantage.
            </p>
            <div className="evidence-note">
              Source: November 2026 working-paper revision, Section 10 and Tables 3A–3C. The illustrative portfolio uses 25% LAA and equal tactical weights; it is not the current operational allocation. The original-study archive does not cover this extension.
            </div>
            <p><a href={item.links.replication} target="_blank" rel="noopener noreferrer">Download extension evidence</a> · <Link href="/research/tfaa/">Read TFAA</Link> · <Link href="/research/mvar/">Read MVAR</Link> · <Link href="/systems/adaa/">Current ADAA system</Link></p>
          </section>

          <section className="prose-section" id="evidence">
            <h2>Original-Study Evidence</h2>
            <p>
              Selected summary statistics from the historical simulation
              reported in the original five-strategy study (v1.34, SSRN {item.ssrnId}).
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
              These statistics and figures describe the original research sample, not the current
              strategy mix or its performance. See the ADAA System for the current implementation.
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
              The public repository preserves versioned research materials. The current companion provides derived evidence for the seven-strategy extension, not full replication of the operating strategies or forecasting rules. For the original five-strategy study, use its <a href="https://github.com/slackquant80/adaa-decision-diversification/releases/tag/v1.1.4" target="_blank" rel="noopener noreferrer">original replication package (v1.1.4)</a> and <a href="https://doi.org/10.5281/zenodo.22006841" target="_blank" rel="noopener noreferrer">original Zenodo archive</a>.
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
                    Current seven-strategy derived evidence and verification script.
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
                  <p>Source snapshot accompanying the November 30 scientific revision, distinct from the downloadable evidence ZIP. The December 1 paper update corrected links only; the scientific results are unchanged.</p>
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
              This page is the Investment Research record aligned with the cited paper. The separate
              <Link href="/systems/adaa/"> ADAA System page</Link> explains the combined portfolio and the complementary roles of <Link href="/systems/tfaa/">TFAA</Link> and <Link href="/systems/mvar/">MVAR</Link>, and links
              back to this versioned research evidence.
            </p>

            <div className="boundary-note">
              <b>Research vs. operational system:</b> the findings on this page remain tied to
              the November 2026 revision and explicitly labeled original-study evidence. The current seven-strategy implementation and its validated data are updated independently of the paper.
              <Link href="/systems/adaa/"> Open the ADAA System →</Link>
            </div>

            <div className="dual">
              <div className="dual-card">
                <div className="kicker">Public research evidence</div>
                <h3>ADAA Research Evidence</h3>
                <p>
                  The current working paper and seven-strategy evidence are presented on this page. The original research dashboard is retained as a historical archive.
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

            <div className="boundary-note">
              <b>Version note:</b> research results on this page correspond to
              the original study or the November 2026 extension as labeled; operational releases may change independently.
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
