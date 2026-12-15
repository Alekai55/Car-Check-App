import type { NewRefuel, Refuel } from '@/db/refuels';
import { decimalToInput, fromIsoDate, parseDecimal, toIsoDate } from '@/lib/format';
import type { TranslationKey } from '@/i18n';
import { parseKm } from '@/lib/vehicle';

export type RefuelForm = {
  date: Date;
  liters: string;
  pricePerLiter: string;
  odometerKm: string;
  isFullTank: boolean;
  /** Amount paid, optional: with the price it gives the litres (what the receipt shows). */
  total: string;
};

export const EMPTY_REFUEL_FORM = (): RefuelForm => ({
  date: new Date(),
  liters: '',
  pricePerLiter: '',
  odometerKm: '',
  isFullTank: true,
  total: '',
});

/** Stored refuel -> editable form values. */
export function refuelToForm(refuel: Refuel): RefuelForm {
  return {
    date: fromIsoDate(refuel.date),
    liters: decimalToInput(refuel.liters),
    pricePerLiter: decimalToInput(refuel.pricePerLiter),
    odometerKm: String(refuel.odometerKm),
    isFullTank: refuel.isFullTank,
    total: '',
  };
}

/** A new refuel like this one ("Duplicate"): same litres, price and tank, today, km to type. */
export function duplicateRefuelForm(refuel: Refuel, today: Date = new Date()): RefuelForm {
  return { ...refuelToForm(refuel), date: today, odometerKm: '' };
}

export type RefuelValidation = { ok: true; refuel: NewRefuel } | { ok: false; error: TranslationKey };

/** Amount paid, rounded to cents. */
export function refuelTotal(liters: number, pricePerLiter: number): number {
  return Math.round(liters * pricePerLiter * 100) / 100;
}

/**
 * What the form can work out from what has been typed: the total from litres × price,
 * or the litres from total ÷ price when the litres are empty.
 */
export function refuelPreview(form: RefuelForm): { liters: number | null; total: number | null } {
  const liters = parseDecimal(form.liters);
  const price = parseDecimal(form.pricePerLiter);
  const total = parseDecimal(form.total);
  if (liters !== undefined && price !== undefined && price > 0) return { liters, total: refuelTotal(liters, price) };
  if (form.liters.trim() === '' && total !== undefined && price !== undefined && price > 0) {
    return { liters: Math.round((total / price) * 100) / 100, total };
  }
  return { liters: liters ?? null, total: total ?? null };
}

export function validateRefuel(form: RefuelForm, today: Date = new Date()): RefuelValidation {
  const pricePerLiter = parseDecimal(form.pricePerLiter);
  const liters = form.liters.trim() === '' ? (refuelPreview(form).liters ?? undefined) : parseDecimal(form.liters);
  const odometerKm = parseKm(form.odometerKm);

  if (liters === undefined || liters <= 0) return { ok: false, error: 'error.refuelLiters' };
  if (liters > 200) return { ok: false, error: 'error.refuelLitersHigh' };
  if (pricePerLiter === undefined || pricePerLiter <= 0)
    return { ok: false, error: 'error.refuelPrice' };
  if (pricePerLiter > 10) return { ok: false, error: 'error.refuelPriceHigh' };
  if (odometerKm === undefined || odometerKm === null || odometerKm <= 0)
    return { ok: false, error: 'error.refuelKm' };

  const date = toIsoDate(form.date);
  if (date > toIsoDate(today)) return { ok: false, error: 'error.dateFuture' };

  return { ok: true, refuel: { date, liters, pricePerLiter, odometerKm, isFullTank: form.isFullTank } };
}

/**
 * A refuel on or before this one's date with more km: almost always a typo, and it would
 * break the consumption figures. Returns that refuel so the form can ask before saving.
 */
export function odometerConflict<T extends NewRefuel & { id: number }>(
  refuels: T[],
  refuel: NewRefuel,
  excludeId: number | null,
): T | null {
  let conflict: T | null = null;
  for (const other of refuels) {
    if (other.id === excludeId || other.date > refuel.date || other.odometerKm <= refuel.odometerKm) continue;
    if (!conflict || other.odometerKm > conflict.odometerKm) conflict = other;
  }
  return conflict;
}
