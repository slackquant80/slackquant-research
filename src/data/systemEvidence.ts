export const adaaPublishedEvidence = {
  sourceLabel: "December 2026 working paper · Table 2A · daily risk measures · net 10 bp/side",
  metrics: [
    ["10.22%", "ADAA practitioner net CAGR"],
    ["10.10%", "Annualized daily volatility"],
    ["0.89", "Daily BIL-excess Sharpe"],
    ["−13.82%", "Daily maximum drawdown"],
  ] as const,
  boundary:
    "Historical five-strategy simulation, June 2008–July 2026. These results are not a live track record or an evaluation of the current implementation.",
} as const;

export const f2rPublishedEvidence = {
  sourceLabel: "Public model-adoption study · retrospective historical research evidence",
  signalWindow: "112 historical signal dates · March 2017 → June 2026",
  performancePath: "Research performance path · May 1, 2017 → August 3, 2026",
  metrics: [
    ["17.13%", "Selected hybrid CAGR"],
    ["0.987", "Selected hybrid Sharpe"],
    ["58 / 112", "Changed Top-4 months vs. incumbent"],
    ["+2.53pp", "Rank vs. standardized integration CAGR difference"],
  ] as const,
  comparisonRows: [
    ["Incumbent four-model ensemble", "14.92%", "0.891", "Conventional reference"],
    ["Chronos-2 standalone", "15.49%", "0.962", "Different forecast model, same portfolio interface"],
    ["Three-model + Chronos-2 hybrid", "17.13%", "0.987", "Selected historical research configuration"],
  ] as const,
  boundary:
    "These retrospective comparisons belong to the model-adoption study, not the current MVAR performance record. The study does not specify the complete MVAR investment rules. See the MVAR dashboard for current targets and historical model returns.",
} as const;
