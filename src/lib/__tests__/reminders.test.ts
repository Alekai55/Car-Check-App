import { describe, it, expect } from '@jest/globals';

import { MAX_REMINDERS, planReminders } from '@/lib/reminders';

describe('planReminders', () => {
  const item = { id: 'oil', title: 'Aceite', dueOn: '2027-02-01' };

  it('reminds 30, 7 and 1 day before and on the day at 10:00', () => {
    const reminders = planReminders([item], new Date(2026, 11, 15));
    expect(reminders.map((r) => [r.daysBefore, r.kind])).toEqual([
      [30, 'before'],
      [7, 'before'],
      [1, 'before'],
      [0, 'due'],
    ]);
    expect(reminders[0].at).toEqual(new Date(2027, 0, 2, 10));
    expect(reminders[3].at).toEqual(new Date(2027, 1, 1, 10));
  });

  it('skips the ones already past', () => {
    const reminders = planReminders([item], new Date(2027, 0, 28));
    expect(reminders.map((r) => r.daysBefore)).toEqual([1, 0]);
  });

  it('nothing for overdue items', () => {
    expect(planReminders([item], new Date(2027, 1, 2))).toEqual([]);
  });

  it('keeps the nearest ones within the system limit', () => {
    const items = Array.from({ length: 30 }, (_, i) => ({ id: `d${i}`, title: 'Doc', dueOn: `2027-${String((i % 12) + 1).padStart(2, '0')}-15` }));
    const reminders = planReminders(items, new Date(2026, 11, 1));
    expect(reminders).toHaveLength(MAX_REMINDERS);
    for (let i = 1; i < reminders.length; i++) expect(reminders[i].at >= reminders[i - 1].at).toBe(true);
  });
});
