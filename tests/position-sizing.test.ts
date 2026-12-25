import { describe, expect, it } from "vitest";
import { calculatePositionSize } from "../src/position-sizing.js";

describe("position sizing", () => {
  it("sizes a position and rounds down to the lot step", () => {
    const result = calculatePositionSize({
      accountBalance: 1000, riskPercent: 1, entryPrice: 1.1,
      stopLossPrice: 1.095, valuePerPriceUnitPerLot: 100000, lotStep: 0.01,
    });
    expect(result.riskAmount).toBe(10);
    expect(result.lots).toBe(0.02);
    expect(result.estimatedTotalRisk).toBeLessThanOrEqual(10);
  });
  it("includes per-lot and fixed costs before sizing", () => {
    const result = calculatePositionSize({
      accountBalance: 1000, riskPercent: 1, entryPrice: 100,
      stopLossPrice: 95, valuePerPriceUnitPerLot: 1,
      estimatedRoundTripCostsPerLot: 1, fixedCosts: 1, lotStep: 0.1,
    });
    expect(result.lots).toBe(1.5);
    expect(result.estimatedTotalRisk).toBeLessThanOrEqual(10);
  });
});
