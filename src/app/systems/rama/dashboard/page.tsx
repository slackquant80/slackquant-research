import type { Metadata } from "next";
import { DashboardPublicationFrame } from "@/components/DashboardPublicationFrame";
import { PortfolioDisplayReader } from "@/components/PortfolioDisplayReader";
import { getRamaEvidence } from "@/lib/ramaEvidence";
export const metadata: Metadata = {
  title: "TFAA Public Dashboard — SlackQuant",
  alternates: { canonical: "/systems/tfaa/dashboard/" }
};
export default function RamaDashboardPage() {
  const e = getRamaEvidence();
  return <DashboardPublicationFrame title="TFAA" href="/systems/tfaa/" status={e.targetReady ? "Target ready · awaiting execution" : "Effective model portfolio"} clocks={[
    {label:"Latest finalized signal",value:e.latestSignal},
    {label:"Effective signal",value:e.signal},
    {label:e.targetReady ? "Scheduled execution" : "Effective execution",value:e.targetReady ? e.readyExecution ?? "Pending" : e.effectiveExecution},
    {label:"Market data through",value:e.through},
    {label:"Completed calendar performance",value:e.completedThrough}
  ]} performanceNote="Current MTD: prior month-end close to the latest valid mark. Current YTD: prior year-end close to the latest valid valuation, including current MTD when available. Completed performance excludes the unfinished month."><PortfolioDisplayReader kind="tfaa" src="/assets/systems/rama/index.html" title="TFAA Public Dashboard" through={e.through} completedThrough={e.completedThrough} ready={e.targetReady} /></DashboardPublicationFrame>;
}
