import type { SQLiteDatabase } from 'expo-sqlite';

import { listCustomIntervals, listMaintenance } from '@/db/maintenance';
import { listRefuels } from '@/db/refuels';
import { getVehicle } from '@/db/vehicle';
import { listWashes } from '@/db/washes';
import type { BackupData } from '@/lib/backup';

/** Reads everything the app stores, without database ids. */
export async function readAllData(db: SQLiteDatabase): Promise<BackupData> {
  const [vehicle, refuels, washes, maintenance, intervals] = await Promise.all([
    getVehicle(db),
    listRefuels(db),
    listWashes(db),
    listMaintenance(db),
    listCustomIntervals(db),
  ]);
  return {
    vehicle: vehicle ?? { plate: '', model: '', currentKm: null, registrationDate: null },
    refuels: refuels.map(({ id: _id, ...refuel }) => refuel),
    washes: washes.map(({ id: _id, ...wash }) => wash),
    maintenance: maintenance.map(({ id: _id, ...record }) => record),
    intervals,
  };
}

/** Replaces ALL stored data with the backup, atomically (all or nothing). */
export async function replaceAllData(db: SQLiteDatabase, data: BackupData) {
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM refuel');
    await db.runAsync('DELETE FROM wash');
    await db.runAsync('DELETE FROM maintenance');
    await db.runAsync('DELETE FROM maintenance_interval');
    await db.runAsync(
      `INSERT INTO vehicle (id, plate, model, current_km, registration_date) VALUES (1, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET plate = excluded.plate, model = excluded.model,
         current_km = excluded.current_km, registration_date = excluded.registration_date`,
      data.vehicle.plate,
      data.vehicle.model,
      data.vehicle.currentKm,
      data.vehicle.registrationDate,
    );
    for (const r of data.refuels) {
      await db.runAsync(
        'INSERT INTO refuel (date, liters, price_per_liter, odometer_km, is_full_tank) VALUES (?, ?, ?, ?, ?)',
        r.date,
        r.liters,
        r.pricePerLiter,
        r.odometerKm,
        r.isFullTank ? 1 : 0,
      );
    }
    for (const w of data.washes) {
      await db.runAsync(
        'INSERT INTO wash (date, type, place, price, notes) VALUES (?, ?, ?, ?, ?)',
        w.date,
        w.type,
        w.place,
        w.price,
        w.notes,
      );
    }
    for (const m of data.maintenance) {
      await db.runAsync(
        'INSERT INTO maintenance (date, type, odometer_km, cost, notes) VALUES (?, ?, ?, ?, ?)',
        m.date,
        m.type,
        m.odometerKm,
        m.cost,
        m.notes,
      );
    }
    for (const interval of data.intervals) {
      await db.runAsync(
        'INSERT INTO maintenance_interval (type, months, km) VALUES (?, ?, ?)',
        interval.type,
        interval.months,
        interval.km,
      );
    }
  });
}
