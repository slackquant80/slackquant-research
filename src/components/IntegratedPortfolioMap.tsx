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

export function IntegratedPortfolioMap({ components, compact = false }: { components?: CoreComponent[]; compact?: boolean }) {
  const active = components !== undefined;
  const roster = components ?? publishedDesignComponents;
  const groups = [
    { title: "Established allocation rules", entries: roster.filter(c => c.id !== "RAMA" && c.id !== "F2R") },
    { title: "SlackQuant strategies", entries: roster.filter(c => c.id === "RAMA" || c.id === "F2R") },
  ];
  const grid = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 240px), 1fr))", gap: "12px" };
  const pair = { display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "8px" };
  const arrow = <div aria-hidden="true" style={{ textAlign: "center", padding: "8px", fontSize: "20px" }}>↓</div>;
  if (compact) return (
    <figure className="system-role-card" style={{ margin: "20px 0", padding: "18px" }} aria-label="SlackQuant investment architecture" data-architecture-state={active ? "active" : "published-design"}>
      <div className="kicker">{active ? "Current multi-asset architecture" : "Published multi-asset design"}</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", margin: "12px 0", justifyContent: "center" }}>
        {roster.map(c => <div key={c.id} style={{ border: "1px solid var(--line)", padding: "8px 12px" }}><strong>{c.id === "RAMA" ? <Link href="/systems/tfaa/">TFAA</Link> : c.id === "F2R" ? <Link href="/systems/mvar/">MVAR</Link> : c.id}</strong></div>)}
      </div>
      {arrow}
      <div className="system-role-card" style={{ textAlign: "center", padding: "12px" }}><h3><Link href="/systems/adaa/">ADAA · Integrated USD Core</Link></h3><p>Decision-diversified allocation</p></div>
      {arrow}
      <div className="system-role-card" style={{ textAlign: "center", padding: "12px" }}><h3><Link href="/systems/pds/">Portfolio Decision System</Link></h3><p>Core · Reinforcement learning–assisted risk control · Dynamic FX</p></div>
      <figcaption style={{ marginTop: "12px", fontSize: "0.85rem" }}>{active ? "Current portfolio architecture." : "Published design; the operating dashboards still display the previous portfolio definition."} Equity Alpha is an independent equity strategy; the <Link href="/systems/scenario-stress-lab/">Stress Lab</Link> supports portfolio analysis.</figcaption>
    </figure>
  );
  return (
    <figure className="system-role-card" style={{ margin: "24px 0", padding: "16px", scrollMarginTop: "144px" }} aria-label="Integrated multi-asset portfolio structure" data-architecture-state={active ? "active" : "published-design"}>
      <div className="kicker">{active ? "Current portfolio architecture" : "Published portfolio design"}</div>
      <h3>Seven strategies, one portfolio</h3>
      {!active ? <p style={{ marginBottom: "14px" }}>The seven-strategy design is described in the revised ADAA research. The operating dashboards still display the previous portfolio definition until the new release is adopted.</p> : null}
      <div style={grid}>
        {groups.map(g => (
          <div key={g.title} className="system-role-card" style={{ minWidth: 0, padding: "12px" }}>
            <div className="kicker">{g.title}</div>
            <div style={{ display: "grid", gap: "8px", marginTop: "10px" }}>
              {g.entries.map(c => (
                <div key={c.id} style={{ display: "grid", gridTemplateColumns: "3.2rem minmax(0, 1fr)", gap: "8px", alignItems: "start", borderTop: "1px solid var(--line, #d5d9dc)", paddingTop: "8px" }}>
                  <strong>{c.system_url ? <Link href={c.id === "RAMA" ? "/systems/tfaa/" : c.id === "F2R" ? "/systems/mvar/" : c.system_url}>{c.id === "RAMA" ? "TFAA" : c.id === "F2R" ? "MVAR" : c.id}</Link> : c.id}</strong>
                  <span style={{ fontSize: "0.85rem", lineHeight: 1.45 }}>{c.id === "RAMA" ? "Threefold Asset Allocation" : c.id === "F2R" ? "Multi-View Asset Rotation" : c.name === c.id ? c.role : c.name}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      {arrow}
      <div className="system-role-card" style={{ textAlign: "center", padding: "14px" }}>
        <div className="kicker">Asset allocation</div>
        <h3><Link href="/systems/adaa/">ADAA · Integrated USD Core</Link></h3>
        <p>Combines complementary investment decisions into one diversified ETF portfolio.</p>
      </div>
      {arrow}
      <div className="system-role-card" style={{ padding: "12px" }}>
        <div className="kicker">Portfolio monitoring and implementation</div>
        <h3><Link href="/systems/pds/">Portfolio Decision System</Link></h3>
        <div style={pair}>
          <div className="system-role-card" style={{ minWidth: 0, padding: "10px" }}><strong>Core</strong><p>USD portfolio</p></div>
          <div className="system-role-card" style={{ minWidth: 0, padding: "10px" }}><strong>Adaptive</strong><p>USD portfolio with reinforcement learning–assisted risk control</p></div>
        </div>
        <div style={{ textAlign: "center", margin: "12px 0" }}>↓ Currency overlay on either portfolio ↓</div>
        <div style={pair}>
          <div className="system-role-card" style={{ minWidth: 0, padding: "10px" }}><strong>Core + Dynamic FX</strong><p>KRW portfolio</p></div>
          <div className="system-role-card" style={{ minWidth: 0, padding: "10px" }}><strong>Adaptive + Dynamic FX</strong><p>KRW portfolio</p></div>
        </div>
      </div>
      <figcaption style={{ marginTop: "12px", fontSize: "0.85rem" }}>The diagram shows how strategy decisions contribute to a common investment objective, not capital weights. MVAR and TFAA maintain separate standalone performance records; those are distinct from the results of the integrated portfolio.</figcaption>
    </figure>
  );
}
