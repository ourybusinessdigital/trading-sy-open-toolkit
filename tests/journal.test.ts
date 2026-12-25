import { describe, expect, it } from "vitest";
import { calculateJournalStatistics } from "../src/journal.js";

describe("journal statistics", () => {
  it("calculates performance metrics", () => {
    const stats = calculateJournalStatistics([{ pnl: 20 }, { pnl: -10 }, { pnl: 0 }, { pnl: 30 }]);
    expect(stats.totalTrades).toBe(4);
    expect(stats.winningTrades).toBe(2);
    expect(stats.winRatePercent).toBe(50);
    expect(stats.netPnl).toBe(40);
    expect(stats.profitFactor).toBe(5);
  });
  it("handles an empty journal", () => expect(calculateJournalStatistics([]).totalTrades).toBe(0));
});
