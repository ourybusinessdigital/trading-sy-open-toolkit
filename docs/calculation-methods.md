# Calculation methods

This document records the formulas and interpretation rules used by the public API. All monetary values in a single calculation must use the same currency.

## Risk amount

Risk budget = account balance × risk percentage ÷ 100.

The percentage must be between 0 and 100. A zero risk percentage is valid and produces a zero budget.

## Position sizing

Stop distance = absolute value of entry price minus stop-loss price.

Risk per lot = stop distance × account-currency value per price unit per lot + estimated round-trip costs per lot.

Raw lots = (risk budget − fixed costs) ÷ risk per lot.

The result is capped by the optional maximum lot amount and rounded down to the configured lot increment. If fixed costs consume the entire budget, the result is zero lots. Estimated risk is reported separately from actual realized risk; slippage and gaps can cause actual losses to exceed the estimate.

## Realized trade P&L

For a long position, gross P&L = (exit fill − entry fill) × quantity × value per price unit.

For a short position, gross P&L = (entry fill − exit fill) × quantity × value per price unit.

Net P&L = gross P&L − commissions − other costs + swap.

A positive swap is a credit and a negative swap is a debit. Use executed fill prices. If spread is already embedded in the fills, do not subtract it again.

## Margin estimates

Notional method: required margin = notional value in account currency ÷ leverage.

Margin-rate method: required margin = quantity × contract value in account currency × margin rate.

These are simplified estimates, not a broker's complete margin engine. They do not calculate tiered, hedged, portfolio, maintenance or liquidation margin.

## Journal metrics

- Win rate = winning trades ÷ all closed trades × 100.
- Profit factor = gross profit ÷ absolute gross loss. It is null when there are profits but no losses, and zero when there are neither profits nor losses.
- Expectancy = net P&L ÷ number of closed trades.
- Average R uses only trades with an explicitly supplied R multiple; missing R values are not inferred.
- Equity after each trade = previous equity + that trade's net P&L.
- Drawdown = peak equity to current equity; maximum drawdown is the largest peak-to-trough decline in the supplied trade sequence.

## Data quality

The library cannot verify broker metadata, exchange rates, fills or costs. Callers are responsible for supplying correct and current inputs, preserving trade chronology and avoiding mixed currencies or gross/net P&L inconsistencies.
