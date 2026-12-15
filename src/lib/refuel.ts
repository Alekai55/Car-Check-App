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
};

export const EMPTY_REFUEL_FORM = (): RefuelForm => ({
  date: new Date(),
  liters: '',
  pricePerLiter: '',
  odometerKm: '',
  isFullTank: true,
});

/** Stored refuel -> editable form values. */
export function refuelToForm(refuel: Refuel): RefuelForm {
  return {
    date: fromIsoDate(refuel.date),
    liters: decimalToInput(refuel.liters),
    pricePerLiter: decimalToInput(refuel.pricePerLiter),
    odometerKm: String(refuel.odometerKm),
    isFullTank: refuel.isFullTank,
  };
}

export type RefuelValidation = { ok: true; refuel: NewRefuel } | { ok: false; error: TranslationKey };

/** Amount paid, rounded to cents. */
export function refuelTotal(liters: number, pricePerLiter: number): number {
  return Math.round(liters * pricePerLiter * 100) / 100;
}

export function validateRefuel(form: RefuelForm, today: Date = new Date()): RefuelValidation {
  const liters = parseDecimal(form.liters);
  const pricePerLiter = parseDecimal(form.pricePerLiter);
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
