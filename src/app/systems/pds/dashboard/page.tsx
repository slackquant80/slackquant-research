import type { Metadata } from "next";
import { PdsDashboardReader } from "@/components/PdsDashboardReader";
import { DashboardPublicationFrame } from "@/components/DashboardPublicationFrame";
import { pdsCanonicalSummary } from "@/data/pdsCanonicalSummary";
import { getPublishedCoreVersion } from "@/lib/liveSystemEvidence";

export const metadata: Metadata = {
  title: "PDS Public Dashboard — Portfolio Decision System",
  description: "Public model portfolio dashboard for SlackQuant's Portfolio Decision System.",
  alternates: { canonical: "/systems/pds/dashboard/" },
};

export default function PdsDashboardPage() {
  // Replaced with the validated canonical-mirror SHA during the governed PDS publish pipeline.
  const dashboardVersion = "b384e4d7ff5d29bf";

  const version = getPublishedCoreVersion();
  const state = pdsCanonicalSummary;
  return (
    <DashboardPublicationFrame title="PDS" href="/systems/pds/" status={version.integrated ? "Integrated ADAA model Core" : "Previous Core · revised design not yet adopted"} clocks={[
      {label:"Effective signal month",value:state.officialSignal},
      {label:"Market data through",value:state.markThrough},
      {label:"Completed performance",value:state.completedThrough},
      {label:"Execution close",value:state.executionClose},
      {label:"Holding month",value:state.holdingMonth}
    ]}><PdsDashboardReader
      src={`/assets/systems/pds/Portfolio_Decision_System_Public.html?v=${encodeURIComponent(dashboardVersion)}`}
      title="Portfolio Decision System Public Dashboard"
    /></DashboardPublicationFrame>
  );
}
