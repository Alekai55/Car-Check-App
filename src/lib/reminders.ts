import { fromIsoDate } from '@/lib/format';

export type Reminder = { id: string; title: string; dueOn: string; kind: 'before' | 'due'; at: Date };

/** Days before the due date for the early reminder, and the hour both go off. */
export const REMIND_DAYS_BEFORE = 7;
export const REMIND_HOUR = 10;

/**
 * A reminder a week before and another on the day (10:00), only those still ahead.
 * iOS keeps at most 64 pending notifications; the nearest ones are kept.
 */
export function planReminders(items: { id: string; title: string; dueOn: string }[], now: Date): Reminder[] {
  const reminders: Reminder[] = [];
  for (const item of items) {
    const due = fromIsoDate(item.dueOn);
    due.setHours(REMIND_HOUR, 0, 0, 0);
    const before = new Date(due);
    before.setDate(before.getDate() - REMIND_DAYS_BEFORE);
    if (before > now) reminders.push({ ...item, kind: 'before', at: before });
    if (due > now) reminders.push({ ...item, kind: 'due', at: due });
  }
  return reminders.sort((a, b) => a.at.getTime() - b.at.getTime()).slice(0, 60);
}
