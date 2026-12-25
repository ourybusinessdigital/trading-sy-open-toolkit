import { describe, expect, it } from "vitest";
import { calculatePositionSize } from "../src/position-sizing.js";
describe("position sizing", () => {
  it("preserves an exact lot-step boundary", () => {
    const result = calculatePositionSize({ accountBalance: 1000, riskPercent: 1, entryPrice: 1.1, stopLossPrice: 1.095, valuePerPriceUnitPerLot: 100000, lotStep: 0.01 });
    expect(result.riskAmount).toBe(10); expect(result.lots).toBe(0.02); expect(result.estimatedTotalRisk).toBeLessThanOrEqual(10);
  });
  it("includes per-lot and fixed costs before sizing", () => {
    const result = calculatePositionSize({ accountBalance: 1000, riskPercent: 1, entryPrice: 100, stopLossPrice: 95, valuePerPriceUnitPerLot: 1, estimatedRoundTripCostsPerLot: 1, fixedCosts: 1, lotStep: 0.1 });
    expect(result.lots).toBe(1.5); expect(result.estimatedTotalRisk).toBeLessThanOrEqual(10);
  });
  it("returns zero lots when fixed costs consume the risk budget", () => {
    const result = calculatePositionSize({ accountBalance: 1000, riskPercent: 1, entryPrice: 100, stopLossPrice: 95, valuePerPriceUnitPerLot: 1, fixedCosts: 10 });
    expect(result.lots).toBe(0);
  });
  it("respects a maximum lot limit", () => {
    const result = calculatePositionSize({ accountBalance: 10000, riskPercent: 2, entryPrice: 100, stopLossPrice: 99, valuePerPriceUnitPerLot: 1, lotStep: 0.1, maxLots: 2 });
    expect(result.lots).toBe(2);
  });
  it("rejects negative costs", () => {
    expect(() => calculatePositionSize({ accountBalance: 1000, riskPercent: 1, entryPrice: 100, stopLossPrice: 95, valuePerPriceUnitPerLot: 1, fixedCosts: -1 })).toThrow();
  });
});
