import type { Metadata } from "next";
import { DashboardPublicationFrame } from "@/components/DashboardPublicationFrame";
import { getLiveSystemEvidence, getPublishedCoreVersion } from "@/lib/liveSystemEvidence";
export const metadata: Metadata = {
  title: "ADAA Public Dashboard — SlackQuant",
  alternates: { canonical: "/systems/adaa/dashboard/" }
};
export default function AdaaDashboardPage() {
  const version = getPublishedCoreVersion();
  const evidence = getLiveSystemEvidence("adaa");
  return <DashboardPublicationFrame title="ADAA" href="/systems/adaa/" status={version.integrated ? "Integrated seven-strategy portfolio" : "Previous portfolio definition · revised design not yet adopted"} clocks={[
    {label:"Published portfolio",value:version.integrated ? "Integrated ADAA" : "Previous ADAA"},
    {label:"Completed performance through",value:evidence.completedThrough},
    ...(version.integrated ? [{label:"Market data through",value:version.lineage.market_through}] : [])
  ]}><iframe src="/assets/systems/adaa/index.html" title="ADAA Public Dashboard" loading="eager" referrerPolicy="no-referrer" /></DashboardPublicationFrame>;
}
