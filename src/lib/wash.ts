import type { NewWash, Wash, WashPlace, WashType } from '@/db/washes';
import type { TranslationKey } from '@/i18n';
import { decimalToInput, fromIsoDate, parseDecimal, toIsoDate } from '@/lib/format';

/** Stored keys, in the order shown. Labels: `washes.type.<key>` / `washes.place.<key>`. */
export const WASH_TYPES: readonly WashType[] = ['exterior', 'interior', 'full'];
export const WASH_PLACES: readonly WashPlace[] = ['tunnel', 'self_service', 'hand'];

export const washTypeKey = (type: WashType): TranslationKey => `washes.type.${type}`;
export const washPlaceKey = (place: WashPlace): TranslationKey => `washes.place.${place}`;

export type WashForm = {
  date: Date;
  type: WashType;
  place: WashPlace;
  price: string;
  notes: string;
};

export const EMPTY_WASH_FORM = (): WashForm => ({
  date: new Date(),
  type: 'exterior',
  place: 'tunnel',
  price: '',
  notes: '',
});

/** Stored wash -> editable form values. */
export function washToForm(wash: Wash): WashForm {
  return {
    date: fromIsoDate(wash.date),
    type: wash.type,
    place: wash.place,
    price: decimalToInput(wash.price),
    notes: wash.notes ?? '',
  };
}

/** A new wash like this one ("Duplicate"): same type, place and price, today, no notes. */
export function duplicateWashForm(wash: Wash, today: Date = new Date()): WashForm {
  return { ...washToForm(wash), date: today, notes: '' };
}

export type WashValidation = { ok: true; wash: NewWash } | { ok: false; error: TranslationKey };

export function validateWash(form: WashForm, today: Date = new Date()): WashValidation {
  let price: number | null = null;
  if (form.price.trim() !== '') {
    const parsed = parseDecimal(form.price);
    if (parsed === undefined) return { ok: false, error: 'error.washPrice' };
    price = parsed;
  }

  const date = toIsoDate(form.date);
  if (date > toIsoDate(today)) return { ok: false, error: 'error.dateFuture' };

  const notes = form.notes.trim() || null;
  return { ok: true, wash: { date, type: form.type, place: form.place, price, notes } };
}
