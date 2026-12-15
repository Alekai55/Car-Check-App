import { describe, it, expect } from '@jest/globals';

import type { Refuel } from '@/db/refuels';
import { averageConsumption, averagePricePerLiter, consumptionSegments, fuelSpending, monthsSpanned } from '@/lib/stats';

const refuel = (id: number, date: string, odometerKm: number, liters: number, isFullTank = true, pricePerLiter = 1.5): Refuel => ({
  id,
  date,
  odometerKm,
  liters,
  isFullTank,
  pricePerLiter,
});

describe('consumptionSegments', () => {
  it('measures from full tank to full tank', () => {
    const segments = consumptionSegments([refuel(1, '2026-01-01', 1000, 40), refuel(2, '2026-01-10', 1500, 30)]);
    expect(segments).toEqual([{ km: 500, liters: 30, lPer100: 6 }]);
  });

  it('adds partial refuels to the next full tank and ignores those before the first one', () => {
    const segments = consumptionSegments([
      refuel(1, '2025-12-20', 800, 10, false),
      refuel(2, '2026-01-01', 1000, 40),
      refuel(3, '2026-01-05', 1200, 10, false),
      refuel(4, '2026-01-10', 1500, 20),
    ]);
    expect(segments).toEqual([{ km: 500, liters: 30, lPer100: 6 }]);
  });

  it('sorts by odometer whatever the input order', () => {
    const segments = consumptionSegments([refuel(2, '2026-01-10', 1500, 30), refuel(1, '2026-01-01', 1000, 40)]);
    expect(segments).toHaveLength(1);
  });

  it('has nothing to measure with a single refuel', () => {
    expect(consumptionSegments([refuel(1, '2026-01-01', 1000, 40)])).toEqual([]);
  });
});

describe('averageConsumption', () => {
  it('weights segments by km', () => {
    expect(averageConsumption([
      { km: 100, liters: 10, lPer100: 10 },
      { km: 300, liters: 15, lPer100: 5 },
    ])).toBeCloseTo(6.25);
  });

  it('is null without segments', () => {
    expect(averageConsumption([])).toBeNull();
  });
});

describe('averagePricePerLiter', () => {
  it('weights prices by liters', () => {
    expect(averagePricePerLiter([refuel(1, '2026-01-01', 1, 30, true, 1.4), refuel(2, '2026-01-02', 2, 10, true, 1.8)])).toBeCloseTo(1.5);
  });

  it('is null without refuels', () => {
    expect(averagePricePerLiter([])).toBeNull();
  });
});

describe('monthsSpanned and fuelSpending', () => {
  const today = new Date(2026, 11, 15);

  it('counts both ends', () => {
    expect(monthsSpanned('2026-12-01', today)).toBe(1);
    expect(monthsSpanned('2026-01-31', today)).toBe(12);
  });

  it('adds this month and averages since the first refuel', () => {
    const spending = fuelSpending(
      [refuel(1, '2026-12-02', 2000, 40, true, 1.5), refuel(2, '2026-11-02', 1000, 20, true, 1.5)],
      today,
    );
    expect(spending.thisMonth).toBe(60);
    expect(spending.total).toBe(90);
    expect(spending.monthlyAverage).toBe(45);
  });

  it('is empty without refuels', () => {
    expect(fuelSpending([], today)).toEqual({ thisMonth: 0, monthlyAverage: null, total: 0 });
  });
});
