import { describe, it, expect } from '@jest/globals';

import { duplicateRefuelForm, EMPTY_REFUEL_FORM, odometerConflict, refuelPreview, refuelTotal, validateRefuel, type RefuelForm } from '@/lib/refuel';

const form = (values: Partial<RefuelForm>): RefuelForm => ({ ...EMPTY_REFUEL_FORM(), date: new Date(2026, 11, 10), ...values });
const today = new Date(2026, 11, 15);

describe('refuelTotal', () => {
  it('rounds to cents', () => {
    expect(refuelTotal(35.5, 1.459)).toBe(51.79);
  });
});

describe('refuelPreview', () => {
  it('works out the total from liters and price', () => {
    expect(refuelPreview(form({ liters: '40', pricePerLiter: '1,5' }))).toEqual({ liters: 40, total: 60 });
  });

  it('works out the liters from the amount paid', () => {
    expect(refuelPreview(form({ total: '60', pricePerLiter: '1.5' })).liters).toBeCloseTo(40);
  });

  it('has nothing to show with empty fields', () => {
    expect(refuelPreview(form({}))).toEqual({ liters: null, total: null });
  });
});

describe('validateRefuel', () => {
  it('accepts a complete refuel', () => {
    const result = validateRefuel(form({ liters: '40', pricePerLiter: '1,459', odometerKm: '123.456' }), today);
    expect(result).toEqual({
      ok: true,
      refuel: { date: '2026-12-10', liters: 40, pricePerLiter: 1.459, odometerKm: 123456, isFullTank: true },
    });
  });

  it('takes the liters from the amount paid', () => {
    const result = validateRefuel(form({ total: '60', pricePerLiter: '1,5', odometerKm: '1000' }), today);
    expect(result.ok && result.refuel.liters).toBeCloseTo(40);
  });

  it.each([
    [{ liters: '', pricePerLiter: '1,5', odometerKm: '1000' }, 'error.refuelLiters'],
    [{ liters: '250', pricePerLiter: '1,5', odometerKm: '1000' }, 'error.refuelLitersHigh'],
    [{ liters: '40', pricePerLiter: '', odometerKm: '1000' }, 'error.refuelPrice'],
    [{ liters: '40', pricePerLiter: '15', odometerKm: '1000' }, 'error.refuelPriceHigh'],
    [{ liters: '40', pricePerLiter: '1,5', odometerKm: '' }, 'error.refuelKm'],
  ])('rejects %o', (values, error) => {
    expect(validateRefuel(form(values), today)).toEqual({ ok: false, error });
  });

  it('rejects future dates', () => {
    const result = validateRefuel(form({ liters: '40', pricePerLiter: '1,5', odometerKm: '1000', date: new Date(2026, 11, 20) }), today);
    expect(result).toEqual({ ok: false, error: 'error.dateFuture' });
  });
});

describe('odometerConflict', () => {
  const refuels = [
    { id: 1, date: '2026-12-01', liters: 40, pricePerLiter: 1.5, odometerKm: 1000, isFullTank: true },
    { id: 2, date: '2026-12-08', liters: 40, pricePerLiter: 1.5, odometerKm: 1600, isFullTank: true },
  ];
  const next = { date: '2026-12-10', liters: 40, pricePerLiter: 1.5, odometerKm: 1500, isFullTank: true };

  it('finds an earlier refuel with more km', () => {
    expect(odometerConflict(refuels, next, null)?.id).toBe(2);
  });

  it('ignores the refuel being edited', () => {
    expect(odometerConflict(refuels, next, 2)).toBeNull();
  });

  it('is fine when km go up', () => {
    expect(odometerConflict(refuels, { ...next, odometerKm: 1700 }, null)).toBeNull();
  });
});

describe('duplicateRefuelForm', () => {
  it('copies litres, price and tank for today, with the km to type', () => {
    const copy = duplicateRefuelForm(
      { id: 1, date: '2026-11-01', liters: 35.5, pricePerLiter: 1.459, odometerKm: 1000, isFullTank: false },
      today,
    );
    expect(copy).toEqual({ date: today, liters: '35,5', pricePerLiter: '1,459', odometerKm: '', isFullTank: false, total: '' });
  });
});
