export type TradeDirection = "long" | "short";

function assertFinitePositive(value: number, name: string): void {
  if (!Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${name} must be a finite number greater than zero.`);
  }
}

export function calculateRiskAmount(accountBalance: number, riskPercent: number): number {
  assertFinitePositive(accountBalance, "accountBalance");
  if (!Number.isFinite(riskPercent) || riskPercent < 0 || riskPercent > 100) {
    throw new RangeError("riskPercent must be between 0 and 100.");
  }
  return accountBalance * (riskPercent / 100);
}

export function calculatePriceDistance(priceA: number, priceB: number): number {
  if (!Number.isFinite(priceA) || !Number.isFinite(priceB)) {
    throw new RangeError("Prices must be finite numbers.");
  }
  return Math.abs(priceA - priceB);
}

export function calculatePipsOrPoints(priceDistance: number, pipOrPointSize: number): number {
  if (!Number.isFinite(priceDistance) || priceDistance < 0) {
    throw new RangeError("priceDistance must be a finite non-negative number.");
  }
  assertFinitePositive(pipOrPointSize, "pipOrPointSize");
  return priceDistance / pipOrPointSize;
}

export interface RiskRewardInput {
  direction: TradeDirection;
  entryPrice: number;
  stopLossPrice: number;
  takeProfitPrice: number;
}

export interface RiskRewardResult {
  riskDistance: number;
  rewardDistance: number;
  ratio: number;
}

export function calculateRiskReward(input: RiskRewardInput): RiskRewardResult {
  const { direction, entryPrice, stopLossPrice, takeProfitPrice } = input;
  if (![entryPrice, stopLossPrice, takeProfitPrice].every(Number.isFinite)) {
    throw new RangeError("Entry, stop-loss and take-profit prices must be finite.");
  }
  if (direction !== "long" && direction !== "short") throw new RangeError("direction must be long or short.");
  const riskDistance = direction === "long" ? entryPrice - stopLossPrice : stopLossPrice - entryPrice;
  const rewardDistance = direction === "long" ? takeProfitPrice - entryPrice : entryPrice - takeProfitPrice;
  if (riskDistance <= 0) throw new RangeError("Stop-loss must be on the risk side of entry.");
  if (rewardDistance <= 0) throw new RangeError("Take-profit must be on the reward side of entry.");
  return { riskDistance, rewardDistance, ratio: rewardDistance / riskDistance };
}
