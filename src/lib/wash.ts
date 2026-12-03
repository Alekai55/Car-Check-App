import type { NewWash, Wash, WashPlace, WashType } from '@/db/washes';
import { decimalToInput, fromIsoDate, parseDecimal, toIsoDate } from '@/lib/format';

export const WASH_TYPE_LABELS: Record<WashType, string> = {
  exterior: 'Exterior',
  interior: 'Interior',
  full: 'Completo',
};

export const WASH_PLACE_LABELS: Record<WashPlace, string> = {
  tunnel: 'Túnel',
  self_service: 'Boxes',
  hand: 'A mano',
};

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

export type WashValidation = { ok: true; wash: NewWash } | { ok: false; error: string };

export function validateWash(form: WashForm, today: Date = new Date()): WashValidation {
  let price: number | null = null;
  if (form.price.trim() !== '') {
    const parsed = parseDecimal(form.price);
    if (parsed === undefined) return { ok: false, error: 'El precio debe ser un número (por ejemplo 6,50).' };
    price = parsed;
  }

  const date = toIsoDate(form.date);
  if (date > toIsoDate(today)) return { ok: false, error: 'La fecha no puede ser futura.' };

  const notes = form.notes.trim() || null;
  return { ok: true, wash: { date, type: form.type, place: form.place, price, notes } };
}

/** Whole days between a 'YYYY-MM-DD' date and today (0 = today). */
export function daysSince(iso: string, today: Date = new Date()): number {
  const start = fromIsoDate(iso);
  const end = fromIsoDate(toIsoDate(today));
  return Math.round((end.getTime() - start.getTime()) / 86_400_000);
}

/** 0 -> 'hoy', 1 -> 'ayer', n -> 'hace n días' */
export function formatDaysAgo(days: number): string {
  if (days <= 0) return 'hoy';
  if (days === 1) return 'ayer';
  return `hace ${days} días`;
}
