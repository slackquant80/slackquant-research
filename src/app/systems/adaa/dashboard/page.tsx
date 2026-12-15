import type { Metadata } from "next";
import { DashboardPublicationFrame } from "@/components/DashboardPublicationFrame";
import { PortfolioDisplayReader } from "@/components/PortfolioDisplayReader";
import { getAdaaPublishedDates, getLiveSystemEvidence, getPublishedCoreVersion } from "@/lib/liveSystemEvidence";
export const metadata: Metadata = {
  title: "ADAA Public Dashboard — SlackQuant",
  alternates: { canonical: "/systems/adaa/dashboard/" }
};
export default function AdaaDashboardPage() {
  const version = getPublishedCoreVersion();
  const evidence = getLiveSystemEvidence("adaa");
  const dates = getAdaaPublishedDates();
  return <DashboardPublicationFrame title="ADAA" href="/systems/adaa/" status={version.integrated ? `Integrated ${version.components.length}-strategy model portfolio` : "Previous portfolio definition · revised design not yet adopted"} clocks={[
    {label:"Published portfolio",value:version.integrated ? "Integrated ADAA" : "Previous ADAA"},
    {label:"Completed performance through",value:evidence.completedThrough},
    {label:"Market data through",value:dates.market},
    {label:"Effective signal",value:dates.signal},
    {label:"Execution close",value:dates.execution}
  ]}><PortfolioDisplayReader kind="adaa" src="/assets/systems/adaa/index.html" title="ADAA Public Dashboard" /></DashboardPublicationFrame>;
}
