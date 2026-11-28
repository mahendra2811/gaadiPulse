import { domainCopy as c } from "@/src/lib/domainCopy";
import { getLocale } from "@/src/lib/i18n";
import {
  currencies,
  parseMinorUnits,
  type CurrencyCode,
  minorUnitsDecimal,
  solveCurrencyFuel,
  formatMinorUnits,
} from "./currency";
export function paise(value: string): number {
  if (!/^\d+(\.\d{1,2})?$/.test(value.trim())) throw new Error(c.amount);
  const [whole, fraction = ""] = value.trim().split(".");
  const result = BigInt(whole) * 100n + BigInt(fraction.padEnd(2, "0"));
  if (result <= 0n || result > BigInt(Number.MAX_SAFE_INTEGER))
    throw new Error(c.positiveAmount);
  return Number(result);
}
export function money(value: number) {
  return new Intl.NumberFormat(getLocale(), {
    style: "currency",
    currency: "INR",
  }).format(value / 100);
}

export function moneyIn(
  value: number,
  currency: CurrencyCode = "INR",
  locale: string = getLocale(),
) {
  return formatMinorUnits(value, currency, locale);
}

/** Whole-unit, compact money display for dense Insights cards and charts. */
export function insightMoneyIn(
  value: number,
  currency: CurrencyCode = "INR",
  locale: string = getLocale(),
) {
  if (!Number.isFinite(value) || !Number.isSafeInteger(Math.trunc(value)))
    throw new Error(c.amount);
  const decimals = currencies[currency].decimals;
  const factor = 10n ** BigInt(decimals);
  const minor = BigInt(Math.trunc(value));
  const major = minor / factor;
  const abs = major < 0n ? -major : major;
  const divisor =
    currency === "INR" && abs >= 10_000_000n
      ? 10_000_000n
      : currency === "INR" && abs >= 100_000n
        ? 100_000n
        : 1n;
  const number = Number(major / divisor);
  const compact =
    divisor === 10_000_000n ? " Cr" : divisor === 100_000n ? " L" : "";
  const formatted = new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(number);
  return `${formatted}${compact}`;
}

export function parseMoney(value: string, currency: CurrencyCode = "INR") {
  return parseMinorUnits(value, currency);
}

export function decimalMoney(value: number, currency: CurrencyCode = "INR") {
  return minorUnitsDecimal(value, currency);
}

export { solveCurrencyFuel };
const rounded = (n: bigint, d: bigint) => (n + d / 2n) / d;
export function solveFuel(amount: string, quantity: string, price: string) {
  let a = amount ? BigInt(paise(amount)) : null;
  let q: bigint | null = null;
  let p = price ? BigInt(paise(price)) : null;
  if (quantity) {
    if (!/^\d+(\.\d{1,3})?$/.test(quantity)) throw new Error(c.quantity);
    const [whole, fraction = ""] = quantity.split(".");
    q = BigInt(whole) * 1000n + BigInt(fraction.padEnd(3, "0"));
    if (q <= 0n || q > 1000000000n) throw new Error(c.quantity);
  }
  if ([a, q, p].filter((v) => v !== null).length < 2)
    throw new Error(c.twoValues);
  if (a === null) a = rounded(q! * p!, 1000n);
  else if (q === null) q = rounded(a * 1000n, p!);
  else if (p === null) p = rounded(a * 1000n, q);
  const expected = rounded(q! * p!, 1000n);
  const difference = a > expected ? a - expected : expected - a;
  const tolerance = (q! + 1999n) / 2000n;
  if (difference > (tolerance > 1n ? tolerance : 1n))
    throw new Error(c.inconsistentFuel);
  if (
    a <= 0n ||
    q! <= 0n ||
    q! > 1000000000n ||
    p! <= 0n ||
    a > BigInt(Number.MAX_SAFE_INTEGER) ||
    p! > BigInt(Number.MAX_SAFE_INTEGER)
  )
    throw new Error(c.rounding);
  return {
    amount_paise: Number(a),
    quantity: Number(q) / 1000,
    unit_price_paise: Number(p),
  };
}
export function nonnegativePaise(value: string) {
  return /^0+(\.0{1,2})?$/.test(value.trim()) ? 0 : paise(value);
}
