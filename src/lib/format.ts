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

/** '2026-12-03' -> '3 dic 2026' */
export function formatDate(iso: string): string {
  return fromIsoDate(iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
}

/** 52.3 -> '52,30 €' */
export function formatEuro(amount: number): string {
  return `${amount.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
}

/** 1.459 -> '1,459 €/L' */
export function formatPricePerLiter(price: number): string {
  return `${price.toLocaleString('es-ES', { minimumFractionDigits: 3, maximumFractionDigits: 3 })} €/L`;
}

/** 35.5 -> '35,50 L' */
export function formatLiters(liters: number): string {
  return `${liters.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} L`;
}

/** 123456 -> '123.456 km'; null -> '—' */
export function formatKm(km: number | null): string {
  return km === null ? '—' : `${km.toLocaleString('es-ES')} km`;
}
