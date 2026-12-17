import type { ReactNode } from "react";

type Clock = { label: string; value: string };
const relatedResources: Record<string, { href: string; label: string }> = {
  "/systems/adaa/": { href: "/research/adaa/", label: "Foundation research" },
  "/systems/tfaa/": { href: "/research/tfaa/", label: "Strategy research" },
  "/systems/afi/": { href: "/research/afi/", label: "Strategy research" },
  "/systems/pds/": { href: "/resources/systems/pds/PDS_System_Documentation_v3.0.pdf", label: "System documentation (PDF)" },
};
// The presentation shell does not mutate the independently approved iframe artifact.
export function DashboardPublicationFrame({ title, href, status, clocks, performanceNote, children }: {
  title: string; href: string; status: string; clocks: Clock[]; performanceNote?: string; children: ReactNode;
}) {
  const resource = relatedResources[href];
  return <div className="sq-publication-frame">
    <header className="sq-publication-head">
      <div className="sq-publication-title"><nav aria-label="Related resources" style={{ display: "flex", flexWrap: "wrap", gap: "4px 16px" }}><a href={href}>← {title} system</a>{resource && <a href={resource.href}>{resource.label}</a>}</nav><span>{status}</span></div>
      <div className="sq-publication-clocks" aria-label="Publication and portfolio dates">
        {clocks.map(c => <div key={c.label}><small>{c.label}</small><strong>{c.value}</strong></div>)}
      </div>
      {performanceNote && <p style={{margin:"6px 0 0",fontSize:"0.78rem",lineHeight:1.45,color:"#52657a"}}>{performanceNote}</p>}
    </header>
    <div className="sq-publication-body">{children}</div>
  </div>;
}
