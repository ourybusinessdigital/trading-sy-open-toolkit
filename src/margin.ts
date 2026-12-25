function positive(value: number, name: string): void {
  if (!Number.isFinite(value) || value <= 0) throw new RangeError(`${name} must be a finite number greater than zero.`);
}
/** Estimates margin from caller-supplied account-currency notional and leverage. */
export function calculateRequiredMargin(input: { notionalValueInAccountCurrency: number; leverage: number }): number {
  positive(input.notionalValueInAccountCurrency, "notionalValueInAccountCurrency");
  positive(input.leverage, "leverage");
  const margin = input.notionalValueInAccountCurrency / input.leverage;
  if (!Number.isFinite(margin)) throw new RangeError("Margin calculation overflowed.");
  return margin;
}
/** Estimates margin from explicit quantity, account-currency contract value and margin rate (e.g. 0.05 for 5%). */
export function calculateMarginFromExposure(input: { quantity: number; contractValueInAccountCurrency: number; marginRate: number }): number {
  positive(input.quantity, "quantity");
  positive(input.contractValueInAccountCurrency, "contractValueInAccountCurrency");
  if (!Number.isFinite(input.marginRate) || input.marginRate <= 0 || input.marginRate > 1) throw new RangeError("marginRate must be greater than zero and no greater than one.");
  const margin = input.quantity * input.contractValueInAccountCurrency * input.marginRate;
  if (!Number.isFinite(margin)) throw new RangeError("Margin calculation overflowed.");
  return margin;
}
