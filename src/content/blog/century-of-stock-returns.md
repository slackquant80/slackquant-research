# Nearly a century of stock returns without staying fully invested

In the historical U.S. equity series I used for my momentum research, buy-and-hold returned 10.26% a year from July 1927 through September 2026. A portfolio that moved into Treasury bills whenever the market's trailing 12-month return was no longer positive earned 10.22%.

The two annualized returns are remarkably close. Look at the drawdowns, though, and you see two very different investment experiences.

![Compounded wealth and monthly drawdowns for absolute momentum, buy-and-hold and an exposure-matched static allocation.](/research/momentum/figure-7-absolute-riskoff.svg)

*July 1927–September 2026. Sungkyu Lee, Momentum as a Market Regularity, Figure 7, [replication v1.0.3](https://github.com/slackquant80/momentum-market-regularity-replication/tree/v1.0.3), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Web version crops the original title and footer; plotted paths are retained.*

The maximum drawdown measured at month-end was 83.7% for buy-and-hold and 44.5% for the trend rule. Neither is a small loss. But there is a considerable difference between recovering from a 44% drawdown and recovering from one of more than 80%.

The rule is simple. At the end of each month, it checks the compounded market return over the preceding twelve months. If it is positive, the portfolio holds equities the following month; if not, it holds bills. The equity series is the Kenneth French Data Library's CRSP value-weighted research market, not a historical ETF or the S&P 500. The backtest uses actual historical monthly bill returns and an illustrative charge of 10 basis points per unit of one-way turnover.

## Would holding less equity have worked just as well?

The trend rule spent about a quarter of the sample in bills. So a reasonable objection is that its lower drawdown might simply be a consequence of lower equity exposure.

I included a third portfolio for that reason: a monthly rebalanced stock-and-bill mix with a fixed equity weight of 75.6%, equal to the trend rule's average monthly target weight over the full history.

| Portfolio | CAGR | Maximum drawdown |
|---|---:|---:|
| Buy-and-hold | 10.26% | −83.65% |
| Trend rule | 10.22% | −44.50% |
| Exposure-matched static | 8.85% | −73.00% |

The portfolios had the same average monthly target weight in equities, yet their return paths were quite different. This is a retrospective comparison: we know the appropriate static weight only after observing the trend strategy's history. It helps isolate the role of timing, but does not establish a statistically reliable timing premium.

## The trouble with a fast recovery

In 2020, the trend strategy gained 3.2% while the market gained 24.1%. It had been out of equities for only two months of the year. The speed of the recovery made those two months expensive.

From January 2010 through September 2026, the same static mix actually did slightly better than the trend rule: 11.13% annualized growth versus 10.78%, with a smaller maximum drawdown (19.0% versus 20.8%).

A rule like this doesn't need to predict a recession or identify the cause of a crash. But it also has no way of knowing when a recovery is about to begin.

These results come from monthly historical data, with illustrative trading costs rather than actual ETF trades. They tell us about the sample we have, not what the next century will bring.

The wealth curves tell only part of the story. The drawdown curves show what an investor would have had to endure to earn those returns.

Source: [Momentum as a Market Regularity](https://research.slackquant.com/research/momentum-market-regularity/) · [SSRN](https://papers.ssrn.com/sol3/papers.cfm?abstract_id=7707479) · [Code and figures, v1.0.3](https://github.com/slackquant80/momentum-market-regularity-replication/tree/v1.0.3). Original September 2026 provider vintage required for exact raw-data replay; not redistributed.
