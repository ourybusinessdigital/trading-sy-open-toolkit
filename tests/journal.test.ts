import { describe, expect, it } from "vitest";
import { calculateEquityCurve, calculateJournalStatistics } from "../src/journal.js";
describe("journal statistics", () => {
  it("calculates core performance metrics", () => {
    const stats = calculateJournalStatistics([{ pnl: 20 }, { pnl: -10 }, { pnl: 0 }, { pnl: 30 }]);
    expect(stats.totalTrades).toBe(4); expect(stats.winningTrades).toBe(2); expect(stats.winRatePercent).toBe(50);
    expect(stats.netPnl).toBe(40); expect(stats.profitFactor).toBe(5); expect(stats.expectancyPerTrade).toBe(10);
    expect(stats.bestTrade).toBe(30); expect(stats.worstTrade).toBe(-10);
  });
  it("calculates streaks and average R from supplied values only", () => {
    const stats = calculateJournalStatistics([{ pnl: 10, rMultiple: 1 }, { pnl: 5, rMultiple: 0.5 }, { pnl: -4, rMultiple: -1 }, { pnl: -2, rMultiple: -0.5 }, { pnl: -1 }, { pnl: 0 }, { pnl: 8, rMultiple: 2 }]);
    expect(stats.longestWinningStreak).toBe(2); expect(stats.longestLosingStreak).toBe(3); expect(stats.averageRMultiple).toBe(0.4);
  });
  it("handles empty journals and no-loss profit factor", () => {
    expect(calculateJournalStatistics([]).totalTrades).toBe(0);
    expect(calculateJournalStatistics([{ pnl: 5 }]).profitFactor).toBeNull();
  });
  it("calculates equity and peak-to-trough drawdown", () => {
    const curve = calculateEquityCurve([{ pnl: 100 }, { pnl: -50 }, { pnl: 25 }], 1000);
    expect(curve.endingBalance).toBe(1075); expect(curve.maximumDrawdownAmount).toBe(50);
    expect(curve.maximumDrawdownPercent).toBeCloseTo(50 / 1100 * 100); expect(curve.points[1].peakEquity).toBe(1100);
  });
  it("adds drawdown metrics when starting balance is supplied", () => {
    const stats = calculateJournalStatistics([{ pnl: 100 }, { pnl: -50 }], 1000);
    expect(stats.maximumDrawdownAmount).toBe(50); expect(stats.maximumDrawdownPercent).toBeCloseTo(50 / 1100 * 100);
  });
  it("rejects invalid trades and starting balances", () => {
    expect(() => calculateJournalStatistics([{ pnl: Number.NaN }])).toThrow();
    expect(() => calculateEquityCurve([{ pnl: 1 }], 0)).toThrow();
  });
});
