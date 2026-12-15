import type { NewWash, Wash, WashPlace, WashType } from '@/db/washes';
import type { Message, TranslationKey } from '@/i18n';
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

/** Whole days between a 'YYYY-MM-DD' date and today (0 = today). */
export function daysSince(iso: string, today: Date = new Date()): number {
  const start = fromIsoDate(iso);
  const end = fromIsoDate(toIsoDate(today));
  return Math.round((end.getTime() - start.getTime()) / 86_400_000);
}

/**
 * How long ago, rounded the way people say it: today, yesterday, 5 days,
 * 3 weeks (from 14 days), 2 months (from 60 days), 1 year (from 365 days).
 */
export function timeAgo(days: number): Message {
  if (days <= 0) return { key: 'ago.today' };
  if (days === 1) return { key: 'ago.yesterday' };
  if (days < 14) return { key: 'ago.days', params: { count: days } };
  if (days < 60) return { key: 'ago.weeks', params: { count: Math.floor(days / 7) } };
  if (days < 365) return { key: 'ago.months', params: { count: Math.floor(days / 30.44) } };
  return { key: 'ago.years', params: { count: Math.floor(days / 365.25) } };
}
