# Trading SY Open Toolkit

An open-source TypeScript toolkit for practical trading calculations: risk management, position sizing, risk/reward analysis and trade-journal metrics.

> Educational and analytical software only. It does not provide investment advice, trading signals, or guarantees of profit. Always verify instrument specifications and broker contract rules.

## Features

- Risk amount from account balance and risk percentage.
- Position sizing from entry, stop-loss, instrument point value and contract multiplier.
- Risk/reward ratio for long and short trades.
- Price distance and optional pip/point conversion.
- Journal statistics: win rate, net P&L, average win/loss and profit factor.
- Input validation and unit tests.

## Requirements

- Node.js 20+
- npm

## Install

```bash
npm install
```

## Test

```bash
npm test
```

## Build

```bash
npm run build
```

## Quick example

```ts
import { calculateRiskAmount, calculatePositionSize } from "trading-sy-open-toolkit";

const riskAmount = calculateRiskAmount(1000, 1); // 10 account-currency units

const position = calculatePositionSize({
  accountBalance: 1000,
  riskPercent: 1,
  entryPrice: 1.085,
  stopLossPrice: 1.08,
  valuePerPriceUnitPerLot: 100000,
});

console.log(riskAmount, position.lots);
```

The `valuePerPriceUnitPerLot` field must reflect the instrument and account-currency conversion used by the broker. The library does not guess contract specifications or exchange rates.

## Scope

This repository contains generic, reusable calculations. It is separate from the private TRADING SY application and does not include proprietary application code, paid-plan logic, credentials or customer data.

## License

MIT. See [LICENSE](LICENSE).
