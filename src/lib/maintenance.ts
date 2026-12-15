import type { TranslationKey } from '@/i18n';
import { fromIsoDate, parseDecimal, toIsoDate } from '@/lib/format';
import { parseKm } from '@/lib/vehicle';

/** What the Maintenance tab tracks, in the order shown. */
export const MAINTENANCE_TYPES = ['oil', 'tires', 'tire_pressure', 'coolant', 'brake_fluid', 'itv'] as const;
export type MaintenanceType = (typeof MAINTENANCE_TYPES)[number];

export const maintenanceTypeKey = (type: MaintenanceType): TranslationKey => `maintenance.type.${type}`;

export function isMaintenanceType(value: unknown): value is MaintenanceType {
  return MAINTENANCE_TYPES.includes(value as MaintenanceType);
}

export type MaintenanceRecord = {
  id: number;
  date: string; // 'YYYY-MM-DD'
  type: MaintenanceType;
  odometerKm: number | null;
  cost: number | null;
  notes: string | null;
};
export type NewMaintenanceRecord = Omit<MaintenanceRecord, 'id'>;

/** Every so many months and/or km, whichever comes first. Null = not by that measure. */
export type Interval = { months: number | null; km: number | null };

/**
 * Usual intervals for a petrol car; each one can be changed from its screen.
 * ITV has none: it follows the Spanish rule from the registration date (see `nextItv`).
 */
export const DEFAULT_INTERVALS: Record<MaintenanceType, Interval> = {
  oil: { months: 12, km: 15000 },
  tires: { months: 6, km: 10000 },
  tire_pressure: { months: 1, km: null },
  coolant: { months: 12, km: null },
  brake_fluid: { months: 24, km: null },
  itv: { months: null, km: null },
};

/** 'YYYY-MM-DD' plus whole months, clamped to the month's last day (31 Jan + 1 = 28/29 Feb). */
export function addMonths(iso: string, months: number): string {
  const date = fromIsoDate(iso);
  const day = date.getDate();
  const target = new Date(date.getFullYear(), date.getMonth() + months, 1);
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  target.setDate(Math.min(day, lastDay));
  return toIsoDate(target);
}

/** Whole days from `fromIso` to `toIso` (negative if in the past). */
export function daysBetween(fromIso: string, toIso: string): number {
  return Math.round((fromIsoDate(toIso).getTime() - fromIsoDate(fromIso).getTime()) / 86_400_000);
}

/** Whole years between two 'YYYY-MM-DD' dates (age on that day). */
function yearsBetween(fromIso: string, toIso: string): number {
  const [fy, fm, fd] = fromIso.split('-').map(Number);
  const [ty, tm, td] = toIso.split('-').map(Number);
  return ty - fy - (tm < fm || (tm === fm && td < fd) ? 1 : 0);
}

/**
 * Next ITV for a private car in Spain: none until it is 4 years old; then every 2 years
 * until it is 10; after that, every year. The interval depends on the car's age at the
 * last inspection. Without a registration date there is no way to know: returns null.
 */
export function nextItv(registrationDate: string | null, lastItv: string | null): string | null {
  if (!registrationDate) return null;
  const first = addMonths(registrationDate, 48);
  if (!lastItv || lastItv < first) return first;
  const age = yearsBetween(registrationDate, lastItv);
  return addMonths(lastItv, age < 10 ? 24 : 12);
}

/**
 * Average km per day over the last year of refuels (or all of them if less), used to turn
 * "in 2.000 km" into a date. Null with too little data (under 2 readings or 7 days).
 */
export function kmPerDay(readings: { date: string; odometerKm: number }[], today: Date = new Date()): number | null {
  const todayIso = toIsoDate(today);
  const recent = readings.filter((r) => daysBetween(r.date, todayIso) <= 365);
  const points = recent.length >= 2 ? recent : readings;
  if (points.length < 2) return null;
  const sorted = [...points].sort((a, b) => a.date.localeCompare(b.date));
  const first = sorted[0];
  const last = sorted[sorted.length - 1];
  const days = daysBetween(first.date, last.date);
  const km = last.odometerKm - first.odometerKm;
  if (days < 7 || km <= 0) return null;
  return km / days;
}

export type DueStatus = 'never' | 'ok' | 'soon' | 'overdue' | 'unknown';

export type MaintenanceDue = {
  type: MaintenanceType;
  last: MaintenanceRecord | null;
  /** Due by date (from the months interval, or the ITV rule). */
  dueDate: string | null;
  /** Due by km. */
  dueKm: number | null;
  /** The date the km are expected to be reached at the current pace. */
  dueKmDate: string | null;
  /** The earlier of `dueDate` and `dueKmDate`: the date to remind on. */
  remindOn: string | null;
  status: DueStatus;
};

/** Days or km ahead that count as "soon". */
export const SOON_DAYS = 30;
export const SOON_KM = 1000;

/**
 * When a maintenance item is next due, from its last record, its interval, the current km
 * and the driving pace. `records` can hold every type; they are filtered here.
 */
export function maintenanceDue(input: {
  type: MaintenanceType;
  records: MaintenanceRecord[];
  interval: Interval;
  currentKm: number | null;
  kmPerDay: number | null;
  registrationDate: string | null;
  today?: Date;
}): MaintenanceDue {
  const { type, interval, currentKm, registrationDate } = input;
  const today = toIsoDate(input.today ?? new Date());
  const last =
    input.records
      .filter((r) => r.type === type)
      .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)[0] ?? null;

  let dueDate: string | null = null;
  let dueKm: number | null = null;
  let dueKmDate: string | null = null;

  if (type === 'itv') {
    dueDate = nextItv(registrationDate, last?.date ?? null);
  } else if (last) {
    if (interval.months) dueDate = addMonths(last.date, interval.months);
    if (interval.km && last.odometerKm !== null) {
      dueKm = last.odometerKm + interval.km;
      if (currentKm !== null && input.kmPerDay) {
        const daysLeft = Math.max(0, Math.round((dueKm - currentKm) / input.kmPerDay));
        dueKmDate = toIsoDate(new Date(fromIsoDate(today).getTime() + daysLeft * 86_400_000));
      }
    }
  }

  const remindOn = [dueDate, dueKmDate].filter((d): d is string => d !== null).sort()[0] ?? null;

  let status: DueStatus;
  if (type === 'itv' && !registrationDate && !last) status = 'unknown';
  else if (!last && type !== 'itv') status = 'never';
  else if (remindOn === null && dueKm === null) status = 'unknown';
  else {
    const kmLeft = dueKm !== null && currentKm !== null ? dueKm - currentKm : null;
    const daysLeft = remindOn !== null ? daysBetween(today, remindOn) : null;
    if ((daysLeft !== null && daysLeft < 0) || (kmLeft !== null && kmLeft < 0)) status = 'overdue';
    else if ((daysLeft !== null && daysLeft <= SOON_DAYS) || (kmLeft !== null && kmLeft <= SOON_KM)) status = 'soon';
    else status = 'ok';
  }

  return { type, last, dueDate, dueKm, dueKmDate, remindOn, status };
}

// --- Form -----------------------------------------------------------------

export type MaintenanceForm = { date: Date; odometerKm: string; cost: string; notes: string };

export const EMPTY_MAINTENANCE_FORM = (): MaintenanceForm => ({ date: new Date(), odometerKm: '', cost: '', notes: '' });

export function maintenanceToForm(record: MaintenanceRecord): MaintenanceForm {
  return {
    date: fromIsoDate(record.date),
    odometerKm: record.odometerKm === null ? '' : String(record.odometerKm),
    cost: record.cost === null ? '' : String(record.cost).replace('.', ','),
    notes: record.notes ?? '',
  };
}

export type MaintenanceValidation =
  | { ok: true; record: NewMaintenanceRecord }
  | { ok: false; error: TranslationKey };

export function validateMaintenance(
  type: MaintenanceType,
  form: MaintenanceForm,
  today: Date = new Date(),
): MaintenanceValidation {
  const date = toIsoDate(form.date);
  if (date > toIsoDate(today)) return { ok: false, error: 'error.dateFuture' };
  const odometerKm = parseKm(form.odometerKm);
  if (odometerKm === undefined) return { ok: false, error: 'error.vehicleKm' };
  let cost: number | null = null;
  if (form.cost.trim() !== '') {
    const parsed = parseDecimal(form.cost);
    if (parsed === undefined) return { ok: false, error: 'error.maintenanceCost' };
    cost = parsed;
  }
  return { ok: true, record: { date, type, odometerKm, cost, notes: form.notes.trim() || null } };
}

export type IntervalForm = { months: string; km: string };

export function intervalToForm(interval: Interval): IntervalForm {
  return { months: interval.months?.toString() ?? '', km: interval.km?.toString() ?? '' };
}

export function validateInterval(form: IntervalForm): { ok: true; interval: Interval } | { ok: false; error: TranslationKey } {
  const months = parseKm(form.months);
  const km = parseKm(form.km);
  if (months === undefined || (months !== null && (months < 1 || months > 120))) return { ok: false, error: 'error.intervalMonths' };
  if (km === undefined || (km !== null && km < 100)) return { ok: false, error: 'error.intervalKm' };
  if (months === null && km === null) return { ok: false, error: 'error.intervalEmpty' };
  return { ok: true, interval: { months, km } };
}

// --- Everything at once -----------------------------------------------------

export type MaintenanceState = {
  records: MaintenanceRecord[];
  intervals: Record<MaintenanceType, Interval>;
  currentKm: number | null;
  registrationDate: string | null;
  /** Odometer readings (refuels and maintenance) for the driving pace. */
  readings: { date: string; odometerKm: number }[];
};

/** Due info for every type, in display order. */
export function allDues(state: MaintenanceState, today: Date = new Date()): MaintenanceDue[] {
  const pace = kmPerDay(state.readings, today);
  return MAINTENANCE_TYPES.map((type) =>
    maintenanceDue({
      type,
      records: state.records,
      interval: state.intervals[type],
      currentKm: state.currentKm,
      kmPerDay: pace,
      registrationDate: state.registrationDate,
      today,
    }),
  );
}
