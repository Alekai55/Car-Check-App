import type { Refuel } from '@/db/refuels';
import { toIsoDate } from '@/lib/format';
import { refuelTotal } from '@/lib/refuel';

export type ConsumptionSegment = { km: number; liters: number; lPer100: number };

/**
 * Splits the refuel history into full-tank-to-full-tank segments.
 * Each segment's liters are those of the closing full tank plus any partial
 * refuels in between, divided by the km driven (see docs/DECISIONES.md).
 * Partial refuels before the first full tank are ignored.
 */
export function consumptionSegments(refuels: Refuel[]): ConsumptionSegment[] {
  const sorted = [...refuels].sort((a, b) => a.odometerKm - b.odometerKm || a.date.localeCompare(b.date));
  const segments: ConsumptionSegment[] = [];
  let startKm: number | null = null;
  let liters = 0;

  for (const refuel of sorted) {
    if (startKm === null) {
      if (refuel.isFullTank) startKm = refuel.odometerKm;
      continue;
    }
    liters += refuel.liters;
    if (refuel.isFullTank) {
      const km = refuel.odometerKm - startKm;
      if (km > 0) segments.push({ km, liters, lPer100: (liters / km) * 100 });
      startKm = refuel.odometerKm;
      liters = 0;
    }
  }
  return segments;
}

/** Average L/100 km over all complete segments (weighted by km). Null if there is no segment yet. */
export function averageConsumption(segments: ConsumptionSegment[]): number | null {
  const km = segments.reduce((sum, s) => sum + s.km, 0);
  if (km === 0) return null;
  const liters = segments.reduce((sum, s) => sum + s.liters, 0);
  return (liters / km) * 100;
}

/** Average €/L weighted by liters. */
export function averagePricePerLiter(refuels: Refuel[]): number | null {
  const liters = refuels.reduce((sum, r) => sum + r.liters, 0);
  if (liters === 0) return null;
  const cost = refuels.reduce((sum, r) => sum + r.liters * r.pricePerLiter, 0);
  return cost / liters;
}

/** Calendar months from `fromIso` ('YYYY-MM-DD') to `today`, both included. */
export function monthsSpanned(fromIso: string, today: Date = new Date()): number {
  const [y, m] = fromIso.split('-').map(Number);
  return Math.max(1, (today.getFullYear() - y) * 12 + (today.getMonth() + 1 - m) + 1);
}

/** Fuel spending: this calendar month, and monthly average since the first refuel. */
export function fuelSpending(refuels: Refuel[], today: Date = new Date()) {
  if (refuels.length === 0) return { thisMonth: 0, monthlyAverage: null as number | null, total: 0 };

  const currentMonth = toIsoDate(today).slice(0, 7);
  let total = 0;
  let thisMonth = 0;
  let firstDate = refuels[0].date;

  for (const refuel of refuels) {
    const cost = refuelTotal(refuel.liters, refuel.pricePerLiter);
    total += cost;
    if (refuel.date.startsWith(currentMonth)) thisMonth += cost;
    if (refuel.date < firstDate) firstDate = refuel.date;
  }

  return { thisMonth, monthlyAverage: total / monthsSpanned(firstDate, today), total };
}
