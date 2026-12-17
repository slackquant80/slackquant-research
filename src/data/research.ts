import type { ResearchItem } from "./types";
import { adaaPublication } from "./site";

export const researchItems: ResearchItem[] = [
  {
    slug: "adaa",
    title: "Diversify the Decisions, Not Just the Assets",
    subtitle:
      "A Practical Architecture for Dynamic Asset Allocation When Strategy Choice Is Uncertain",
    stream: "investment",
    streamLabel: "Investment Research Series",
    investmentTrack: "foundation",
    investmentTrackLabel: "Foundation Research",
    status: "Public Working Paper",
    ssrnId: "7251518",
    dateLabel: adaaPublication.revisedLabel,
    authorLine: "Sungkyu Lee",
    affiliation: "Graduate School of Computing, Yonsei University",
    featured: false,
    shortSummary:
      "Autonomous Dynamic Asset Allocation (ADAA) is a portfolio design framework. Historical performance and risk guide strategy choice; ADAA adds a complementary check: whether the selected rules make genuinely different decisions and whether the portfolio depends too heavily on one historically best-performing rule or one precise set of weights.",
    researchQuestion:
      "Among strategies worth considering on their own performance and risk merits, does combining them diversify the decisions that generate portfolio outcomes, and how dependent are the results on the chosen weights?",
    findings: [
      "Decision diversity is not guaranteed by strategy count. Several strategies can share the same underlying timing or momentum logic even when their names and holdings differ.",
      "The historical ADAA sleeves disagree in economically meaningful ways, but unevenly. The analysis makes redundancy visible instead of assuming diversification from labels.",
      "The practitioner weights sit inside a broad near-optimal region rather than at a unique optimum. The evidence favors robustness to weight uncertainty over precise weight estimates that are not supported by the sample.",
      "Decision diversification complements rather than replaces conventional evaluation of historical performance, risk, and implementation. The evidence does not identify a universally superior rule or weight vector.",
      "The seven-strategy extension finds substantial overlap between HAA and TFAA; MVAR adds return potential but also drawdown risk. LAA’s predominantly strategic allocation diversifies decision timing and reduces turnover. Neither a higher strategy count nor forecast integration guarantees better outcomes."
    ],
    tags: ["Asset Allocation", "Systematic Investing", "Decision Diversification"],
    selectedEvidence: [
      {
        id: "decision-timing",
        title: "Return Correlation vs. Decision Timing",
        description:
          "Return correlation does not fully describe decision diversification. The original five sleeves can produce correlated return paths while still changing exposures at materially different times.",
        imageUrl:
          "https://slackquant80.github.io/adaa-slackquant/assets/img/Figure_1_Return_Correlation_vs_Decision_Timing_v0.36.1.png",
        alt:
          "ADAA figure comparing return correlation with disagreement in decision timing across the strategies examined in the original study.",
        sourceLabel: "Public ADAA research · Figure 1"
      },
      {
        id: "decision-fingerprints",
        title: "Decision Fingerprints: What, When, and How Much",
        description:
          "The five sleeves are compared across three distinct dimensions: what they hold, when they change, and how strongly they alter risk exposure.",
        imageUrl:
          "https://slackquant80.github.io/adaa-slackquant/assets/img/Figure_2_What_When_HowMuch_Decision_Fingerprints_v0.36.1.png",
        alt:
          "ADAA decision-fingerprint figure comparing what the sleeves hold, when they change, and how much risk they take.",
        sourceLabel: "Public ADAA research · Figure 2"
      },
      {
        id: "robustness-plateau",
        title: "Broad Plateau, Unstable Optimum",
        description:
          "The robustness exercise emphasizes a broad high-performing region rather than a single ex-post peak. The lesson is not to abandon optimization, but to avoid treating one historical optimum as more precise than the sample supports.",
        imageUrl:
          "https://slackquant80.github.io/adaa-slackquant/assets/img/Figure_5_Broad_Plateau_Unstable_Optimum_v0.36.1.png",
        alt:
          "ADAA robustness figure showing a broad high-performing weight region and instability of the exact ex-post optimum.",
        sourceLabel: "Public ADAA research · Figure 5"
      }
    ],
    links: {
      ssrn:
        "https://papers.ssrn.com/sol3/papers.cfm?abstract_id=7251518",
      github:
        "https://github.com/slackquant80/adaa-decision-diversification",
      replication: adaaPublication.replication,
      archivalRelease: adaaPublication.archivalRelease,
      researchDashboard:
        "https://slackquant80.github.io/adaa-slackquant/",
      operationalDashboard:
        "/systems/adaa/dashboard/"
    }
  },
  {
    slug: "protection-patience",
    title: "When Protection Works but the Portfolio Still Lags",
    subtitle:
      "Long-Horizon Evidence on Downside Protection, Benchmark-Relative Drawdowns, and Persistent Equity Exposure",
    stream: "investment",
    streamLabel: "Investment Research Series",
    investmentTrack: "empirical",
    investmentTrackLabel: "Empirical Research",
    status: "Public Working Paper",
    ssrnId: "7291898",
    dateLabel: "August 2026",
    authorLine: "Sungkyu Lee",
    affiliation: "Graduate School of Computing, Yonsei University",
    shortSummary:
      "A defensive strategy can reduce its own drawdown and still trail equity for years. The analysis separates realized downside protection from the benchmark-relative path over long rolling holding periods.",
    researchQuestion:
      "When a defensive strategy actually reduces maximum drawdown, what benchmark-relative path accompanies that protection, and how does persistent equity exposure change that path?",
    findings: [
      "At the 20-year horizon, the 12-month defensive trend rule reduces maximum drawdown in 98.2% of rolling periods. Among those protected periods, 60.3% still finish with less terminal wealth than equity buy-and-hold.",
      "Among protected 20-year periods, the median benchmark-relative drawdown depth is 44.4%, while the median longest benchmark-relative underwater period lasts 195 months.",
      "Greater persistent equity exposure is associated with substantially shallower benchmark-relative drawdowns, while the longest underwater duration changes much less across the fixed blends.",
      "The qualitative pattern remains visible in an independent Shiller/FRED reconstruction and under fixed trading-cost assumptions, although the magnitudes differ."
    ],
    tags: [
      "Defensive Investing",
      "Benchmark-Relative Drawdown",
      "Trend Following",
      "Portfolio Design"
    ],
    selectedEvidence: [
      {
        id: "protection-benchmark-outcomes",
        title: "Protection and Benchmark Outperformance Are Different Events",
        description:
          "The four-state decomposition shows that realized downside protection does not imply benchmark outperformance. At long horizons, protected-but-underperforming periods remain common.",
        imageUrl:
          "/assets/t19/Figure_1_Protection_and_Benchmark_Outcomes_v1.0.png",
        alt:
          "Four-state decomposition of rolling holding periods showing protected and outperforming, protected and underperforming, and unprotected outcomes across 5-, 10-, 15-, and 20-year horizons.",
        sourceLabel: "Public working paper · Figure 1"
      },
      {
        id: "protected-path-burden",
        title: "Benchmark-Relative Shortfall Has Both Depth and Duration",
        description:
          "Protected holding periods can remain below a prior benchmark-relative high-water mark for years. Depth and duration are separate dimensions of the relative performance path.",
        imageUrl:
          "/assets/t19/Figure_2_Protected_Path_Burden_v1.0.png",
        alt:
          "Benchmark-relative drawdown depth by investment horizon with labels for the median longest underwater duration among protected holding periods.",
        sourceLabel: "Public working paper · Figure 2"
      },
      {
        id: "representative-protected-path",
        title: "A Protected Portfolio Can Still Lag for Most of a 20-Year Window",
        description:
          "The June 2005–May 2025 illustrative path combines materially lower maximum drawdown with a 195-month benchmark-relative underwater spell and lower terminal wealth than equity.",
        imageUrl:
          "/assets/t19/Figure_3_Representative_Protected_But_Lagging_Path_v1.0.png",
        alt:
          "Indexed wealth for equity and the 12-month defensive trend rule from June 2005 through May 2025, with shading for months below the prior benchmark-relative high-water mark.",
        sourceLabel: "Public working paper · Figure 3"
      },
      {
        id: "persistent-equity",
        title: "Persistent Equity Exposure Changes Relative Depth More Than Duration",
        description:
          "Across fixed tactical shares, retaining more persistent equity exposure materially reduces benchmark-relative drawdown depth, while the median longest underwater duration changes much less.",
        imageUrl:
          "/assets/t19/Figure_4_Persistent_Equity_Depth_vs_Duration_v1.0.png",
        alt:
          "Twenty-year benchmark-relative drawdown depth across fixed tactical shares with labels for median longest underwater duration.",
        sourceLabel: "Public working paper · Figure 4"
      }
    ],
    links: {
      ssrn:
        "https://papers.ssrn.com/sol3/papers.cfm?abstract_id=7291898",
      github:
        "https://github.com/slackquant80/protection-patience-replication",
      replication:
        "https://github.com/slackquant80/protection-patience-replication/releases/tag/v1.1.1",
      archivalRelease:
        "https://doi.org/10.5281/zenodo.21991470",
      doi:
        "https://doi.org/10.5281/zenodo.21991470"
    }
  },
  {
    slug: "price-macro-decision",
    title: "The Decision Value of Price and Macro Information",
    subtitle:
      "Benchmark-Relative Evidence in Multi-Asset Allocation Using Historical-Vintage FRED-MD Data",
    stream: "investment",
    streamLabel: "Investment Research Series",
    investmentTrack: "empirical",
    investmentTrackLabel: "Empirical Research",
    status: "Public Working Paper",
    ssrnId: "7340100",
    dateLabel: "August 2026",
    authorLine: "Sungkyu Lee",
    affiliation: "Graduate School of Computing, Yonsei University",
    shortSummary:
      "Adding historical-vintage macro information to a matched price-based forecasting and ranking process does not produce a robust incremental portfolio benefit in this multi-asset setting. The paper evaluates that question relative to investable benchmarks and under explicit information-timing checks.",
    researchQuestion:
      "Does historical-vintage macro information add decision value beyond price information in benchmark-relative multi-asset allocation when the forecasting, ranking, portfolio, and timing rules are held as comparable as possible?",
    findings: [
      "The primary comparison uses 112 monthly out-of-sample allocation decisions from March 2017 through June 2026 across 11 U.S.-listed ETFs, with price-only and Macro+Price portfolios evaluated under matched ranking and portfolio rules.",
      "Historical-vintage macro information does not deliver a robust incremental improvement over the price-based process in the main benchmark-relative evidence and robustness checks.",
      "A prespecified conservative information-timing check leaves the incremental-macro conclusion unchanged even though the realized Macro+Price Top-4 selection changes in about 52.7% of months.",
      "Later-snapshot comparisons can change both revision state and historical series membership, so they are treated as a broader information-set robustness exercise rather than as a pure numerical-revision test."
    ],
    tags: [
      "Multi-Asset Allocation",
      "Macro Information",
      "Price Signals",
      "Benchmark-Relative Evaluation",
      "FRED-MD"
    ],
    selectedEvidence: [
      {
        id: "price-active-value",
        title: "Price Signals Generate Benchmark-Relative Active Value",
        description:
          "Relative to the same-universe EW11 benchmark, the price-only ML portfolio records an information ratio of 0.71 and 5.0% annualized active return. The exhibit also places that result beside standard momentum variants under the same benchmark-relative lens.",
        imageUrl:
          "https://raw.githubusercontent.com/slackquant80/price-macro-decision-replication/main/reference/figures/Figure_2_Active_Value_vs_EW11_HOUSE_v0.5.svg",
        alt:
          "Cumulative wealth relative to EW11 and benchmark-relative information ratios for the price-only ML portfolio and momentum variants.",
        sourceLabel: "Public replication · Figure 2"
      },
      {
        id: "incremental-macro-value",
        title: "The Incremental Macro Contribution Is Not Robustly Positive",
        description:
          "The matched Macro+Price versus Price-only comparisons do not show a stable positive Sharpe increment across the main robustness checks. The exhibit focuses on the incremental contribution of macro information rather than on standalone portfolio returns.",
        imageUrl:
          "https://raw.githubusercontent.com/slackquant80/price-macro-decision-replication/main/reference/figures/Figure_3_Incremental_Macro_Value_with_RAW_HOUSE_v0.7.svg",
        alt:
          "Incremental Sharpe differences for macro-augmented versus price-only portfolio comparisons across the main robustness specifications.",
        sourceLabel: "Public replication · Figure 3"
      },
      {
        id: "information-timing",
        title: "Timing Changes Portfolio Choices Without Reversing the Result",
        description:
          "Under the conservative prior-month macro information clock, the Macro+Price minus Price-only Sharpe difference is −0.192 with a 95% moving-block bootstrap interval of [−0.659, 0.175]. The Macro+Price Top-4 selection changes in 52.7% of months relative to the primary timing design.",
        imageUrl:
          "https://raw.githubusercontent.com/slackquant80/price-macro-decision-replication/main/reference/figures/Figure_4_Information_Timing_Robustness_HOUSE_v0.1.svg",
        alt:
          "Information-timing robustness exhibit comparing the primary and conservative macro timing specifications and their portfolio implications.",
        sourceLabel: "Public replication · Figure 4"
      }
    ],
    links: {
      ssrn: "https://papers.ssrn.com/sol3/papers.cfm?abstract_id=7340100",
      github: "https://github.com/slackquant80/price-macro-decision-replication",
      replication:
        "https://github.com/slackquant80/price-macro-decision-replication/releases/tag/v1.2",
      archivalRelease: "https://doi.org/10.5281/zenodo.22069742",
      doi: "https://doi.org/10.5281/zenodo.22069742"
    }
  },
  {
    slug: "second-opinion-portfolio",
    title: "A Second Opinion for the Portfolio",
    subtitle:
      "How a New Forecasting Model Changes Cross-Asset Allocation Decisions",
    stream: "investment",
    streamLabel: "Investment Research Series",
    investmentTrack: "empirical",
    investmentTrackLabel: "Empirical Research",
    status: "Public Working Paper",
    publicVersion: "v0.16",
    ssrnId: "7460378",
    dateLabel: "September 2026",
    authorLine: "Sungkyu Lee",
    affiliation: "Graduate School of Computing, Yonsei University",
    featured: false,
    shortSummary:
      "A forecasting model can add portfolio value without winning the average prediction-error contest. This historical study evaluates Chronos-2 inside a matched cross-asset Forecast-to-Rank process, with an emphasis on decision relevance rather than forecast accuracy alone.",
    researchQuestion:
      "When a new forecasting model does not minimize point-forecast error, can it still improve a cross-asset allocation process by changing economically relevant portfolio decisions, and how does the forecast-integration interface affect that value?",
    findings: [
      "Chronos-2 has a higher point-forecast RMSE (0.0570) than the conventional models (about 0.0550–0.0553), yet its standalone Top-4 portfolio reaches a 15.49% CAGR and 0.962 Sharpe ratio versus about 14.92% and 0.891 for the incumbent ensemble.",
      "A three-model conventional hybrid with a 20% Chronos-2 model-combination contribution reaches 17.13% CAGR and 0.987 Sharpe with lower cumulative turnover. The 20% figure is a historical research configuration, not a disclosed live-production setting.",
      "Holding the component models and 80/20 model-combination weights fixed, rank-based integration exceeds standardized-forecast integration by 2.53 percentage points of CAGR and 0.163 Sharpe with nearly identical turnover.",
      "The selected hybrid differs from the incumbent Top-4 in 58 of 112 monthly decisions. Changed-decision months explain 99.4% of the relative log-wealth gap as an accounting transmission diagnostic, not as an independent causal estimate."
    ],
    tags: [
      "Asset Allocation",
      "Machine Learning",
      "Time-Series Foundation Models",
      "Forecast Integration",
      "Portfolio Decisions"
    ],
    selectedEvidence: [
      {
        id: "forecast-error-vs-portfolio-sharpe",
        title: "Forecast Accuracy and Portfolio Value Can Disagree",
        description:
          "Chronos-2 has worse point-forecast RMSE than the conventional models, yet its standalone Top-4 portfolio records the strongest Sharpe ratio among the standalone models. The exhibit motivates evaluating model adoption at the decision layer rather than by forecast error alone.",
        imageUrl:
          "/assets/f2r-model-adoption/Figure_1_Forecast_Error_vs_Portfolio_Sharpe.png",
        alt:
          "Scatter plot comparing point-forecast RMSE with standalone portfolio Sharpe ratios for Ridge, Elastic Net, Random Forest, XGBoost, and Chronos-2.",
        sourceLabel: "Public working paper · Figure 1"
      },
      {
        id: "ablation-cagr",
        title: "Chronos-2 Value Depends on Ensemble Context",
        description:
          "Removing Random Forest by itself adds only 0.09 percentage points of CAGR. Adding a 20% Chronos-2 model-combination contribution to the incumbent adds 0.61 points, while adding it after Random Forest removal adds 2.12 points; the selected hybrid is 2.21 points above the incumbent. These are descriptive historical contrasts, not causal estimates.",
        imageUrl:
          "/assets/f2r-model-adoption/Figure_2_Ablation_Delta_CAGR.png",
        alt:
          "Horizontal bar chart showing historical CAGR differences for Random Forest removal, Chronos-2 addition, Chronos-2 addition after Random Forest removal, and the selected hybrid versus the incumbent ensemble.",
        sourceLabel: "Public working paper · Figure 2"
      },
      {
        id: "boundary-decision-attribution",
        title: "Boundary Decisions Explain Where the Portfolio Paths Diverge",
        description:
          "The largest positive and negative changed-decision months show how Top-4 substitutions transmit into the hybrid-versus-incumbent relative wealth path. The attribution is an accounting diagnostic of where divergence enters, not an independent causal estimate of model value.",
        imageUrl:
          "/assets/f2r-model-adoption/Figure_4_Boundary_Decision_Attribution.png",
        alt:
          "Horizontal bar chart of the largest positive and negative monthly contributions from changed Top-4 asset decisions to hybrid-versus-incumbent relative wealth.",
        sourceLabel: "Public working paper · Figure 4"
      }
    ],
    links: {
      ssrn: "https://papers.ssrn.com/sol3/papers.cfm?abstract_id=7460378",
      github: "https://github.com/slackquant80/f2r-model-adoption-replication",
      replication:
        "https://github.com/slackquant80/f2r-model-adoption-replication/releases/tag/v1.2",
      archivalRelease: "https://doi.org/10.5281/zenodo.23448501"
    }
  },
  {
    slug: "equity-alpha",
    title: "Global Equity Alpha",
    subtitle: "A Multi-Engine Approach to ETF Portfolio Construction",
    stream: "investment",
    streamLabel: "Investment Research Series",
    investmentTrack: "strategy",
    investmentTrackLabel: "Strategy Research",
    status: "Public Working Paper",
    ssrnId: "7622538",
    featured: true,
    dateLabel: "Revised 15 December 2026",
    authorLine: "Sungkyu Lee",
    affiliation: "Graduate School of Computing, Yonsei University",
    shortSummary:
      "Global Equity Alpha seeks long-term excess return over ACWI through monthly allocation among global equity ETFs. Primary selection (75%), Regional allocation (20%) and Selective Alpha (5%) form one consolidated portfolio. The historical comparison evaluates their contribution to net return and benchmark-relative risk.",
    researchQuestion:
      "Can a systematic global equity ETF strategy combine distinct selection and allocation decisions to pursue benchmark-relative excess returns while managing active risk, and what does each engine contribute to the integrated portfolio?",
    findings: [
      "Across the common reconstructed daily history from 31 January 2019 to 31 August 2026, Global Equity Alpha reports 18.9% annualized growth versus 13.8% for ACWI, with 5.04% annualized active return, 6.15% tracking error and a 0.819 information ratio.",
      "Combining the engines reduces maximum relative drawdown from 11.6% for Primary alone to 8.1%, with little change in information ratio. Active performance varies across periods, including underperformance in 2022.",
      "Regional allocation improves some measures of benchmark-relative stability while also reducing active return. Primary selection alone has the stronger recent active-return-to-tracking-error trade-off.",
      "Adding the Selective Alpha sleeve improves full-period relative drawdown but weakens recent information ratio. Its incremental role remains a decision to reassess with new observations."
    ],
    tags: [
      "Global Equity",
      "ETF Portfolio Construction",
      "Machine Learning",
      "Regional Momentum",
      "Benchmark-Relative Risk"
    ],
    links: {
      ssrn: "https://papers.ssrn.com/sol3/papers.cfm?abstract_id=7622538",
      operationalDashboard: "/dashboards/equity-alpha/"
    }
  },
  {
    slug: "momentum-market-regularity",
    title: "Momentum as a Market Regularity",
    subtitle: "Historical Evidence, Distinct Signals, and Portfolio Value",
    stream: "investment",
    streamLabel: "Investment Research Series",
    investmentTrack: "foundation",
    investmentTrackLabel: "Foundation Research",
    status: "Public Working Paper",
    ssrnId: "7707479",
    dateLabel: "November 2026",
    authorLine: "Sungkyu Lee",
    affiliation: "Graduate School of Computing, Yonsei University",
    shortSummary:
      "Momentum has appeared across long historical samples and asset classes, but its payoffs depend on the signal and the portfolio position it creates. This Foundation paper distinguishes relative selection, directional risk management, and funded portfolio allocations. In a 1927–2026 long-only market-to-bills experiment, a fixed response to prolonged weakness preserved near-market compound growth while substantially reducing the worst historical drawdown.",
    researchQuestion:
      "What does the historical recurrence of momentum reveal across markets, and when can relative selection, own-trend exposure changes, or a funded trend sleeve improve a real investor's portfolio without assuming that future crises can be forecast?",
    findings: [
      "U.S. stock momentum averages +0.618% per month over January 1927–September 2026, but the mean falls to +0.208% per month in January 2000–September 2026. Recurrence does not imply a uniform premium.",
      "Author-constructed momentum rankings across twelve U.S. industries produce a +0.427 percentage-point gross average monthly winner–loser spread over 1,191 months; an illustrative turnover charge reduces it to +0.343 points, before financing and short-borrow costs.",
      "An independent analysis of AQR time-series momentum factors finds a +2.59% monthly average for the aggregate factor in 49 severe U.S. equity-market months, while the equity-index trend component averages −0.80%. Defensive payoffs are conditional and differ by market.",
      "A fixed 1927–September 2026 U.S. market-to-Treasury-bills absolute-momentum test nearly matches buy-and-hold CAGR (10.22% versus 10.26%) while reducing MDD (−44.50% versus −83.65%). Compared with the same 75.6% average equity weight held statically, the rule has higher full-sample CAGR and a smaller MDD; since 2010 the static allocation does better on both, and quick rebounds expose the rule’s opportunity cost."
    ],
    tags: [
      "Momentum",
      "Trend Following",
      "Absolute Momentum",
      "Multi-Asset Allocation",
      "Downside Risk"
    ],
    selectedEvidence: [
      {
        id: "us-momentum-state",
        title: "U.S. Momentum Across Periods and Market Conditions",
        description:
          "Figure 4 separates calendar subperiods from contemporaneous market-state averages. These are author-calculated diagnostics of the provider-constructed French Mom factor, not net portfolio returns.",
        imageUrl: "/research/momentum/figure-4-us-momentum.svg",
        alt: "Figure 4: U.S. momentum factor monthly mean returns by historical subperiod and same-month stock-market conditions.",
        sourceLabel: "Paper Figure 4 · Author reanalysis of Kenneth French research factors"
      },
      {
        id: "mom-rolling",
        title: "Long-Window Momentum Persistence",
        description:
          "Figure 5 shows overlapping 10-year and 20-year rolling means of the U.S. momentum factor. Positive-window frequencies are historical descriptions, not independent forward success probabilities.",
        imageUrl: "/research/momentum/figure-5-rolling-stability.svg",
        alt: "Figure 5: U.S. momentum factor rolling 10-year and 20-year mean returns, 1927–2026.",
        sourceLabel: "Paper Figure 5 · Author-calculated French Mom rolling diagnostics"
      },
      {
        id: "industry-ranking",
        title: "Independent Industry-Ranking Evidence",
        description:
          "Figure 6 compares five non-overlapping periods of gross U.S. industry momentum. The 2020–September 2026 mean is +0.769 pp/month (81 months), although the nested 2024–September 2026 mean is −0.079 pp/month (33 months). Trading and financing costs are excluded.",
        imageUrl: "/research/momentum/figure-6-industry-momentum.svg",
        alt: "Figure 6: five non-overlapping U.S. industry momentum periods spanning July 1927 through September 2026; the last bar is +0.769 percentage points per month for 2020–September 2026 (81 months).",
        sourceLabel: "Paper Figure 6 · Author calculations from Kenneth French 12 Industry Portfolios, September 2026 vintage"
      },
      {
        id: "absolute-riskoff-century",
        title: "Nearly a Century of Absolute Momentum and Drawdown Control",
        description:
          "Figure 7 compares cumulative wealth and underwater drawdowns for a fixed 12-month long-only U.S. market-to-Treasury-bills rule against buy and hold and an ex-post 75.6% market-exposure-matched static allocation. The risk-off rule nearly matches market CAGR while reducing the historical MDD, but can miss swift rebounds. Source: September 2026 French 3-factor vintage; one-way 10bp illustrative trading charge, not a historical ETF simulation.",
        imageUrl: "/research/momentum/figure-7-absolute-riskoff.svg",
        alt: "Figure 7: 1927–2026 historical log-wealth and own-peak drawdowns for a 12-month market-to-bills absolute-momentum rule, buy and hold, and average-exposure-matched static market/bills allocation.",
        sourceLabel: "Paper Figure 7 · Original 1927–2026 author calculation from Kenneth French research market and one-month bill returns"
      }
    ],
    links: {
      ssrn: "https://papers.ssrn.com/sol3/papers.cfm?abstract_id=7707479",
      github: "https://github.com/slackquant80/momentum-market-regularity-replication",
      replication: "https://github.com/slackquant80/momentum-market-regularity-replication/releases/tag/v1.0.3",
      archivalRelease: "https://doi.org/10.5281/zenodo.24268624",
      doi: "https://doi.org/10.5281/zenodo.24268624"
    }
  },
  {
    slug: "rama",
    title: "Threefold Asset Allocation (TFAA)",
    subtitle: "Integrating Momentum and Risk-Based Portfolio Construction",
    stream: "investment",
    streamLabel: "Investment Research Series",
    investmentTrack: "strategy",
    investmentTrackLabel: "Strategy Research",
    status: "Working Paper",
    ssrnId: "7757240",
    dateLabel: "Revised 10 December 2026",
    authorLine: "Sungkyu Lee",
    affiliation: "Graduate School of Computing, Yonsei University",
    shortSummary: "The study examines market exposure, momentum-based asset selection and constrained minimum-variance sizing to manage portfolio risk.",
    researchQuestion: "Can variance-based position sizing preserve the returns of momentum selection while reducing realized portfolio risk?",
    findings: [
      "Over 215 historical holding months, TFAA returned 10.59% per year net of 10 bp per traded dollar, versus 10.55% for the matched equal-weight rule.",
      "Annualized daily volatility was 10.27% versus 11.18%, and daily maximum drawdown was 12.38% versus 16.22%; Calmar ratios were 0.86 and 0.65.",
      "Diagonal covariance produced similar risk-adjusted results with less turnover in the mature sample. The evidence is retrospective; no independent out-of-sample test is reported."
    ],
    tags: ["Dynamic Asset Allocation", "Momentum", "Minimum Variance", "Risk Management"],
    links: {
      ssrn: "https://papers.ssrn.com/sol3/papers.cfm?abstract_id=7757240",
      operationalDashboard: "/systems/tfaa/dashboard/",
    }
  },
  {
    slug: "mvar",
    title: "Multi-View Asset Rotation (MVAR)",
    subtitle: "Combining Forecasts for Cross-Asset Allocation",
    stream: "investment",
    streamLabel: "Investment Research Series",
    investmentTrack: "strategy",
    investmentTrackLabel: "Strategy Research",
    status: "Working Paper",
    ssrnId: "7770281",
    dateLabel: "Revised 15 December 2026",
    authorLine: "Sungkyu Lee",
    affiliation: "Graduate School of Computing, Yonsei University",
    shortSummary: "MVAR combines heterogeneous forecasts as cross-asset ranks and allocates equally to the four highest-ranked ETFs. The study compares forecast-ranked selection with matched momentum alternatives.",
    researchQuestion: "Can forecast-ranked asset selection improve upon or complement conventional momentum allocation after allowing for costs and risk?",
    findings: [
      "The historical model portfolio earned 16.85% annually net of 10 bp per traded dollar over 114 holding months, with 17.70% annualized volatility and a 21.97% daily maximum drawdown.",
      "In the matched 110-month comparison at 10 bp, MVAR earned 17.79% annually versus 14.30% for multiple-horizon momentum and 13.13% for twelve-month momentum, but had higher daily volatility and deeper drawdown than multiple-horizon momentum.",
      "The evidence supports a return-seeking role, not a separate downside hedge. Present-day forecasting technology and overlapping development samples preclude a claim of independent out-of-sample advantage."
    ],
    tags: ["Dynamic Asset Allocation", "Forecast Combination", "Machine Learning", "Portfolio Selection"],
    links: {
      ssrn: "https://papers.ssrn.com/sol3/papers.cfm?abstract_id=7770281",
      operationalDashboard: "/systems/mvar/dashboard/",
    }
  },
  {
    slug: "beyond-average-accuracy",
    title: "Beyond Average Accuracy",
    subtitle:
      "Statistical Distinguishability and Temporal Concentration in Data-Rich Macroeconomic Forecasting",
    stream: "academic",
    streamLabel: "Academic Research",
    status: "Academic Working Paper",
    publicVersion: "v1.0.13",
    ssrnId: "7164118",
    dateLabel: "August 2026",
    authorLine: "Sungkyu Lee",
    affiliation:
      "AI Computing Program, Graduate School of Computing, Yonsei University",
    shortSummary:
      "Lower average forecast errors can coexist with limited statistical separation and performance concentrated in a relatively small number of months. The analysis evaluates average accuracy, formal inference, and temporal stability under a common FRED-MD forecasting design.",
    researchQuestion:
      "When machine-learning forecasts beat a simple benchmark on average, is that advantage statistically distinguishable and temporally stable, or concentrated in a relatively small number of dates?",
    findings: [
      "XGBoost records the lowest average relative RMSE, 0.821, across sixteen target-horizon combinations; Random Forest, Boruta RF, and the forecast combinations are also among the leading approaches by average RMSE.",
      "After Holm adjustment, none of the 176 squared-error Diebold-Mariano comparisons rejects equal predictive accuracy in favor of an alternative. Five absolute-error comparisons reject, all at the one-month industrial-production horizon.",
      "A 90% Model Confidence Set retains all twelve approaches in 25 of 32 target-horizon-loss panels and never retains fewer than ten, so the available loss data provide limited evidence for eliminating most candidates at the chosen confidence level.",
      "The set of lowest-RMSE models changes frequently across rolling 12-month windows. For squared loss, the twelve months with the largest reductions relative to RW account, on average, for 85.6% of total loss reduction, while the twelve months with the largest increases account for 89.1% of total loss increase."
    ],
    tags: [
      "Macroeconomic Forecasting",
      "Machine Learning",
      "Forecast Evaluation",
      "FRED-MD"
    ],
    selectedEvidence: [
      {
        id: "average-relative-rmse",
        title: "Average RMSE Produces a Numerical Ranking",
        description:
          "Average relative RMSE varies across the twelve approaches. XGBoost is lowest at 0.821, and the dashed line marks equality with RW. The ranking is numerical and does not by itself establish statistical separation.",
        imageUrl: "/assets/beyond/Figure_1_Average_Relative_RMSE_v1.0.13.svg",
        alt:
          "Horizontal bar chart of mean RMSE relative to the RW persistence benchmark across twelve forecasting approaches, with a dashed equality line at one.",
        sourceLabel: "Public working paper · Figure 1"
      },
      {
        id: "rank-vs-mcs",
        title: "Numerical Rank Does Not Imply Statistical Separation",
        description:
          "Mean RMSE ranks differ, while most approaches survive every squared-error Model Confidence Set panel. MCS survival does not prove equal accuracy; it reflects limited evidence for eliminating candidates.",
        imageUrl: "/assets/beyond/Figure_2_RMSE_Rank_vs_MCS_Survival_v1.0.13.svg",
        alt:
          "Scatter plot comparing mean RMSE rank with squared-error Model Confidence Set survival rates for the twelve forecasting approaches.",
        sourceLabel: "Public working paper · Figure 2"
      },
      {
        id: "temporal-concentration",
        title: "Loss Differences Are Concentrated in a Few Months",
        description:
          "For squared loss, the twelve months with the largest reductions relative to RW account, on average, for 85.6% of total loss reduction, while the twelve months with the largest increases account for 89.1% of total loss increase.",
        imageUrl: "/assets/beyond/Figure_4_Temporal_Concentration_Summary_v1.0.13.svg",
        alt:
          "Two bars showing that the twelve largest monthly loss reductions and increases account for 85.6 percent and 89.1 percent of total loss reduction and increase on average.",
        sourceLabel: "Academic working paper · Figure 4 diagnostic"
      }
    ],
    links: {
      ssrn:
        "https://papers.ssrn.com/sol3/papers.cfm?abstract_id=7164118",
      github:
        "https://github.com/slackquant80/ml-econ-forecasting-replication",
      replication:
        "https://github.com/slackquant80/ml-econ-forecasting-replication/releases/tag/v1.0.0",
      archivalRelease:
        "https://doi.org/10.5281/zenodo.21500978",
      doi:
        "https://doi.org/10.2139/ssrn.7164118",
      researchDashboard:
        "https://slackquant.shinyapps.io/ml_econ_forecasting/"
    }
  }
,
  {
    slug: "afi",
    title: "Adaptive Fixed Income (AFI)",
    subtitle: "Tactical Allocation and Rate-Conditioned Bond ETF Selection",
    stream: "investment",
    streamLabel: "Investment Research Series",
    investmentTrack: "strategy",
    investmentTrackLabel: "Strategy Research",
    status: "Submitted · under review",
    publicVersion: "SSRN submission",
    ssrnId: "7827381",
    dateLabel: "December 2026",
    authorLine: "Sungkyu Lee",
    affiliation: "Graduate School of Computing, Yonsei University",
    shortSummary: "A tactical bond allocation combines a fixed momentum-risk ranking with machine learning forecasts of relative ETF returns, using ridge regression conditioned on Treasury yields.",
    researchQuestion: "Can two complementary bond selection rules improve the historical return-risk trade-off of an active bond portfolio?",
    findings: [
      "In the July 2014–December 2026 paper sample, AFI earned 3.14% annualized net of 10 bp per side, with 3.79% volatility and 6.67% maximum drawdown.",
      "The matched buffered MVC portfolio earned 2.71% with 8.75% drawdown. The forecast-only satellite earned more than AFI but experienced deeper drawdown.",
      "Higher costs narrow the advantage over buffered MVC. Treasury bills had smaller drawdowns; incremental returns remain statistically uncertain."
    ],
    tags: ["Fixed Income", "Asset Allocation", "Machine Learning", "Ridge Regression", "Momentum"],
    links: {
      ssrn: "https://papers.ssrn.com/sol3/papers.cfm?abstract_id=7827381",
      operationalDashboard: "/systems/afi/dashboard/",
    },
  },
];

export function getResearch(slug: string) {
  return researchItems.find((item) => item.slug === slug);
}
