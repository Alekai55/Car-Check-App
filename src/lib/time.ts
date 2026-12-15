import type { Message } from '@/i18n';
import { fromIsoDate, toIsoDate } from '@/lib/format';

/** Whole days between a 'YYYY-MM-DD' date and today (0 = today, negative = in the future). */
export function daysSince(iso: string, today: Date = new Date()): number {
  const start = fromIsoDate(iso);
  const end = fromIsoDate(toIsoDate(today));
  return Math.round((end.getTime() - start.getTime()) / 86_400_000);
}

/** Rounds days the way people say it: days up to 13, then weeks, months (from 60) and years. */
function rounded(days: number): { unit: 'days' | 'weeks' | 'months' | 'years'; count: number } {
  if (days < 14) return { unit: 'days', count: days };
  if (days < 60) return { unit: 'weeks', count: Math.floor(days / 7) };
  if (days < 365) return { unit: 'months', count: Math.floor(days / 30.44) };
  return { unit: 'years', count: Math.floor(days / 365.25) };
}

/** 0 -> 'today', 1 -> 'yesterday', 45 -> '6 weeks ago'. */
export function timeAgo(days: number): Message {
  if (days <= 0) return { key: 'ago.today' };
  if (days === 1) return { key: 'ago.yesterday' };
  const { unit, count } = rounded(days);
  return { key: `ago.${unit}`, params: { count } };
}

/** 0 -> 'today', 1 -> 'tomorrow', 45 -> 'in 6 weeks'. */
export function timeUntil(days: number): Message {
  if (days <= 0) return { key: 'in.today' };
  if (days === 1) return { key: 'in.tomorrow' };
  const { unit, count } = rounded(days);
  return { key: `in.${unit}`, params: { count } };
}
