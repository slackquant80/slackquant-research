export const site = {
  name: "SlackQuant Research",
  baseName: "SlackQuant",
  description:
    "Quantitative research, computational methods, and investment systems, spanning systematic investing, economic forecasting, financial data science, artificial intelligence, and quantum computing.",
  tagline: "Quantitative research. Disciplined investment decisions.",
  researcher: {
    name: "Sungkyu Lee",
    nameKo: "이성규",
    displayName: "Sungkyu Lee (이성규)",
    headline: "Quantitative Investment Practitioner & Researcher",
    affiliation: "Graduate School of Computing, Yonsei University",
    bio:
      "Quantitative investment practitioner and researcher focused on systematic investing, asset allocation, machine learning, and AI for investment decisions. His work spans forecasting, portfolio construction, and the development of reproducible investment systems.",
    email: "research@slackquant.com",
    linkedin: "https://kr.linkedin.com/in/sungkyu-scott-lee-cfa-46777655",
  },
  github: "https://github.com/slackquant80",
} as const;

// Reader-facing labels for public artifacts, independent of project or release version.
export const publicArtifactLabels = {
  archive: "Zenodo Archive",
  openArchive: "Open Zenodo",
  openDashboard: "Open Dashboard",
} as const;

// One maintained pointer for the current ADAA research archive (not the historical releases).
export const adaaPublication = {
  revisedLabel: "Revised 10 December 2026",
  pages: 30,
  version: "v1.3.0",
  replication: "https://github.com/slackquant80/adaa-decision-diversification/releases/tag/v1.3.0",
  archivalRelease: "https://doi.org/10.5281/zenodo.25055931",
} as const;
