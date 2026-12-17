import { adaaPublication } from "./site";

export const mvarSystemDocumentation = {
  href: "/resources/systems/f2r/MVAR_System_Documentation_v3.1.pdf",
  title: "System Documentation (v3.1)",
} as const;

export type SystemGroupKey =
  | "portfolio-decision"
  | "portfolio-architecture"
  | "portfolio-strategy"
  | "equity-alpha"
  | "fixed-income"
  | "balanced-portfolio"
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
    relatedSystems?: { href: string; label: string }[];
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
      "PDS integrates strategy allocations and manages portfolio risk and currency exposure. Adaptive combines reinforcement learning with volatility control; Dynamic FX adjusts currency exposure.",
    role: "Portfolio Integration, Risk Control, and Monitoring",
    methodsKey: "pds-system",
    links: {
      publicDashboard: "/systems/pds/dashboard/",
      systemDocumentation: "/resources/systems/pds/PDS_System_Documentation_v3.0.pdf",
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
      "ADAA combines complementary allocation strategies across investment horizons, asset-selection rules and defensive signals to diversify the sources of portfolio risk and return.",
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
      replication: adaaPublication.replication,
      archivalRelease: adaaPublication.archivalRelease,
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
      "MVAR uses rank-based forecast combination to integrate return forecasts from supervised models and a time-series foundation model. The portfolio holds four equally weighted ETFs, complementing momentum-based allocation within ADAA.",
    role: "Forecast-Ranked Multi-Asset Portfolio Strategy",
    methodsKey: "f2r-system",
    ssrnId: "7770281",
    evidenceLabel: "Working Paper",
    links: {
      ssrn: "https://papers.ssrn.com/sol3/papers.cfm?abstract_id=7770281",
      publicDashboard: "/systems/mvar/dashboard/",
      systemDocumentation: mvarSystemDocumentation.href,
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
      "A global equity ETF portfolio combining cross-sectional return-rank prediction, regional momentum and selective theme, sector and style exposure. The consolidated portfolio is evaluated against ACWI.",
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
    slug: "afi",
    title: "Adaptive Fixed Income (AFI)",
    subtitle: "Tactical Allocation and Machine Learning-Based Bond ETF Selection",
    category: "Fixed Income Strategy",
    systemGroup: "fixed-income",
    prominence: "standard",
    status: "Public live",
    dateLabel: "Monthly decision cycle",
    shortSummary: "AFI combines tactical bond allocation, rule-based ETF selection and machine learning forecasts of relative ETF returns using rate-conditioned ridge regression.",
    role: "Tactical and Machine Learning-Based Bond ETF Strategy",
    methodsKey: "afi-system",
    ssrnId: "7827381",
    evidenceLabel: "Working Paper",
    links: {
      ssrn: "https://papers.ssrn.com/sol3/papers.cfm?abstract_id=7827381",
      relatedResearch: "/research/afi/",
      publicDashboard: "/systems/afi/dashboard/",
    },
  },
  {
    slug: "balanced-6040",
    title: "Balanced Portfolio",
    subtitle: "Equity Alpha / Adaptive Fixed Income 60:40",
    category: "Balanced Portfolio",
    systemGroup: "balanced-portfolio",
    prominence: "standard",
    status: "Public live",
    dateLabel: "Monthly decision cycle",
    shortSummary: "An unfunded model portfolio combining Equity Alpha (60%) and Adaptive Fixed Income (40%) into consolidated ETF weights, evaluated against ACWI / AGG under the same monthly execution and daily valuation conventions.",
    role: "Independent Balanced Portfolio Strategy",
    links: {
      publicDashboard: "/systems/balanced-6040/dashboard/",
      relatedSystems: [
        { href: "/systems/equity-alpha/", label: "Equity Alpha" },
        { href: "/systems/afi/", label: "AFI" },
      ],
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
      "Portfolio stress analysis using conditional scenarios and historical resampling, with attribution of dominant stress factors and comparison of alternative allocations.",
    role: "Scenario-Based Portfolio Stress Decision Support",
    ssrnId: "7354238",
    evidenceLabel: "Technical White Paper",
    methodsKey: "scenario-stress-lab",
    links: {
      ssrn: "https://papers.ssrn.com/sol3/papers.cfm?abstract_id=7354238",
      whitePaper:
        "/assets/systems/scenario-stress-lab/Multi_Asset_Scenario_Stress_Lab_Technical_White_Paper.pdf",
      liveDashboard: "https://multi-asset-scenario-stress-lab.streamlit.app",
      fullManual: "/assets/systems/scenario-stress-lab/Multi_Asset_Scenario_Stress_Lab_Full_Manual_v1.3.pdf",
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
    key: "fixed-income",
    kicker: "Fixed income family",
    title: "Fixed Income Strategies",
    description: "Independent bond allocation strategies evaluated on their own return, risk and implementation characteristics.",
  },
  {
    key: "balanced-portfolio",
    kicker: "Balanced portfolio family",
    title: "Balanced Portfolios",
    description: "Strategic combinations of independent investment strategies, evaluated at the consolidated portfolio level.",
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
      "Independent strategies generate ETF allocations across asset classes, within global equities, within fixed income, or through strategic combinations of equity and bond portfolios.",
    groupKeys: ["portfolio-strategy", "equity-alpha", "fixed-income", "balanced-portfolio"],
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
