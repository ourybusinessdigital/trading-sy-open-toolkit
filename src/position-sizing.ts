import { calculateRiskAmount } from "./risk.js";

export interface PositionSizeInput {
  accountBalance: number;
  riskPercent: number;
  entryPrice: number;
  stopLossPrice: number;
  /** Account-currency value of a 1.0 price move for one lot/unit. */
  valuePerPriceUnitPerLot: number;
  /** Optional broker lot step, e.g. 0.01. */
  lotStep?: number;
  /** Optional maximum permitted lots. */
  maxLots?: number;
}

export interface PositionSizeResult {
  riskAmount: number;
  stopDistance: number;
  rawLots: number;
  lots: number;
  estimatedRisk: number;
}

export function calculatePositionSize(input: PositionSizeInput): PositionSizeResult {
  const { accountBalance, riskPercent, entryPrice, stopLossPrice, valuePerPriceUnitPerLot } = input;
  if (![entryPrice, stopLossPrice].every(Number.isFinite)) {
    throw new RangeError("Entry and stop-loss prices must be finite.");
  }
  if (!Number.isFinite(valuePerPriceUnitPerLot) || valuePerPriceUnitPerLot <= 0) {
    throw new RangeError("valuePerPriceUnitPerLot must be greater than zero.");
  }
  const stopDistance = Math.abs(entryPrice - stopLossPrice);
  if (stopDistance === 0) throw new RangeError("Entry and stop-loss prices cannot be equal.");
  const riskAmount = calculateRiskAmount(accountBalance, riskPercent);
  const rawLots = riskAmount / (stopDistance * valuePerPriceUnitPerLot);
  const step = input.lotStep ?? 0.01;
  if (!Number.isFinite(step) || step <= 0) throw new RangeError("lotStep must be greater than zero.");
  const cappedLots = input.maxLots === undefined ? rawLots : Math.min(rawLots, input.maxLots);
  if (input.maxLots !== undefined && (!Number.isFinite(input.maxLots) || input.maxLots <= 0)) {
    throw new RangeError("maxLots must be greater than zero.");
  }
  const lots = Math.floor((cappedLots + Number.EPSILON) / step) * step;
  const roundedLots = Number(lots.toFixed(8));
  return {
    riskAmount,
    stopDistance,
    rawLots,
    lots: roundedLots,
    estimatedRisk: roundedLots * stopDistance * valuePerPriceUnitPerLot,
  };
}
