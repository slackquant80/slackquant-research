import { SystemMeta } from "@/components/SystemMeta";
import Link from "next/link";
import { canonicalStrategyRoute, type SystemItem } from "@/data/systems";

function evidenceLinkLabel(item: SystemItem) {
  if (item.evidenceLabel === "Public Working Paper" || item.evidenceLabel === "Working Paper") return "Working Paper (SSRN) ↗";
  if (item.evidenceLabel === "Technical White Paper") return "Technical White Paper (SSRN) ↗";
  return "SSRN ↗";
}

export function SystemCard({ item }: { item: SystemItem }) {
  const dashboardHref = item.links.publicDashboard ?? item.links.liveDashboard;
  const dashboardIsFirstPartyApp = Boolean(item.links.publicDashboard);

  return (
    <article data-system-slug={item.slug} className={`system-card ${item.prominence === "flagship" ? "system-card-flagship" : ""} ${item.systemGroup === "equity-alpha" ? "system-card-equity-alpha" : ""}`}>
      <div className="card-kicker-row">
        <div className="kicker">SlackQuant Systems</div>
        <span className="track-chip">{item.category}</span>
      </div>
      <h2>{item.title}</h2>
      <p className="card-subtitle">{item.subtitle}</p>
      <p>{item.shortSummary}</p>
      <SystemMeta slug={item.slug} variant="card" />
      <div className="card-action-row">
        <Link className="section-link strong-link" href={canonicalStrategyRoute(`/systems/${item.slug}/`)}>
          View System →
        </Link>
        <div className="card-artifact-links" aria-label={`${item.title} public artifacts`}>
          {dashboardHref ? (
            <a
              className="strong-link"
              href={dashboardHref}
              target="_blank"
              rel="noopener noreferrer"
              data-sq-dashboard-app={dashboardIsFirstPartyApp ? "true" : undefined}
            >
              Open Dashboard ↗
            </a>
          ) : null}
          {item.links.relatedResearch ? (
            <Link href={item.links.relatedResearch}>View Research →</Link>
          ) : null}
          {item.links.relatedSystems?.map(link => (
            <Link key={link.href} href={link.href}>{link.label} →</Link>
          ))}
          {item.links.ssrn ? (
            <a href={item.links.ssrn} target="_blank" rel="noopener noreferrer">
              {evidenceLinkLabel(item)}
            </a>
          ) : null}
          {item.links.systemDocumentation ? (
            <a href={item.links.systemDocumentation} target="_blank" rel="noopener noreferrer">System Documentation (PDF) ↗</a>
          ) : null}
          {item.links.fullManual ? (
            <a href={item.links.fullManual} target="_blank" rel="noopener noreferrer">Full Manual (KR) ↗</a>
          ) : null}
          {item.links.whitePaper && !item.links.ssrn ? <a href={item.links.whitePaper} target="_blank" rel="noopener noreferrer">White Paper PDF ↗</a> : null}
        </div>
      </div>
    </article>
  );
}
