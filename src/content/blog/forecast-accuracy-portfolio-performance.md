# Do better forecasts make better portfolios?

In an asset allocation study, I compared five models for forecasting ETF returns. Chronos-2, a pretrained time-series model, had the highest root mean squared error (RMSE). Yet the portfolio built from its forecasts had the highest Sharpe ratio of the five.

The other four models were Ridge, Elastic Net, Random Forest and XGBoost. All five produced monthly return forecasts for the same 11 ETFs. The four conventional models had been fitted using price-based features, while Chronos-2 used a sequence of daily returns without being refitted for this experiment.

To turn the forecasts into portfolios, I ranked the ETFs each month, held the top four at equal target weights, and applied the same execution and transaction-cost rules to every model.

![Scatter plot comparing five models by forecast RMSE and standalone portfolio Sharpe ratio.](/assets/f2r-model-adoption/Figure_1_Forecast_Error_vs_Portfolio_Sharpe.png)

*112 monthly signals (March 2017–June 2026), with 1,232 forecasts per model. Portfolio performance: May 1, 2017–August 3, 2026. Sharpe ratios are annualized from daily net returns, using a zero risk-free rate and trading costs of 10 basis points per side.*

The model on the far right has the largest forecast error (RMSE of 5.70 percentage points versus about 5.50–5.53 for the others). It also sits highest on the vertical axis, with a standalone portfolio Sharpe ratio of 0.962. XGBoost, the next highest by portfolio Sharpe, was at 0.852.

Why might these two measures disagree?

Suppose one model predicts a monthly return of 3% for an ETF and another predicts 1%. The ETF actually returns 1%. The second forecast is clearly better. But if both models rank that ETF among their top four, the difference in their predicted returns may make no difference to the position we take.

Now imagine two ETFs on either side of the fourth-place cutoff. A small change in their forecasts could change which one ends up in the portfolio. The forecasting error across all the assets doesn't necessarily tell us much about that decision.

That example illustrates the distinction; it doesn't explain Chronos-2's particular result. The chart doesn't prove that higher forecast error is desirable, nor does it establish that Chronos-2 is the better model for future investment decisions. I couldn't establish whether its pretraining data overlapped the evaluation period. This was a retrospective test of a model available today, not a record of forecasts made in real time.

I'd still look at forecast error, but I wouldn't use it alone to decide which model belongs in the portfolio. The ranking and the portfolio it produces matter too.

Source: [A Second Opinion for the Portfolio](https://research.slackquant.com/research/second-opinion-portfolio/) · [SSRN](https://papers.ssrn.com/sol3/papers.cfm?abstract_id=7460378) · [Replication v1.2](https://github.com/slackquant80/f2r-model-adoption-replication/tree/v1.2). The replication package uses archived research outputs to reproduce the reported results. It does not retrain or rerun the forecasting models, or include the live strategy configuration.
