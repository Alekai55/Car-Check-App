import { toIsoDate } from '@/lib/format';
import { daysBetween, SOON_DAYS } from '@/lib/maintenance';

/** Something with a date to look out for: a maintenance item or an expiring document. */
export type Upcoming = { title: string; dueOn: string };
export type UpcomingStatus = 'ok' | 'soon' | 'overdue';

/** The nearest date among maintenance and documents (overdue ones first), or null. */
export function nextUpcoming(
  items: Upcoming[],
  today: Date = new Date(),
): (Upcoming & { days: number; status: UpcomingStatus }) | null {
  const todayIso = toIsoDate(today);
  let best: (Upcoming & { days: number }) | null = null;
  for (const item of items) {
    const days = daysBetween(todayIso, item.dueOn);
    if (!best || days < best.days) best = { ...item, days };
  }
  if (!best) return null;
  const status: UpcomingStatus = best.days < 0 ? 'overdue' : best.days <= SOON_DAYS ? 'soon' : 'ok';
  return { ...best, status };
}

/** Widget colours: fixed, so the widget looks the same on any wallpaper (Car-Check green). */
export const WIDGET_COLORS = {
  background: '#12351F',
  text: '#FFFFFF',
  secondary: '#B7E4C7',
  ok: '#4ADE80',
  soon: '#FFB74D',
  overdue: '#FF8A80',
} as const;
