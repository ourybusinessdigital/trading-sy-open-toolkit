export interface ClosedTrade { pnl: number; rMultiple?: number; }
export interface EquityCurvePoint {
  tradeNumber: number; tradePnl: number; equity: number; peakEquity: number;
  drawdownAmount: number; drawdownPercent: number;
}
export interface EquityCurve {
  startingBalance: number; endingBalance: number; points: EquityCurvePoint[];
  maximumDrawdownAmount: number; maximumDrawdownPercent: number;
}
export interface JournalStatistics {
  totalTrades: number; winningTrades: number; losingTrades: number; breakevenTrades: number;
  winRatePercent: number; netPnl: number; grossProfit: number; grossLoss: number;
  averageWin: number; averageLoss: number; expectancyPerTrade: number; profitFactor: number | null;
  bestTrade: number | null; worstTrade: number | null; longestWinningStreak: number;
  longestLosingStreak: number; averageRMultiple: number | null;
  maximumDrawdownAmount: number | null; maximumDrawdownPercent: number | null;
}
function validateTrades(trades: ClosedTrade[]): void {
  if (!Array.isArray(trades) || trades.some((trade) => !trade || !Number.isFinite(trade.pnl) ||
    (trade.rMultiple !== undefined && !Number.isFinite(trade.rMultiple)))) {
    throw new RangeError("Trades must contain finite P&L values and finite optional R multiples.");
  }
}
export function calculateEquityCurve(trades: ClosedTrade[], startingBalance: number): EquityCurve {
  validateTrades(trades);
  if (!Number.isFinite(startingBalance) || startingBalance <= 0) throw new RangeError("startingBalance must be a finite number greater than zero.");
  let equity = startingBalance;
  let peakEquity = startingBalance;
  let maximumDrawdownAmount = 0;
  let maximumDrawdownPercent = 0;
  const points = trades.map((trade, index): EquityCurvePoint => {
    equity += trade.pnl;
    if (!Number.isFinite(equity)) throw new RangeError("Equity calculation overflowed.");
    peakEquity = Math.max(peakEquity, equity);
    const drawdownAmount = peakEquity - equity;
    const drawdownPercent = peakEquity > 0 ? (drawdownAmount / peakEquity) * 100 : 0;
    maximumDrawdownAmount = Math.max(maximumDrawdownAmount, drawdownAmount);
    maximumDrawdownPercent = Math.max(maximumDrawdownPercent, drawdownPercent);
    return { tradeNumber: index + 1, tradePnl: trade.pnl, equity, peakEquity, drawdownAmount, drawdownPercent };
  });
  return { startingBalance, endingBalance: equity, points, maximumDrawdownAmount, maximumDrawdownPercent };
}
export function calculateJournalStatistics(trades: ClosedTrade[], startingBalance?: number): JournalStatistics {
  validateTrades(trades);
  if (startingBalance !== undefined && (!Number.isFinite(startingBalance) || startingBalance <= 0)) throw new RangeError("startingBalance must be a finite number greater than zero.");
  const wins = trades.filter((trade) => trade.pnl > 0);
  const losses = trades.filter((trade) => trade.pnl < 0);
  const breakeven = trades.filter((trade) => trade.pnl === 0);
  const grossProfit = wins.reduce((sum, trade) => sum + trade.pnl, 0);
  const grossLoss = Math.abs(losses.reduce((sum, trade) => sum + trade.pnl, 0));
  const totalTrades = trades.length;
  let currentWinStreak = 0, currentLossStreak = 0, longestWinningStreak = 0, longestLosingStreak = 0;
  for (const trade of trades) {
    if (trade.pnl > 0) { currentWinStreak++; currentLossStreak = 0; }
    else if (trade.pnl < 0) { currentLossStreak++; currentWinStreak = 0; }
    else { currentWinStreak = 0; currentLossStreak = 0; }
    longestWinningStreak = Math.max(longestWinningStreak, currentWinStreak);
    longestLosingStreak = Math.max(longestLosingStreak, currentLossStreak);
  }
  const rMultiples = trades.map((trade) => trade.rMultiple).filter((value): value is number => value !== undefined);
  const curve = startingBalance === undefined ? undefined : calculateEquityCurve(trades, startingBalance);
  return {
    totalTrades, winningTrades: wins.length, losingTrades: losses.length, breakevenTrades: breakeven.length,
    winRatePercent: totalTrades === 0 ? 0 : wins.length / totalTrades * 100,
    netPnl: grossProfit - grossLoss, grossProfit, grossLoss,
    averageWin: wins.length === 0 ? 0 : grossProfit / wins.length,
    averageLoss: losses.length === 0 ? 0 : grossLoss / losses.length,
    expectancyPerTrade: totalTrades === 0 ? 0 : (grossProfit - grossLoss) / totalTrades,
    profitFactor: grossLoss === 0 ? (grossProfit > 0 ? null : 0) : grossProfit / grossLoss,
    bestTrade: totalTrades === 0 ? null : Math.max(...trades.map((trade) => trade.pnl)),
    worstTrade: totalTrades === 0 ? null : Math.min(...trades.map((trade) => trade.pnl)),
    longestWinningStreak, longestLosingStreak,
    averageRMultiple: rMultiples.length === 0 ? null : rMultiples.reduce((sum, value) => sum + value, 0) / rMultiples.length,
    maximumDrawdownAmount: curve?.maximumDrawdownAmount ?? null,
    maximumDrawdownPercent: curve?.maximumDrawdownPercent ?? null,
  };
}
