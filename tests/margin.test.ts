import { describe, expect, it } from "vitest";
import { calculateMarginFromExposure, calculateRequiredMargin } from "../src/margin.js";
describe("margin estimates", () => {
  it("calculates margin from explicit notional and leverage", () => expect(calculateRequiredMargin({ notionalValueInAccountCurrency: 10000, leverage: 20 })).toBe(500));
  it("calculates margin from explicit contract exposure and rate", () => expect(calculateMarginFromExposure({ quantity: 2, contractValueInAccountCurrency: 5000, marginRate: 0.05 })).toBe(500));
  it("rejects invalid leverage and margin rates", () => {
    expect(() => calculateRequiredMargin({ notionalValueInAccountCurrency: 1000, leverage: 0 })).toThrow();
    expect(() => calculateMarginFromExposure({ quantity: 1, contractValueInAccountCurrency: 1000, marginRate: 1.2 })).toThrow();
  });
});
