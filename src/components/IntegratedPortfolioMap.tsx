import Link from "next/link";
import type { CoreComponent } from "@/lib/liveSystemEvidence";

// Public research architecture, never a substitute for admitted portfolio data.
export const publishedDesignComponents: CoreComponent[] = [
  { id: "HAA", name: "HAA", origin: "Published-rule adaptation", role: "Momentum allocation with a defensive signal.", system_url: null },
  { id: "BAA", name: "BAA", origin: "Published-rule adaptation", role: "Momentum allocation and defensive transitions.", system_url: null },
  { id: "ADM", name: "ADM", origin: "Published-rule adaptation", role: "Relative and absolute momentum decisions.", system_url: null },
  { id: "FAA", name: "FAA", origin: "Published-rule adaptation", role: "Multi-factor asset selection.", system_url: null },
  { id: "LAA", name: "LAA", origin: "Published-rule adaptation", role: "Persistent strategic allocation with a limited tactical response.", system_url: null },
  { id: "RAMA", name: "Threefold Asset Allocation", origin: "Independent SlackQuant research", role: "Momentum selection and constrained minimum-variance sizing.", system_url: "/systems/tfaa/" },
  { id: "F2R", name: "Multi-View Asset Rotation", origin: "Independent SlackQuant research", role: "Forecast-ranked asset selection.", system_url: "/systems/mvar/" },
];

function displayId(id: string) {
  return id === "RAMA" ? "TFAA" : id === "F2R" ? "MVAR" : id === "DF_USDU" ? "DF" : id;
}

export function IntegratedPortfolioMap({ components, compact = false, showIndependent = false }: { components?: CoreComponent[]; compact?: boolean; showIndependent?: boolean }) {
  const active = components !== undefined;
  const roster = components ?? publishedDesignComponents;
  const groups = [
    { title: "Established allocation rules", entries: roster.filter(c => c.id !== "RAMA" && c.id !== "F2R") },
    { title: "SlackQuant strategies", entries: roster.filter(c => c.id === "RAMA" || c.id === "F2R") },
  ];
  return (
    <figure className={`allocation-map${compact ? " allocation-map-compact" : ""}`} aria-label="Integrated multi-asset portfolio structure" data-architecture-state={active ? "active" : "published-design"}>
      <figcaption className="allocation-map-heading">
        <div className="kicker">{active ? "Current portfolio architecture" : "Published portfolio design"}</div>
        <h3>{roster.length === 8 ? "Eight" : "Seven"} strategies, one USD Core</h3>
        {!active && <p>The operating dashboards still display the previous portfolio definition.</p>}
      </figcaption>
      <div className="allocation-map-flow">
        <div className="allocation-map-input">
          <div className="allocation-map-stage">01 · Allocation strategies</div>
          <div className="allocation-map-groups">
            {groups.map(g => (
              <div className="allocation-map-group" key={g.title}>
                <h4>{g.title}</h4>
                <ul>
                  {g.entries.map(c => (
                    <li key={c.id}>
                      <strong>{c.system_url ? <Link href={c.id === "RAMA" ? "/systems/tfaa/" : c.id === "F2R" ? "/systems/mvar/" : c.system_url}>{displayId(c.id)}</Link> : displayId(c.id)}</strong>
                      {!compact && <span>{c.id === "RAMA" ? "Threefold Asset Allocation" : c.id === "F2R" ? "Multi-View Asset Rotation" : c.name === c.id ? c.role : c.name}</span>}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="allocation-map-connector" aria-hidden="true" />
        <div className="allocation-map-core">
          <div className="allocation-map-stage">02 · Portfolio construction</div>
          <h4><Link href="/systems/adaa/">ADAA</Link></h4>
          <p>Integrated USD Core</p>
          {!compact && <small>Combines complementary allocation rules.</small>}
        </div>
        <div className="allocation-map-connector" aria-hidden="true" />
        <div className="allocation-map-pds">
          <div className="allocation-map-stage">03 · Portfolio management</div>
          <h4><Link href="/systems/pds/">Portfolio Decision System</Link></h4>
          <div className="allocation-map-variants">
            <div><strong>Core</strong><span>USD</span></div>
            <div><strong>Adaptive</strong><span>USD · Adaptive risk control</span></div>
            <div className="allocation-map-fx"><span>Dynamic FX overlay</span></div>
            <div><strong>Core + FX</strong><span>KRW proxy</span></div>
            <div><strong>Adaptive + FX</strong><span>KRW proxy</span></div>
          </div>
        </div>
      </div>
      <p className="allocation-map-note">TFAA and MVAR are also available as standalone portfolios. Adaptive and Dynamic FX operate at the portfolio level.</p>
      {showIndependent && <div className="sq-independent-map" aria-label="Independent equity, fixed income and balanced portfolio architecture">
        <div className="sq-independent-heading"><div className="kicker">Independent portfolio strategies</div><h3>Equity and fixed income</h3><p>Separate from the ADAA / PDS allocation chain.</p></div>
        <div className="sq-independent-flow">
          <div className="sq-independent-inputs">
            <div className="sq-independent-node"><div className="kicker">Global equity</div><h4><Link href="/systems/equity-alpha/">Equity Alpha</Link></h4><p>ACWI-benchmarked equity ETF selection using machine learning and allocation rules.</p><span>60% strategic budget</span></div>
            <div className="sq-independent-node"><div className="kicker">Fixed income</div><h4><Link href="/systems/afi/">Adaptive Fixed Income (AFI)</Link></h4><p>Tactical allocation, rule-based and machine learning-based bond ETF selection.</p><span>40% strategic budget</span></div>
          </div>
          <div className="sq-independent-arrow" aria-hidden="true">→</div>
          <div className="sq-independent-node sq-independent-output"><div className="kicker">Consolidated portfolio</div><h4><Link href="/systems/balanced-6040/">Balanced Portfolio</Link></h4><div className="sq-independent-bar" role="img" aria-label="60 percent equity, 40 percent fixed income"><span>60%</span><span>40%</span></div><p>ACWI / AGG benchmark · monthly decisions</p></div>
        </div>
        <div className="sq-independent-risk"><Link href="/systems/scenario-stress-lab/">Multi-Asset Scenario Stress Lab →</Link><span>Cross-portfolio risk and scenario analysis · not an allocation sleeve</span></div>
      </div>}
    </figure>
  );
}
