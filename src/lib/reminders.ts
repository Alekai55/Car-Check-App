import { fromIsoDate } from '@/lib/format';

export type Reminder = {
  id: string;
  title: string;
  dueOn: string;
  /** 'before' for the early ones (30, 7 and 1 day before), 'due' on the day itself. */
  kind: 'before' | 'due';
  /** Days before the due date (0 on the day). */
  daysBefore: number;
  at: Date;
};

/** Days before the due date for the early reminders, and the hour they all go off. */
export const REMIND_DAYS_BEFORE = [30, 7, 1] as const;
export const REMIND_HOUR = 10;
/** iOS keeps at most 64 pending notifications; leave room for the system. */
export const MAX_REMINDERS = 60;

/**
 * Reminders 30, 7 and 1 day before and on the day (10:00), only those still ahead.
 * The nearest ones are kept when there are too many.
 */
export function planReminders(items: { id: string; title: string; dueOn: string }[], now: Date): Reminder[] {
  const reminders: Reminder[] = [];
  for (const item of items) {
    const due = fromIsoDate(item.dueOn);
    due.setHours(REMIND_HOUR, 0, 0, 0);
    for (const daysBefore of [...REMIND_DAYS_BEFORE, 0]) {
      const at = new Date(due);
      at.setDate(at.getDate() - daysBefore);
      if (at > now) reminders.push({ ...item, kind: daysBefore === 0 ? 'due' : 'before', daysBefore, at });
    }
  }
  return reminders.sort((a, b) => a.at.getTime() - b.at.getTime()).slice(0, MAX_REMINDERS);
}
