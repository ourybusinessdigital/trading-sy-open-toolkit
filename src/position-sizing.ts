import { calculateRiskAmount } from "./risk.js";
export interface PositionSizeInput {
  accountBalance: number; riskPercent: number; entryPrice: number; stopLossPrice: number;
  valuePerPriceUnitPerLot: number; lotStep?: number; maxLots?: number;
  estimatedRoundTripCostsPerLot?: number; fixedCosts?: number;
}
export interface PositionSizeResult {
  riskAmount: number; stopDistance: number; rawLots: number; lots: number;
  estimatedMarketRisk: number; estimatedCosts: number; estimatedTotalRisk: number;
}
export function calculatePositionSize(input: PositionSizeInput): PositionSizeResult {
  const { accountBalance, riskPercent, entryPrice, stopLossPrice, valuePerPriceUnitPerLot } = input;
  if (![entryPrice, stopLossPrice].every(Number.isFinite)) throw new RangeError("Entry and stop-loss prices must be finite.");
  if (!Number.isFinite(valuePerPriceUnitPerLot) || valuePerPriceUnitPerLot <= 0) throw new RangeError("valuePerPriceUnitPerLot must be greater than zero.");
  const stopDistance = Math.abs(entryPrice - stopLossPrice);
  if (stopDistance === 0) throw new RangeError("Entry and stop-loss prices cannot be equal.");
  const riskAmount = calculateRiskAmount(accountBalance, riskPercent);
  const perLotCosts = input.estimatedRoundTripCostsPerLot ?? 0;
  const fixedCosts = input.fixedCosts ?? 0;
  if (!Number.isFinite(perLotCosts) || perLotCosts < 0) throw new RangeError("estimatedRoundTripCostsPerLot must be non-negative.");
  if (!Number.isFinite(fixedCosts) || fixedCosts < 0) throw new RangeError("fixedCosts must be non-negative.");
  const riskAvailableForLots = riskAmount - fixedCosts;
  const riskPerLot = stopDistance * valuePerPriceUnitPerLot + perLotCosts;
  const rawLots = riskAvailableForLots <= 0 ? 0 : riskAvailableForLots / riskPerLot;
  const step = input.lotStep ?? 0.01;
  if (!Number.isFinite(step) || step <= 0) throw new RangeError("lotStep must be greater than zero.");
  if (input.maxLots !== undefined && (!Number.isFinite(input.maxLots) || input.maxLots <= 0)) throw new RangeError("maxLots must be greater than zero.");
  const cappedLots = input.maxLots === undefined ? rawLots : Math.min(rawLots, input.maxLots);
  // Compensate for binary floating-point at exact lot-step boundaries.
  const stepCount = Math.floor(cappedLots / step + 1e-10);
  const precision = Math.min(12, Math.max(0, (step.toString().split(".")[1] ?? "").length + 2));
  const lots = Number((stepCount * step).toFixed(precision));
  // Normalize floating-point noise in reported currency amounts (not the sizing inputs).
  const estimatedMarketRisk = Number((lots * stopDistance * valuePerPriceUnitPerLot).toFixed(10));
  const estimatedCosts = Number((lots * perLotCosts + fixedCosts).toFixed(10));
  const estimatedTotalRisk = Number((estimatedMarketRisk + estimatedCosts).toFixed(10));
  if (![rawLots, lots, estimatedMarketRisk, estimatedCosts, estimatedTotalRisk].every(Number.isFinite)) throw new RangeError("Position sizing produced a non-finite result; check the supplied instrument values.");
  return { riskAmount, stopDistance, rawLots, lots, estimatedMarketRisk, estimatedCosts, estimatedTotalRisk };
}
