/** Parses a decimal typed with comma or dot ("1,459" or "1.459"). Empty or invalid -> undefined. */
export function parseDecimal(text: string): number | undefined {
  const normalized = text.trim().replace(',', '.');
  if (!/^\d+(\.\d+)?$/.test(normalized)) return undefined;
  return Number(normalized);
}

/** Number back into an editable input with Spanish decimal comma: 35.5 -> '35,5'; null -> ''. */
export function decimalToInput(value: number | null): string {
  return value === null ? '' : String(value).replace('.', ',');
}

/** Local calendar date as 'YYYY-MM-DD' (not UTC, so late-night entries keep their day). */
export function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** 'YYYY-MM-DD' -> local Date at midnight. */
export function fromIsoDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** Default locale for the formatters; the app passes the current language's locale. */
const DEFAULT_LOCALE = 'es-ES';

/** '2026-12-03' -> '3 dic 2026' */
export function formatDate(iso: string, locale: string = DEFAULT_LOCALE): string {
  return fromIsoDate(iso).toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' });
}

/** '2026-12' -> 'Diciembre de 2026' (es) / 'December 2026' (en) */
export function formatMonth(month: string, locale: string = DEFAULT_LOCALE): string {
  const [y, m] = month.split('-').map(Number);
  const text = new Date(y, m - 1, 1).toLocaleDateString(locale, { month: 'long', year: 'numeric' });
  return text.charAt(0).toLocaleUpperCase(locale) + text.slice(1);
}

/** 52.3 -> '52,30 €' (es) / '€52.30' (en) */
export function formatEuro(amount: number, locale: string = DEFAULT_LOCALE): string {
  return amount.toLocaleString(locale, { style: 'currency', currency: 'EUR' });
}

/** 1.459 -> '1,459 €/L' */
export function formatPricePerLiter(price: number, locale: string = DEFAULT_LOCALE): string {
  const amount = price.toLocaleString(locale, {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 3,
    maximumFractionDigits: 3,
  });
  return `${amount}/L`;
}

/** 35.5 -> '35,50 L' */
export function formatLiters(liters: number, locale: string = DEFAULT_LOCALE): string {
  return `${liters.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} L`;
}

/** 6.84 -> '6,8 L/100 km' */
export function formatConsumption(value: number, locale: string = DEFAULT_LOCALE): string {
  return `${value.toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} L/100 km`;
}

/** 123456 -> '123.456 km'; null -> '—' */
export function formatKm(km: number | null, locale: string = DEFAULT_LOCALE): string {
  return km === null ? '—' : `${km.toLocaleString(locale)} km`;
}

/** 0.42 -> '420 m'; 3.27 -> '3,3 km' */
export function formatDistance(km: number, locale: string = DEFAULT_LOCALE): string {
  if (km < 1) return `${(Math.round(km * 20) * 50).toLocaleString(locale)} m`;
  return `${km.toLocaleString(locale, { maximumFractionDigits: km < 10 ? 1 : 0 })} km`;
}

/** An ISO timestamp -> '15 dic, 9:25' */
export function formatDateTime(iso: string, locale: string = DEFAULT_LOCALE): string {
  return new Date(iso).toLocaleString(locale, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

/** The formatters above, bound to one locale. */
export function makeFormatters(locale: string) {
  return {
    locale,
    date: (iso: string) => formatDate(iso, locale),
    month: (month: string) => formatMonth(month, locale),
    euro: (amount: number) => formatEuro(amount, locale),
    pricePerLiter: (price: number) => formatPricePerLiter(price, locale),
    liters: (liters: number) => formatLiters(liters, locale),
    consumption: (value: number) => formatConsumption(value, locale),
    km: (km: number | null) => formatKm(km, locale),
    distance: (km: number) => formatDistance(km, locale),
    dateTime: (iso: string) => formatDateTime(iso, locale),
  };
}

export type Formatters = ReturnType<typeof makeFormatters>;
