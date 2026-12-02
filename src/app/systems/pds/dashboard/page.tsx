import type { Metadata } from "next";
import { DashboardPublicationFrame } from "@/components/DashboardPublicationFrame";
import { pdsCanonicalSummary } from "@/data/pdsCanonicalSummary";
import { getPublishedCoreVersion } from "@/lib/liveSystemEvidence";

export const metadata: Metadata = {
  title: "PDS Public Dashboard — Portfolio Decision System",
  description: "Validated public operational dashboard for SlackQuant's Portfolio Decision System.",
  alternates: { canonical: "/systems/pds/dashboard/" },
};

export default function PdsDashboardPage() {
  // Replaced with the validated canonical-mirror SHA during the governed PDS publish pipeline.
  const dashboardVersion = "89f63984275428d3";

  const version = getPublishedCoreVersion();
  const state = pdsCanonicalSummary;
  return (
    <DashboardPublicationFrame title="PDS" href="/systems/pds/" status={version.integrated ? "Integrated ADAA Core" : "Previous Core · revised design not yet adopted"} clocks={[
      {label:"Effective signal month",value:state.officialSignal},
      {label:"Market data through",value:state.markThrough},
      {label:"Completed performance",value:state.completedThrough},
      {label:"Execution close",value:state.executionClose},
      {label:"Holding month",value:state.holdingMonth}
    ]}><iframe
      src={`/assets/systems/pds/Portfolio_Decision_System_Public.html?v=${encodeURIComponent(dashboardVersion)}`}
      title="Portfolio Decision System Public Dashboard"
    /></DashboardPublicationFrame>
  );
}
