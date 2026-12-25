import { describe, expect, it } from "vitest";
import { calculateInstrumentPips, calculateTicks, calculateTradePnl, convertCurrency } from "../src/instrument.js";
import type { InstrumentSpec } from "../src/instrument.js";

const goldLikeSpec: InstrumentSpec = {
  symbol: "XAUUSD", assetClass: "metal", priceIncrement: 0.01,
  valuePerPriceUnitPerLot: 100, lotStep: 0.01,
};

describe("instrument-aware calculations", () => {
  it("uses the configured tick size instead of assuming a universal point", () => {
    expect(calculateTicks(1.25, goldLikeSpec)).toBe(125);
  });
  it("requires an explicit pip convention", () => {
    expect(() => calculateInstrumentPips(0.5, goldLikeSpec)).toThrow();
    expect(calculateInstrumentPips(0.001, { ...goldLikeSpec, pipSize: 0.0001 })).toBeCloseTo(10);
  });
  it("converts currencies only with an explicitly supplied rate", () => {
    expect(convertCurrency(10, 600)).toBe(6000);
  });
  it("calculates net long P&L after fees and swap", () => {
    const result = calculateTradePnl({
      direction: "long", entryFillPrice: 2000, exitFillPrice: 2002,
      lots: 0.1, valuePerPriceUnitPerLot: 100, commissions: 2, swap: -1,
    });
    expect(result.grossPnl).toBe(20);
    expect(result.totalCosts).toBe(3);
    expect(result.netPnl).toBe(17);
  });
  it("calculates short P&L", () => {
    expect(calculateTradePnl({
      direction: "short", entryFillPrice: 100, exitFillPrice: 98,
      lots: 1, valuePerPriceUnitPerLot: 5,
    }).netPnl).toBe(10);
  });
});
