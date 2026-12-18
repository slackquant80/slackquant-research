// Published display clocks: one presentation rule, independent source dates.
import fs from "node:fs";
import path from "node:path";
import { systemItems, getSystem, canonicalStrategyRoute } from "@/data/systems";
import { pdsCanonicalSummary } from "@/data/pdsCanonicalSummary";
import { getAdaaPublishedDates, getLiveSystemEvidence } from "@/lib/liveSystemEvidence";
import { getEquityAlphaEvidence } from "@/lib/equityAlphaEvidence";
import { getRamaEvidence } from "@/lib/ramaEvidence";
import { getAfiEvidence } from "@/lib/afiEvidence";
import { getBalancedEvidence } from "@/lib/balancedPublicEvidence";
import { getLiveStressEvidence } from "@/lib/liveStressEvidence";
export type DisplayClock = { role: "completed" | "market" | "scenario"; label: string; value: string };
export const clockLabels = { completed: "Completed through", market: "Market data through", scenario: "Scenario data through" } as const;
function readPublishedMarketDates() {
  let mvar = "Unavailable", equity = "Unavailable";
  try {
    const state = JSON.parse(fs.readFileSync(path.join(process.cwd(), "public/data/systems/f2r/public_state.json"), "utf8"));
    const dates = [state.completed_performance?.support_end,
      state.live_state?.current_mtd?.available ? state.live_state.current_mtd.as_of_date : null,
      state.live_state?.preview?.available ? state.live_state.preview.market_cutoff_date : null];
    mvar = dates.filter((v): v is string => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v)).sort().at(-1) ?? mvar;
  } catch { /* Missing presentation metadata must not block a financial refresh. */ }
  try {
    const raw = fs.readFileSync(path.join(process.cwd(), "public/dashboards/equity-alpha/data/live_overlay.js"), "utf8");
    const match = raw.match(/^\s*window\.EA_LIVE_OVERLAY\s*=\s*(\{[\s\S]*\})\s*;\s*$/);
    const mark = match && JSON.parse(match[1]).meta?.marketDataThrough;
    if (typeof mark === "string" && /^\d{4}-\d{2}-\d{2}$/.test(mark)) equity = mark;
  } catch { /* Display the unavailable date explicitly. */ }
  return {mvar, equity};
}
function clock(role: DisplayClock["role"], value: string): DisplayClock {
  if (value !== "Unavailable" && (!/^\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(Date.parse(value)) || new Date(value).toISOString().slice(0,10) !== value)) throw new Error("Invalid published display date: " + role + " " + value);
  return {role,label:clockLabels[role],value};
}
function completedAndMarket(completed: string, market: string): DisplayClock[] {
  return [clock("completed",completed),clock("market",market)];
}
const sources: Record<string, () => DisplayClock[]> = {
  pds: () => completedAndMarket(pdsCanonicalSummary.completedThrough,pdsCanonicalSummary.markThrough),
  adaa: () => completedAndMarket(getLiveSystemEvidence("adaa").completedThrough,getAdaaPublishedDates().market),
  f2r: () => completedAndMarket(getLiveSystemEvidence("f2r").completedThrough,readPublishedMarketDates().mvar),
  rama: () => {const e=getRamaEvidence();return completedAndMarket(e.completedThrough,e.through);},
  "equity-alpha": () => completedAndMarket(getEquityAlphaEvidence().supportEnd,readPublishedMarketDates().equity),
  afi: () => {const e=getAfiEvidence();return completedAndMarket(e.completedThrough,e.through);},
  // Historical comparison ends at the last completed month. Current model
  // valuations use a separate wealth base; never splice the two series.
  "balanced-6040": () => {const e=getBalancedEvidence();return completedAndMarket(e.historical.dates.at(-1)!,e.portfolio.through);},
  "scenario-stress-lab": () => [clock("scenario",getLiveStressEvidence().dataAsOf)],
};
export function getSystemPresentation(slug: string) {
  const item=getSystem(slug);
  if(!item || !sources[slug])throw new Error("Missing system presentation contract: "+slug);
  return {slug,route:canonicalStrategyRoute(`/systems/${slug}/`),status:item.status,clocks:sources[slug]()};
}
export function assertSystemPresentationCoverage() {
  const registered=systemItems.map(item=>item.slug).sort();
  if(new Set(registered).size!==registered.length || registered.join("|")!==Object.keys(sources).sort().join("|"))throw new Error("System registry/display-clock coverage mismatch");
}
