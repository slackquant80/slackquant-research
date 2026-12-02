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
    systemDocumentation?: string;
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
      "PDS turns strategy allocations into portfolio decisions. Adaptive adjusts risk using reinforcement learning and a separate volatility check; Dynamic FX manages currency exposure. Monitor targets, risk decisions and net model performance.",
    role: "Portfolio Integration, Risk Control, and Monitoring",
    methodsKey: "pds-system",
    links: {
      publicDashboard: "/systems/pds/dashboard/",
      systemDocumentation: "/resources/systems/pds/PDS_System_Documentation_v2.0.pdf",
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
      "ADAA diversifies investment decisions across horizons, asset-selection rules and defensive responses. Its architecture combines complementary strategies for long-term return and disciplined risk management. The System page distinguishes the published design from the active portfolio.",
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
      "MVAR combines conventional machine learning and a time-series foundation model into a common asset ranking. Four equally weighted ETFs express the resulting forecast consensus, providing a return-seeking complement to momentum within ADAA’s revised design.",
    role: "Forecast-Ranked Multi-Asset Portfolio Strategy",
    methodsKey: "f2r-system",
    ssrnId: "7770281",
    evidenceLabel: "Working Paper",
    links: {
      ssrn: "https://papers.ssrn.com/sol3/papers.cfm?abstract_id=7770281",
      publicDashboard: "/systems/mvar/dashboard/",
      systemDocumentation: "/resources/systems/f2r/MVAR_System_Documentation_v3.0.pdf",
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
    shortSummary: "TFAA separates three decisions: when to take risk, which assets to own and how much to allocate. TIP momentum controls exposure, relative momentum selects assets, and constrained minimum variance sizes offensive positions.",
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
      "Explore portfolio losses under joint market stress. Compare conditional scenarios with historical resampling, identify dominant stress families and test alternative allocations on the same scenarios. A decision-support tool, not a market-timing signal.",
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
      "Independent strategies generate ETF allocations across asset classes or seek excess returns within global equities.",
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
