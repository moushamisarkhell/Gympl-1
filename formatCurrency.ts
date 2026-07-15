/**
 * Formats a raw numeric amount (stored in minor-neutral base units, e.g. rupees)
 * into a human-friendly compact string, e.g. 12500000 -> "₹1.25 Cr".
 * Falls back gracefully for currencies without lakh/crore grouping.
 */
export function formatCurrency(amount: number, symbol = "₹", currency = "INR"): string {
  if (currency === "INR") {
    if (amount >= 10000000) return `${symbol}${(amount / 10000000).toFixed(2)} Cr`;
    if (amount >= 100000) return `${symbol}${(amount / 100000).toFixed(2)} L`;
    return `${symbol}${amount.toLocaleString("en-IN")}`;
  }
  if (amount >= 1000000) return `${symbol}${(amount / 1000000).toFixed(2)}M`;
  if (amount >= 1000) return `${symbol}${(amount / 1000).toFixed(1)}K`;
  return `${symbol}${amount.toLocaleString()}`;
}
