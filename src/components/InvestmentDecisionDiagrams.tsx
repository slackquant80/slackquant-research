import Link from "next/link";
import type { ReactNode } from "react";


function Node({ title, children, output = false }: { title: string; children: ReactNode; output?: boolean }) {
  return <div className={`decision-node${output ? " decision-node-output" : ""}`}><strong>{title}</strong><p>{children}</p></div>;
}
function Down() {
  return <div aria-hidden="true" className="decision-connector" />;
}
export function StrategyDecisionDiagram({ kind, historical = false }: { kind: "momentum" | "forecast"; historical?: boolean }) {
  return <figure className="decision-diagram" aria-label={kind === "momentum" ? "Momentum allocation decision process" : "Forecast-ranked allocation process"}>
    <figcaption><div className="kicker">{historical ? "Research design" : "Investment process"}</div><h3>{kind === "momentum" ? "When, what and how much" : "Multiple forecasts, one allocation"}</h3></figcaption>
    {kind === "momentum" ? <>
      <Node title="When · TIP canary">Is the canary momentum positive?</Node><Down />
      <div className="decision-branches">
        <div className="decision-branch"><div className="decision-branch-label">Positive · Offensive</div><Node title="What · Relative momentum">Select the highest-ranked eligible ETFs.</Node><Down /><Node title="How much · Minimum variance">Estimate risk and allocate within position limits.</Node></div>
        <div className="decision-branch decision-branch-defensive"><div className="decision-branch-label">Non-positive · Defensive</div><Node title="Defensive allocation">{historical ? "Hold IEF or BIL, whichever has stronger momentum; ties go to BIL." : "Favor the Treasury allocation with stronger momentum."}</Node></div>
      </div>
      <Down /><Node title="Monthly portfolio" output>One target allocation, with exposure determined by the canary.</Node>
    </> : <>
      <div className="decision-columns"><Node title="Supervised machine learning">Ridge · Elastic Net · XGBoost</Node><Node title="Time-series foundation model">Chronos-2 · zero-shot inference</Node></div>
      <Down /><Node title="Cross-asset ranks">Convert forecasts into comparable relative rankings.</Node>
      <Down /><Node title="Rank consensus">Combine the forecasting views into a single ordering.</Node>
      <Down /><Node title="Monthly portfolio" output>{historical ? "Select the four highest-ranked assets with equal target weights in the study." : "Form an equally weighted portfolio of the four highest-ranked ETFs."}</Node>
    </>}
    <p className="decision-caption">{historical ? "This diagram describes the study design, not a later portfolio implementation." : "The strategy forms a target at the monthly decision point; market returns determine subsequent weight drift."}</p>
  </figure>;
}
export function AllocationFrameworkContext({ kind, integrated, historical = false }: { kind: "momentum" | "forecast"; integrated?: boolean; historical?: boolean }) {
  return <aside className="system-role-card decision-context" aria-label="Decision diversification context">
    <div className="kicker">Portfolio perspective</div><h3>Beyond a single strategy</h3>
    <p>{kind === "momentum" ? "Momentum and risk-based sizing offer a distinct approach to asset allocation." : "Forecast-ranked allocation offers a different perspective from rule-based momentum and persistent allocation."} No single approach can be expected to work best in every market environment.</p>
    <p>{historical ? "The standalone research can inform a broader portfolio architecture; the results on this page do not measure contributions to the current ADAA portfolio." : integrated ? "Within ADAA, these decisions are combined with complementary allocation strategies in pursuit of competitive long-term returns and disciplined risk management. Their value depends on their effect on the combined portfolio, not simply on how different they are." : "ADAA provides a framework for combining complementary allocation decisions. The ADAA System page describes its current implementation."}</p>
    <div className="actions"><Link className="btn soft" href="/systems/adaa/">View System</Link><Link className="btn soft" href="/research/adaa/">View Research</Link></div>
  </aside>;
}
export function DecisionDiversificationDiagram() {
  return <figure className="decision-diagram" aria-label="Decision diversification research framework">
    <figcaption><div className="kicker">Research framework</div><h3>Diversify the decisions, not just the assets</h3></figcaption>
    <div className="decision-columns"><Node title="What">Asset selection and allocation differences</Node><Node title="When">Timing and frequency of target changes</Node><Node title="How much">Defensive exposure and allocation changes</Node></div>
    <Down /><Node title="Complementary allocation decisions">Evaluate whether strategies contribute distinct decisions.</Node>
    <Down /><Node title="Portfolio architecture" output>Seek attractive net return and risk trade-offs without relying on a single historically best rule.</Node>
    <p className="decision-caption">Conceptual framework of the paper. See the <Link href="/systems/adaa/">ADAA System</Link> for the current implementation.</p>
  </figure>;
}
