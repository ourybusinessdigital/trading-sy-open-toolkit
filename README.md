# Trading SY Open Toolkit

An open-source TypeScript toolkit for practical trading calculations: risk management, position sizing, risk/reward analysis, instrument-aware conversions, trade P&L and journal metrics.

> Educational and analytical software only. It does not provide investment advice, trading signals, or guarantees of profit. Verify instrument specifications and broker contract rules before using any result.

## Features

- Risk amount from account balance and risk percentage.
- Position sizing with lot-step rounding, maximum size and optional estimated trading costs.
- Long/short risk/reward calculations.
- Configurable instrument specifications for Forex, metals, indices, crypto, stocks, futures and other markets.
- Tick and pip conversion only from explicitly supplied instrument metadata.
- Currency conversion using an explicitly supplied exchange rate; no hidden or assumed FX rates.
- Realized trade P&L using actual fill prices, size, commissions, swap and other costs.
- Journal statistics: win rate, net P&L, average win/loss and profit factor.
- Input validation and unit tests.

## Requirements

- Node.js 20+
- npm

## Install and test

```bash
npm install
npm test
npm run build
```

## Quick example

```ts
import { calculatePositionSize, calculateTradePnl } from "trading-sy-open-toolkit";

const sizing = calculatePositionSize({
  accountBalance: 1000,
  riskPercent: 1,
  entryPrice: 2000,
  stopLossPrice: 1995,
  valuePerPriceUnitPerLot: 100, // supplied by your broker/instrument configuration
  lotStep: 0.01,
  estimatedRoundTripCostsPerLot: 2,
});

const pnl = calculateTradePnl({
  direction: "long",
  entryFillPrice: 2000,
  exitFillPrice: 2004,
  lots: sizing.lots,
  valuePerPriceUnitPerLot: 100,
  commissions: 2,
  swap: 0,
});
```

## Instrument data and accuracy

There is no universal contract size, tick value, pip size, lot step or margin rule across brokers and instruments. Configure these values from the broker's contract specifications or a trusted market-data source. For accurate account-currency P&L, provide `valuePerPriceUnitPerLot` already converted to the account currency. `convertCurrency` requires an explicit rate and does not fetch exchange rates.

Use actual executed entry and exit fill prices when calculating realized P&L. If spread is already reflected in those fill prices, do not subtract it again as a separate cost.

## Scope

This repository contains generic, reusable calculations. It is separate from the private TRADING SY application and does not include proprietary application code, paid-plan logic, credentials or customer data.

## License

MIT. See [LICENSE](LICENSE).
