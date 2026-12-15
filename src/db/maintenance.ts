import type { SQLiteDatabase } from 'expo-sqlite';

import { listRefuels } from '@/db/refuels';
import { getVehicle } from '@/db/vehicle';
import {
  DEFAULT_INTERVALS,
  isMaintenanceType,
  MAINTENANCE_TYPES,
  type Interval,
  type MaintenanceRecord,
  type MaintenanceState,
  type MaintenanceType,
  type NewMaintenanceRecord,
} from '@/lib/maintenance';

type Row = {
  id: number;
  date: string;
  type: string;
  odometer_km: number | null;
  cost: number | null;
  notes: string | null;
};

const SELECT = 'SELECT id, date, type, odometer_km, cost, notes FROM maintenance';

function fromRow(row: Row): MaintenanceRecord | null {
  if (!isMaintenanceType(row.type)) return null;
  return { id: row.id, date: row.date, type: row.type, odometerKm: row.odometer_km, cost: row.cost, notes: row.notes };
}

const known = (rows: Row[]) => rows.map(fromRow).filter((r): r is MaintenanceRecord => r !== null);

/** Every record, newest first. */
export async function listMaintenance(db: SQLiteDatabase): Promise<MaintenanceRecord[]> {
  return known(await db.getAllAsync<Row>(`${SELECT} ORDER BY date DESC, id DESC`));
}

export async function getMaintenance(db: SQLiteDatabase, id: number): Promise<MaintenanceRecord | null> {
  const row = await db.getFirstAsync<Row>(`${SELECT} WHERE id = ?`, id);
  return row ? fromRow(row) : null;
}

/** Moves the vehicle odometer forward if this reading is higher (never backwards). */
async function bumpVehicleKm(db: SQLiteDatabase, km: number | null) {
  if (km === null) return;
  await db.runAsync('UPDATE vehicle SET current_km = ? WHERE id = 1 AND (current_km IS NULL OR current_km < ?)', km, km);
}

export async function addMaintenance(db: SQLiteDatabase, record: NewMaintenanceRecord) {
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      'INSERT INTO maintenance (date, type, odometer_km, cost, notes) VALUES (?, ?, ?, ?, ?)',
      record.date,
      record.type,
      record.odometerKm,
      record.cost,
      record.notes,
    );
    await bumpVehicleKm(db, record.odometerKm);
  });
}

export async function updateMaintenance(db: SQLiteDatabase, id: number, record: NewMaintenanceRecord) {
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      'UPDATE maintenance SET date = ?, type = ?, odometer_km = ?, cost = ?, notes = ? WHERE id = ?',
      record.date,
      record.type,
      record.odometerKm,
      record.cost,
      record.notes,
      id,
    );
    await bumpVehicleKm(db, record.odometerKm);
  });
}

export async function deleteMaintenance(db: SQLiteDatabase, id: number) {
  await db.runAsync('DELETE FROM maintenance WHERE id = ?', id);
}

/** The interval of every type: the user's, or the default. */
export async function getIntervals(db: SQLiteDatabase): Promise<Record<MaintenanceType, Interval>> {
  const rows = await db.getAllAsync<{ type: string; months: number | null; km: number | null }>(
    'SELECT type, months, km FROM maintenance_interval',
  );
  const intervals = { ...DEFAULT_INTERVALS };
  for (const row of rows) {
    if (isMaintenanceType(row.type)) intervals[row.type] = { months: row.months, km: row.km };
  }
  return intervals;
}

export async function saveInterval(db: SQLiteDatabase, type: MaintenanceType, interval: Interval) {
  await db.runAsync(
    `INSERT INTO maintenance_interval (type, months, km) VALUES (?, ?, ?)
     ON CONFLICT(type) DO UPDATE SET months = excluded.months, km = excluded.km`,
    type,
    interval.months,
    interval.km,
  );
}

/** Only the intervals the user changed, for the backup. */
export async function listCustomIntervals(db: SQLiteDatabase): Promise<{ type: MaintenanceType; months: number | null; km: number | null }[]> {
  const rows = await db.getAllAsync<{ type: string; months: number | null; km: number | null }>(
    'SELECT type, months, km FROM maintenance_interval',
  );
  return rows.filter((r): r is { type: MaintenanceType; months: number | null; km: number | null } =>
    MAINTENANCE_TYPES.includes(r.type as MaintenanceType),
  );
}

/** What `allDues` needs, read in one go. */
export async function loadMaintenanceState(db: SQLiteDatabase): Promise<MaintenanceState> {
  const [records, intervals, vehicle, refuels] = await Promise.all([
    listMaintenance(db),
    getIntervals(db),
    getVehicle(db),
    listRefuels(db),
  ]);
  const readings = [
    ...refuels.map((r) => ({ date: r.date, odometerKm: r.odometerKm })),
    ...records.filter((r) => r.odometerKm !== null).map((r) => ({ date: r.date, odometerKm: r.odometerKm as number })),
  ];
  return {
    records,
    intervals,
    currentKm: vehicle?.currentKm ?? null,
    registrationDate: vehicle?.registrationDate ?? null,
    readings,
  };
}
