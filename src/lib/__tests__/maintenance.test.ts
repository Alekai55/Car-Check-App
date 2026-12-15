import { describe, it, expect } from '@jest/globals';

import { addMonths, daysBetween, kmPerDay, maintenanceDue, nextItv, validateInterval, type MaintenanceRecord } from '@/lib/maintenance';

describe('addMonths', () => {
  it('clamps to the last day of the month', () => {
    expect(addMonths('2026-01-31', 1)).toBe('2026-02-28');
    expect(addMonths('2028-01-31', 1)).toBe('2028-02-29');
  });

  it('crosses years', () => {
    expect(addMonths('2026-11-15', 14)).toBe('2028-01-15');
  });
});

describe('daysBetween', () => {
  it('counts whole days, negative in the past', () => {
    expect(daysBetween('2026-12-15', '2026-12-25')).toBe(10);
    expect(daysBetween('2026-12-15', '2026-12-01')).toBe(-14);
  });

  it('is not thrown off by daylight saving', () => {
    expect(daysBetween('2026-03-28', '2026-03-30')).toBe(2);
  });
});

describe('nextItv', () => {
  it('first at 4 years', () => {
    expect(nextItv('2024-03-10', null)).toBe('2028-03-10');
  });

  it('every 2 years until 10 years old, then yearly', () => {
    expect(nextItv('2016-05-01', '2022-05-03')).toBe('2024-05-03');
    expect(nextItv('2008-05-01', '2016-05-03')).toBe('2018-05-03');
    expect(nextItv('2008-05-01', '2019-05-03')).toBe('2020-05-03');
  });

  it('unknown without a registration date', () => {
    expect(nextItv(null, '2025-01-01')).toBeNull();
  });
});

describe('kmPerDay', () => {
  const today = new Date(2026, 11, 15);

  it('averages over the readings', () => {
    expect(kmPerDay([{ date: '2026-11-15', odometerKm: 1000 }, { date: '2026-12-15', odometerKm: 2500 }], today)).toBe(50);
  });

  it('needs at least a week of data', () => {
    expect(kmPerDay([{ date: '2026-12-12', odometerKm: 1000 }, { date: '2026-12-15', odometerKm: 1200 }], today)).toBeNull();
    expect(kmPerDay([{ date: '2026-12-12', odometerKm: 1000 }], today)).toBeNull();
  });
});

describe('maintenanceDue', () => {
  const today = new Date(2026, 11, 15);
  const record = (values: Partial<MaintenanceRecord>): MaintenanceRecord => ({
    id: 1,
    date: '2026-01-15',
    type: 'oil',
    odometerKm: 10000,
    cost: null,
    notes: null,
    ...values,
  });

  it('never done', () => {
    const due = maintenanceDue({ type: 'oil', records: [], interval: { months: 12, km: 15000 }, currentKm: 20000, kmPerDay: null, registrationDate: null, today });
    expect(due.status).toBe('never');
  });

  it('soon by date', () => {
    const due = maintenanceDue({ type: 'oil', records: [record({ date: '2026-01-10' })], interval: { months: 12, km: null }, currentKm: null, kmPerDay: null, registrationDate: null, today });
    expect(due.dueDate).toBe('2027-01-10');
    expect(due.status).toBe('soon');
  });

  it('overdue by km, with the date the km will be reached', () => {
    const due = maintenanceDue({ type: 'oil', records: [record({})], interval: { months: 24, km: 15000 }, currentKm: 26000, kmPerDay: 40, registrationDate: null, today });
    expect(due.dueKm).toBe(25000);
    expect(due.status).toBe('overdue');
    expect(due.remindOn).toBe('2026-12-15');
  });

  it('ITV from the registration date', () => {
    const due = maintenanceDue({ type: 'itv', records: [], interval: { months: null, km: null }, currentKm: null, kmPerDay: null, registrationDate: '2024-03-10', today });
    expect(due.dueDate).toBe('2028-03-10');
    expect(due.status).toBe('ok');
  });
});

describe('validateInterval', () => {
  it('accepts months, km or both', () => {
    expect(validateInterval({ months: '12', km: '' })).toEqual({ ok: true, interval: { months: 12, km: null } });
    expect(validateInterval({ months: '', km: '15.000' }).ok).toBe(true);
  });

  it('needs at least one', () => {
    expect(validateInterval({ months: '', km: '' }).ok).toBe(false);
  });
});
