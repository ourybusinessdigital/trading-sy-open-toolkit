import type { TradeDirection } from "./risk.js";

export type AssetClass = "forex" | "metal" | "index" | "crypto" | "stock" | "future" | "other";

/**
 * Broker-supplied instrument metadata. Values are deliberately explicit:
 * contract size and tick value differ between brokers and symbols.
 */
export interface InstrumentSpec {
  symbol: string;
  assetClass: AssetClass;
  priceIncrement: number;
  /** Optional pip size. Do not assume all FX symbols use the same pip convention. */
  pipSize?: number;
  /** Account-currency value of one full price unit for one lot/contract. */
  valuePerPriceUnitPerLot: number;
  lotStep: number;
  minLots?: number;
  maxLots?: number;
}

function positive(value: number, name: string): void {
  if (!Number.isFinite(value) || value <= 0) throw new RangeError(`${name} must be greater than zero.`);
}

export function validateInstrumentSpec(spec: InstrumentSpec): InstrumentSpec {
  if (!spec.symbol.trim()) throw new RangeError("symbol is required.");
  positive(spec.priceIncrement, "priceIncrement");
  positive(spec.valuePerPriceUnitPerLot, "valuePerPriceUnitPerLot");
  positive(spec.lotStep, "lotStep");
  if (spec.pipSize !== undefined) positive(spec.pipSize, "pipSize");
  if (spec.minLots !== undefined) positive(spec.minLots, "minLots");
  if (spec.maxLots !== undefined) positive(spec.maxLots, "maxLots");
  if (spec.minLots !== undefined && spec.maxLots !== undefined && spec.minLots > spec.maxLots) {
    throw new RangeError("minLots cannot exceed maxLots.");
  }
  return spec;
}

export function calculateTicks(priceDistance: number, spec: InstrumentSpec): number {
  validateInstrumentSpec(spec);
  if (!Number.isFinite(priceDistance) || priceDistance < 0) throw new RangeError("priceDistance must be non-negative.");
  return priceDistance / spec.priceIncrement;
}

export function calculateInstrumentPips(priceDistance: number, spec: InstrumentSpec): number {
  validateInstrumentSpec(spec);
  if (spec.pipSize === undefined) throw new RangeError("This instrument has no pipSize configured.");
  if (!Number.isFinite(priceDistance) || priceDistance < 0) throw new RangeError("priceDistance must be non-negative.");
  return priceDistance / spec.pipSize;
}

/** Converts an amount using a caller-supplied rate: target currency units per source unit. */
export function convertCurrency(amount: number, targetPerSourceRate: number): number {
  if (!Number.isFinite(amount)) throw new RangeError("amount must be finite.");
  positive(targetPerSourceRate, "targetPerSourceRate");
  return amount * targetPerSourceRate;
}

export interface TradePnlInput {
  direction: TradeDirection;
  entryFillPrice: number;
  exitFillPrice: number;
  lots: number;
  valuePerPriceUnitPerLot: number;
  /** Total round-trip commissions in account currency. */
  commissions?: number;
  /** Financing/swap amount in account currency; positive or negative. */
  swap?: number;
  /** Other costs in account currency, including fees not reflected in fill prices. */
  otherCosts?: number;
}

export interface TradePnlResult {
  grossPnl: number;
  totalCosts: number;
  netPnl: number;
}

export function calculateTradePnl(input: TradePnlInput): TradePnlResult {
  const { direction, entryFillPrice, exitFillPrice, lots, valuePerPriceUnitPerLot } = input;
  if (![entryFillPrice, exitFillPrice].every(Number.isFinite)) throw new RangeError("Fill prices must be finite.");
  positive(lots, "lots");
  positive(valuePerPriceUnitPerLot, "valuePerPriceUnitPerLot");
  if (direction !== "long" && direction !== "short") throw new RangeError("direction must be long or short.");
  const commissions = input.commissions ?? 0;
  const swap = input.swap ?? 0;
  const otherCosts = input.otherCosts ?? 0;
  if (![commissions, swap, otherCosts].every(Number.isFinite) || commissions < 0 || otherCosts < 0) {
    throw new RangeError("Commissions and otherCosts must be non-negative; swap may be positive or negative.");
  }
  const signedMove = direction === "long" ? exitFillPrice - entryFillPrice : entryFillPrice - exitFillPrice;
  const grossPnl = signedMove * lots * valuePerPriceUnitPerLot;
  const totalCosts = commissions + otherCosts - swap;
  return { grossPnl, totalCosts, netPnl: grossPnl - totalCosts };
}
