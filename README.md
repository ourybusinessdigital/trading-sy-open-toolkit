# Trading SY Open Toolkit

[![CI](https://github.com/ourybusinessdigital/trading-sy-open-toolkit/actions/workflows/ci.yml/badge.svg)](https://github.com/ourybusinessdigital/trading-sy-open-toolkit/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-blue.svg)](https://www.typescriptlang.org/)

A broker-agnostic TypeScript library for trading risk calculations, position sizing, instrument-aware P&L, margin estimates and trade-journal analytics.

It keeps calculation assumptions explicit and testable. It does not connect to brokers, fetch prices, generate trading signals or make investment decisions.

> Educational and analytical software only. It is not investment advice and does not guarantee results. Accuracy depends on the instrument metadata, fill prices, exchange rates and cost inputs supplied by the caller.

## Why this project exists

Trading calculations are often copied between spreadsheets, scripts and trading applications. Assumptions about pip size, contract value, lot increments, leverage and account currency can materially change results. This library provides reusable TypeScript functions with explicit inputs and automated tests.

It is intended for independent developers, educators and trading-journal builders who need a transparent calculation layer without a broker lock-in or paid data provider.

## Features

- Risk amount from account balance and risk percentage.
- Position sizing with conservative lot-step rounding, maximum size and estimated costs.
- Long/short risk-to-reward calculations.
- Explicit instrument metadata for Forex, metals, indices, crypto, stocks, futures and other instruments.
- Tick and pip conversion from configured instrument specifications.
- Currency conversion using a caller-supplied rate.
- Realized long/short P&L including commissions, swap and other costs.
- Margin estimates from explicit notional/leverage or quantity/contract-value/margin-rate inputs.
- Journal statistics: win rate, net P&L, expectancy, profit factor, best/worst trade and streaks.
- Equity curve and peak-to-trough drawdown.
- Strict TypeScript, automated tests and GitHub Actions CI.

## Requirements

Node.js 22.12 or newer and npm.

## Install

~~~bash
npm install trading-sy-open-toolkit
~~~

## Quick start

~~~ts
import { calculatePositionSize, calculateTradePnl, calculateJournalStatistics } from "trading-sy-open-toolkit";

const sizing = calculatePositionSize({
  accountBalance: 1000,
  riskPercent: 1,
  entryPrice: 2000,
  stopLossPrice: 1995,
  valuePerPriceUnitPerLot: 100, // configure from the broker contract specification
  lotStep: 0.01,
  estimatedRoundTripCostsPerLot: 2,
});

const trade = calculateTradePnl({
  direction: "long",
  entryFillPrice: 2000,
  exitFillPrice: 2004,
  lots: sizing.lots,
  valuePerPriceUnitPerLot: 100,
  commissions: 2,
  swap: 0,
});

const journal = calculateJournalStatistics([{ pnl: trade.netPnl }], 1000);
console.log({ sizing, trade, journal });
~~~

## Margin example

~~~ts
import { calculateRequiredMargin } from "trading-sy-open-toolkit";
const requiredMargin = calculateRequiredMargin({
  notionalValueInAccountCurrency: 10000,
  leverage: 20,
});
// 500 in the account currency
~~~

## Development

~~~bash
git clone https://github.com/ourybusinessdigital/trading-sy-open-toolkit.git
cd trading-sy-open-toolkit
npm install
npm test
npm run build
~~~

## Calculation assumptions and limitations

- There is no universal contract size, pip size, tick value, lot step, leverage or margin rule across brokers and instruments.
- Configure instrument metadata from the relevant broker contract specification or another trusted source.
- Values used for account-currency calculations must already be expressed in the account currency.
- Currency conversion requires an explicit caller-supplied rate (target units per source unit); no rates are fetched or predicted.
- Margin functions are estimates. They do not model broker-specific tiers, hedged positions, maintenance margin, discounts, liquidation rules or intraday changes.
- Use actual executed entry and exit fill prices for realized P&L. If spread is reflected in those fills, do not subtract it a second time.
- Supply net realized P&L consistently to journal functions. R multiples are averaged only when explicitly supplied.
- Drawdown depends on trade order and the starting balance supplied by the caller.

## Project boundaries

This repository contains generic reusable calculations only. It is separate from the private TRADING SY application and contains no proprietary application code, paid-plan logic, credentials or customer data.

## Contributing and security

See [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md). Do not publish credentials, private trading records or personal financial information in issues.

## License

MIT. See [LICENSE](LICENSE).
