import { describe, expect, it } from "vitest";
import { calculatePipsOrPoints, calculateRiskAmount, calculateRiskReward } from "../src/risk.js";

describe("risk calculations", () => {
  it("calculates the risk amount", () => expect(calculateRiskAmount(1000, 1)).toBe(10));
  it("converts a price distance to pips or points", () => expect(calculatePipsOrPoints(0.002, 0.0001)).toBeCloseTo(20));
  it("calculates long risk/reward", () => {
    expect(calculateRiskReward({ direction: "long", entryPrice: 100, stopLossPrice: 95, takeProfitPrice: 115 }).ratio).toBe(3);
  });
  it("calculates short risk/reward", () => {
    expect(calculateRiskReward({ direction: "short", entryPrice: 100, stopLossPrice: 105, takeProfitPrice: 90 }).ratio).toBe(2);
  });
  it("rejects an invalid stop-loss", () => {
    expect(() => calculateRiskReward({ direction: "long", entryPrice: 100, stopLossPrice: 101, takeProfitPrice: 110 })).toThrow();
  });
});
