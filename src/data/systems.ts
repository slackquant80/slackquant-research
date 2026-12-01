export type SystemGroupKey =
  | "portfolio-decision"
  | "portfolio-architecture"
  | "portfolio-strategy"
  | "equity-alpha"
  | "risk-scenario";

export type SystemItem = {
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  systemGroup: SystemGroupKey;
  prominence?: "flagship" | "standard";
  status: string;
  dateLabel: string;
  shortSummary: string;
  role: string;
  ssrnId?: string;
  evidenceLabel?: string;
  methodsKey?: string;
  links: {
    ssrn?: string;
    whitePaper?: string;
    liveDashboard?: string;
    publicDashboard?: string;
    fullManual?: string;
    deploymentRepository?: string;
    replicationRepository?: string;
    relatedResearch?: string;
    researchDashboard?: string;
    replication?: string;
    archivalRelease?: string;
  };
};

export const systemItems: SystemItem[] = [
  {
    slug: "pds",
    title: "Portfolio Decision System",
    subtitle: "Multi-Strategy Portfolio Integration, Adaptive Risk Control, and Dynamic FX",
    category: "Portfolio Operating System",
    systemGroup: "portfolio-decision",
    prominence: "flagship",
    status: "Public live",
    dateLabel: "Operational dashboard",
    shortSummary:
      "PDS brings together portfolio allocation, risk management and currency exposure. Adaptive combines a reinforcement-learning signal with a separate volatility check to adjust portfolio risk. Dynamic FX manages currency exposure. The dashboard shows target weights, risk and currency decisions, and performance.",
    role: "Portfolio Integration, Risk Control, and Monitoring",
    methodsKey: "pds-system",
    links: {
      publicDashboard: "/systems/pds/dashboard/",
    },
  },
  {
    slug: "adaa",
    title: "ADAA",
    subtitle: "Autonomous Dynamic Asset Allocation",
    category: "Portfolio Architecture",
    systemGroup: "portfolio-architecture",
    prominence: "standard",
    status: "Public live",
    dateLabel: "Monthly decision cycle",
    shortSummary:
      "ADAA is SlackQuant’s multi-asset portfolio architecture for long-term return and risk management. It combines complementary allocation decisions to reduce dependence on a single investment rule. Its current multi-asset implementation diversifies decision horizons, opportunity views, defensive responses, and persistence. The strategy pool can evolve when evidence supports a change. Effective targets, current drift and next decisions are shown separately; the System page identifies the current portfolio definition.",
    role: "Decision-Diversified Portfolio Architecture",
    ssrnId: "7251518",
    evidenceLabel: "Public Working Paper",
    methodsKey: "adaa-system",
    links: {
      ssrn: "https://papers.ssrn.com/sol3/papers.cfm?abstract_id=7251518",
      publicDashboard: "/systems/adaa/dashboard/",
      relatedResearch: "/research/adaa/",
      researchDashboard: "https://slackquant80.github.io/adaa-slackquant/",
      replicationRepository: "https://github.com/slackquant80/adaa-decision-diversification",
      replication: "https://github.com/slackquant80/adaa-decision-diversification/releases/tag/v1.2.0",
      archivalRelease: "https://zenodo.org/records/24677470",
    },
  },
  {
    slug: "f2r",
    title: "Multi-View Asset Rotation (MVAR)",
    subtitle: "A Forecast-Based Multi-Asset Investment Strategy",
    category: "Multi-Asset Strategy",
    systemGroup: "portfolio-strategy",
    prominence: "standard",
    status: "Public live",
    dateLabel: "Monthly decision cycle",
    shortSummary:
      "Multi-View Asset Rotation (MVAR) is a systematic multi-asset strategy combining conventional machine-learning forecasts and a time-series foundation model. Their views enter a common cross-asset ranking. MVAR offers a return-seeking complement to momentum selection within the broader ADAA framework.",
    role: "Forecast-Ranked Multi-Asset Portfolio Strategy",
    methodsKey: "f2r-system",
    ssrnId: "7770281",
    evidenceLabel: "Working Paper",
    links: {
      ssrn: "https://papers.ssrn.com/sol3/papers.cfm?abstract_id=7770281",
      publicDashboard: "/systems/mvar/dashboard/",
      deploymentRepository: "https://github.com/slackquant80/f2r-forecast-to-rank-allocation",
      relatedResearch: "/research/mvar/",
    },
  },

  {
    slug: "rama",
    title: "Threefold Asset Allocation (TFAA)",
    subtitle: "Momentum Selection and Constrained Minimum-Variance Allocation",
    category: "Multi-Asset Strategy",
    systemGroup: "portfolio-strategy",
    prominence: "standard",
    status: "Public live",
    dateLabel: "Monthly decision cycle",
    shortSummary: "Threefold Asset Allocation (TFAA) is a monthly multi-asset strategy that separates market exposure, asset selection, and portfolio sizing. TIP momentum determines offensive or defensive exposure, relative momentum ranks eligible ETFs, and constrained minimum-variance allocation determines offensive weights. The strategy contributes a distinct sizing decision to the broader ADAA framework. Its dashboard reports the standalone model portfolio.",
    role: "Three-Stage Momentum and Risk Allocation",
    methodsKey: "rama-system",
    ssrnId: "7757240",
    evidenceLabel: "Working Paper",
    links: {
      ssrn: "https://papers.ssrn.com/sol3/papers.cfm?abstract_id=7757240",
      relatedResearch: "/research/tfaa/",
      publicDashboard: "/systems/tfaa/dashboard/",
    },
  },
  {
    slug: "equity-alpha",
    title: "Equity Alpha",
    subtitle: "Benchmark-Aware Global Equity ETF Portfolio",
    category: "Equity Alpha Strategy",
    systemGroup: "equity-alpha",
    prominence: "standard",
    status: "Public live",
    dateLabel: "Monthly decision cycle",
    shortSummary:
      "A three-layer global equity strategy combining ML-based ETF selection, a distinct regional momentum allocation process, and a selective Theme / Sector / Style path. ETF-level decisions are merged into one final portfolio and evaluated against ACWI with daily-first performance and explicit active-risk measures.",
    role: "Benchmark-Aware Global Equity ETF Portfolio",
    methodsKey: "equity-alpha-system",
    ssrnId: "7622538",
    evidenceLabel: "Public Working Paper",
    links: {
      ssrn: "https://papers.ssrn.com/sol3/papers.cfm?abstract_id=7622538",
      relatedResearch: "/research/equity-alpha/",
      publicDashboard: "/dashboards/equity-alpha/",
    },
  },
  {
    slug: "scenario-stress-lab",
    title: "Multi-Asset Scenario Stress Lab",
    subtitle:
      "Evidence-Constrained Scenario Analysis for Portfolio Stress Decision Support",
    category: "Risk & Analytics System",
    systemGroup: "risk-scenario",
    prominence: "standard",
    status: "Public live",
    dateLabel: "Validated baseline v1 · On-demand analysis",
    shortSummary:
      "A human-in-the-loop multi-asset system for exploring portfolio behavior under plausible joint market stress. It organizes conditional scenarios into interpretable stress archetypes and revalues portfolios on a common scenario set, with a transparent historical comparator retained for context. Designed for portfolio stress decision support, not market timing or automated allocation.",
    role: "Scenario-Based Portfolio Stress Decision Support",
    ssrnId: "7354238",
    evidenceLabel: "Technical White Paper",
    methodsKey: "scenario-stress-lab",
    links: {
      ssrn: "https://papers.ssrn.com/sol3/papers.cfm?abstract_id=7354238",
      whitePaper:
        "/assets/systems/scenario-stress-lab/Multi_Asset_Scenario_Stress_Lab_Technical_White_Paper.pdf",
      liveDashboard: "https://multi-asset-scenario-stress-lab.streamlit.app",
      fullManual: "/assets/systems/scenario-stress-lab/Multi_Asset_Scenario_Stress_Lab_Full_Manual.pdf",
    },
  },
];

export const systemGroupDefinitions: Array<{
  key: SystemGroupKey;
  kicker: string;
  title: string;
  description: string;
}> = [
  {
    key: "portfolio-decision",
    kicker: "Portfolio operations",
    title: "Portfolio Operations",
    description:
      "Portfolio-level strategy review, integration, combined decisions, and ongoing monitoring.",
  },
  {
    key: "portfolio-architecture",
    kicker: "Portfolio construction",
    title: "Portfolio Architecture",
    description:
      "Strategy selection, decision diversification, and robust capital allocation across complementary investment rules.",
  },
  {
    key: "portfolio-strategy",
    kicker: "Multi-asset family",
    title: "Multi-Asset Strategies",
    description:
      "Cross-asset strategy engines that generate portfolio allocations under their own decision rules, timing conventions, and research processes.",
  },
  {
    key: "equity-alpha",
    kicker: "Equity alpha family",
    title: "Equity Alpha Strategies",
    description:
      "Benchmark-aware equity strategies that select and allocate within the global equity ETF opportunity set, with explicit benchmark-relative portfolio evaluation.",
  },
  {
    key: "risk-scenario",
    kicker: "Risk analysis",
    title: "Risk & Scenario Analysis",
    description:
      "Decision-support systems for analyzing portfolio risk, stress structure, and scenario behavior without acting as portfolio strategies.",
  },
];

export const systemLayerDefinitions: Array<{
  key: "portfolio-operating" | "portfolio-architecture" | "investment-strategy" | "risk-analytics";
  kicker: string;
  title: string;
  description: string;
  groupKeys: SystemGroupKey[];
}> = [
  {
    key: "portfolio-operating",
    kicker: "Portfolio operating layer",
    title: "Portfolio Operations",
    description:
      "PDS manages the portfolio allocation, risk and currency exposure. The system overview explains the current Core composition.",
    groupKeys: ["portfolio-decision"],
  },
  {
    key: "portfolio-architecture",
    kicker: "Portfolio architecture layer",
    title: "Portfolio Architecture",
    description:
      "ADAA provides the decision-diversified framework for selecting, weighting, and combining complementary allocation rules. Its current portfolio is one implementation of this architecture.",
    groupKeys: ["portfolio-architecture"],
  },
  {
    key: "investment-strategy",
    kicker: "Investment strategy layer",
    title: "Investment Strategies",
    description:
      "Independent strategy engines generate investable decisions. They are grouped by opportunity domain so multi-asset allocation and benchmark-relative equity alpha remain conceptually distinct without being treated as different operating layers.",
    groupKeys: ["portfolio-strategy", "equity-alpha"],
  },
  {
    key: "risk-analytics",
    kicker: "Risk & analytics layer",
    title: "Risk & Scenario Analysis",
    description:
      "Analytical systems support portfolio diagnosis, scenario analysis, and stress interpretation without acting as standalone allocation strategies.",
    groupKeys: ["risk-scenario"],
  },
];

// Public route names are separate from stable strategy identifiers.
export function canonicalStrategyRoute(href: string): string {
  const routes: Record<string, string> = {
    "/systems/rama/dashboard/": "/systems/tfaa/dashboard/",
    "/systems/f2r/dashboard/": "/systems/mvar/dashboard/",
    "/systems/rama/": "/systems/tfaa/",
    "/systems/f2r/": "/systems/mvar/",
    "/research/rama/": "/research/tfaa/",
  };
  return routes[href] ?? href;
}

export function getSystem(slug: string) {
  return systemItems.find((item) => item.slug === slug);
}

export function getRelatedSystem(researchSlug: string) {
  return systemItems.find((item) => item.links.relatedResearch === canonicalStrategyRoute(`/research/${researchSlug}/`));
}

export function getFirstPartyDashboardPaths() {
  return systemItems.flatMap((item) => {
    const href = item.links.publicDashboard;
    return href && /^\/(?!\/)[^?#]+\/$/.test(href) ? [href] : [];
  });
}
