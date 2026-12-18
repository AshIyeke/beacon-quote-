/** Formats an amount in its currency, e.g. ₦1,849,000 or $1,233. */
export function money(amount: number, currency = "NGN") {
  const symbol: Record<string, string> = { NGN: "₦", USD: "$", GBP: "£", EUR: "€" };
  const rounded = Math.round(amount);
  return (symbol[currency] ?? currency + " ") + rounded.toLocaleString("en-NG");
}

export type QuoteLine = {
  option_id: string | null;
  qty: number;
  unit_price: number; // always stored in NGN
};

/**
 * Works out a quote's totals for one option.
 * Lines with option_id = null belong to every option.
 * Prices are stored in NGN and converted with fx_rate (naira per unit of currency).
 */
export function quoteTotals(
  lines: QuoteLine[],
  opts: {
    optionId?: string | null;
    taxRate?: number;
    discountPct?: number;
    surchargePct?: number;
    fxRate?: number;
  },
) {
  const fx = opts.fxRate && opts.fxRate > 0 ? opts.fxRate : 1;
  const inOption = lines.filter(
    (l) => l.option_id === null || !opts.optionId || l.option_id === opts.optionId,
  );
  const subtotal = inOption.reduce((sum, l) => sum + Number(l.qty) * Number(l.unit_price), 0) / fx;
  const discount = subtotal * ((opts.discountPct ?? 0) / 100);
  const surcharge = subtotal * ((opts.surchargePct ?? 0) / 100);
  const net = subtotal - discount + surcharge;
  const tax = net * (opts.taxRate ?? 0);
  return { subtotal, discount, surcharge, net, tax, total: net + tax };
}
