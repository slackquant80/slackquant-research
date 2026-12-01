import type { ReactNode } from "react";

type Clock = { label: string; value: string };
// The presentation shell does not mutate the independently approved iframe artifact.
export function DashboardPublicationFrame({ title, href, status, clocks, children }: {
  title: string; href: string; status: string; clocks: Clock[]; children: ReactNode;
}) {
  return <div className="sq-publication-frame">
    <header className="sq-publication-head">
      <div className="sq-publication-title"><a href={href}>← {title} system</a><span>{status}</span></div>
      <div className="sq-publication-clocks" aria-label="Publication and portfolio dates">
        {clocks.map(c => <div key={c.label}><small>{c.label}</small><strong>{c.value}</strong></div>)}
      </div>
    </header>
    <div className="sq-publication-body">{children}</div>
  </div>;
}
