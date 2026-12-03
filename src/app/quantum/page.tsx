import type { Metadata } from "next";
import Link from "next/link";
import { quantumLabs } from "@/data/quantum";

export const metadata: Metadata = {
  title: "Quantum Lab",
  description: "Four reproducible experiments in quantum states, interference, tensor products and entanglement, combining analytic calculations with ideal Qiskit simulations.",
  alternates: { canonical: "/quantum/" },
};

export default function QuantumLandingPage() {
  return (
    <main className="q-root">
      <section className="q-hero">
        <div className="shell q-hero-grid">
          <div>
            <div className="q-overline">SlackQuant / Quantum Lab</div>
            <h1>Quantum Lab<span className="q-period">.</span></h1>
            <p className="q-tagline">From amplitudes to entanglement.</p>
            <p className="q-lede">
              Four experiments in the mathematics of quantum computing, from single-qubit states to entanglement. Each compares analytic predictions with ideal Qiskit circuit simulations.
            </p>
            <div className="q-actions">
              <Link className="q-button q-button-dark" href="/quantum/quantum-states/">Start with QL-001 <span aria-hidden="true">↗</span></Link>
              <a className="q-text-link" href="#experiments">Explore the sequence ↓</a>
            </div>
          </div>
          <aside className="q-hero-diagram" aria-label="Four foundations experiments">
            <div className="q-diagram-eyebrow">FOUNDATIONS / SERIES 01</div>
            <div className="q-diagram-node"><b>01</b><span>State</span><strong>|ψ⟩</strong></div>
            <div className="q-diagram-join" aria-hidden="true">↓</div>
            <div className="q-diagram-node"><b>02</b><span>Transform</span><strong>H · P(φ)</strong></div>
            <div className="q-diagram-join" aria-hidden="true">↓</div>
            <div className="q-diagram-node"><b>03</b><span>Compose</span><strong>⊗</strong></div>
            <div className="q-diagram-join" aria-hidden="true">↓</div>
            <div className="q-diagram-node q-diagram-last"><b>04</b><span>Entangle</span><strong>|Φ⁺⟩</strong></div>
            <div className="q-diagram-foot">Ideal simulation · No QPU required</div>
          </aside>
        </div>
      </section>

      <section className="q-section" id="experiments">
        <div className="shell">
          <div className="q-section-heading">
            <div>
              <span className="q-overline">01 — 04 / Completed foundations</span>
              <h2>Quantum computing foundations</h2>
            </div>
            <p>Four experiments, with calculations and circuit implementations.</p>
          </div>
          <div className="q-lab-list">
            {quantumLabs.map((lab) => (
              <Link className="q-lab-row" href={"/quantum/" + lab.slug + "/"} key={lab.id}>
                <div className="q-lab-number">{lab.id}</div>
                <div className="q-lab-body">
                  <h3>{lab.title}</h3>
                  <p>{lab.subtitle}</p>
                </div>
                <div className="q-lab-status">Analytic + Qiskit verified</div>
                <span className="q-lab-arrow" aria-hidden="true">↗</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="q-section q-section-tinted">
        <div className="shell q-two-column">
          <div>
            <span className="q-overline">What verification means</span>
            <h2>Verification and limitations</h2>
          </div>
          <div>
            <p className="q-body">Analytic NumPy calculations agree with independently constructed Qiskit ideal-statevector circuits for the reported amplitudes and probabilities.</p>
            <p className="q-body">These ideal simulations do not establish performance on quantum hardware, robustness to device noise, computational advantage, or financial predictive value. NumPy finite-shot counts are classical samples from theoretical probabilities.</p>
            <div className="q-small-meta">SOURCE: independently written educational examples · VERIFIED: 2026-10-25 · SCOPE: ideal simulation</div>
          </div>
        </div>
      </section>

      <section className="q-section">
        <div className="shell q-two-column">
          <div>
            <span className="q-overline">Research direction</span>
            <h2>Quantum learning and financial applications</h2>
          </div>
          <div>
            <p className="q-body">Future work will examine quantum representations and learning algorithms on financial tasks, using matched classical benchmarks to assess their empirical value.</p>
            <div className="q-next-block">
              <strong>Planned topic</strong>
              <span>Density matrices and partial trace</span>
              <small>Not yet published</small>
            </div>
            <Link className="q-text-link" href="/research/">Explore existing SlackQuant research ↗</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
