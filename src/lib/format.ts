const whole = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const cents = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 });
const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

/** $1,234 — or $4.20 for small amounts, so a $3 bill doesn't read as "$3". */
export function usd(n: number): string {
  return Math.abs(n) < 100 ? cents.format(n) : whole.format(n);
}

/** 40K, 1.2M */
export function count(n: number): string {
  return compact.format(n);
}

export function percent(fraction: number): string {
  return `${Math.round(fraction * 100)}%`;
}
