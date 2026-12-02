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
  return id === "RAMA" ? "TFAA" : id === "F2R" ? "MVAR" : id;
}

export function IntegratedPortfolioMap({ components, compact = false }: { components?: CoreComponent[]; compact?: boolean }) {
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
        <h3>Seven strategies, one USD Core</h3>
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
          {!compact && <small>Combines complementary allocation decisions into one diversified ETF portfolio.</small>}
        </div>
        <div className="allocation-map-connector" aria-hidden="true" />
        <div className="allocation-map-pds">
          <div className="allocation-map-stage">03 · Portfolio monitoring</div>
          <h4><Link href="/systems/pds/">Portfolio Decision System</Link></h4>
          <div className="allocation-map-variants">
            <div><strong>Core</strong><span>USD</span></div>
            <div><strong>Adaptive</strong><span>USD · RL-assisted risk control</span></div>
            <div className="allocation-map-fx"><span>Dynamic FX overlay</span></div>
            <div><strong>Core + FX</strong><span>KRW proxy</span></div>
            <div><strong>Adaptive + FX</strong><span>KRW proxy</span></div>
          </div>
        </div>
      </div>
      <p className="allocation-map-note">{compact ? <>Equity Alpha is a separate equity strategy. The <Link href="/systems/scenario-stress-lab/">Stress Lab</Link> supports portfolio analysis.</> : "The diagram shows the relationship between investment decisions and portfolio controls, not capital weights. TFAA and MVAR also maintain separate standalone performance records."}</p>
    </figure>
  );
}
