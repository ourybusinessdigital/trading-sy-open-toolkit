export interface ClosedTrade {
  pnl: number;
}

export interface JournalStatistics {
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  breakevenTrades: number;
  winRatePercent: number;
  netPnl: number;
  grossProfit: number;
  grossLoss: number;
  averageWin: number;
  averageLoss: number;
  profitFactor: number | null;
}

export function calculateJournalStatistics(trades: ClosedTrade[]): JournalStatistics {
  if (!Array.isArray(trades) || trades.some((trade) => !Number.isFinite(trade.pnl))) {
    throw new RangeError("Trades must be an array of finite P&L values.");
  }
  const wins = trades.filter((trade) => trade.pnl > 0);
  const losses = trades.filter((trade) => trade.pnl < 0);
  const breakeven = trades.filter((trade) => trade.pnl === 0);
  const grossProfit = wins.reduce((sum, trade) => sum + trade.pnl, 0);
  const grossLoss = Math.abs(losses.reduce((sum, trade) => sum + trade.pnl, 0));
  const totalTrades = trades.length;
  return {
    totalTrades,
    winningTrades: wins.length,
    losingTrades: losses.length,
    breakevenTrades: breakeven.length,
    winRatePercent: totalTrades === 0 ? 0 : (wins.length / totalTrades) * 100,
    netPnl: grossProfit - grossLoss,
    grossProfit,
    grossLoss,
    averageWin: wins.length === 0 ? 0 : grossProfit / wins.length,
    averageLoss: losses.length === 0 ? 0 : grossLoss / losses.length,
    profitFactor: grossLoss === 0 ? (grossProfit > 0 ? null : 0) : grossProfit / grossLoss,
  };
}
