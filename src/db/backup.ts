import type { SQLiteDatabase } from 'expo-sqlite';

import { listRefuels } from '@/db/refuels';
import { getVehicle } from '@/db/vehicle';
import { listWashes } from '@/db/washes';
import type { BackupData } from '@/lib/backup';

/** Reads everything the app stores, without database ids. */
export async function readAllData(db: SQLiteDatabase): Promise<BackupData> {
  const [vehicle, refuels, washes] = await Promise.all([getVehicle(db), listRefuels(db), listWashes(db)]);
  return {
    vehicle: vehicle ?? { plate: '', model: '', currentKm: null },
    refuels: refuels.map(({ id: _id, ...refuel }) => refuel),
    washes: washes.map(({ id: _id, ...wash }) => wash),
  };
}

/** Replaces ALL stored data with the backup, atomically (all or nothing). */
export async function replaceAllData(db: SQLiteDatabase, data: BackupData) {
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM refuel');
    await db.runAsync('DELETE FROM wash');
    await db.runAsync(
      `INSERT INTO vehicle (id, plate, model, current_km) VALUES (1, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET plate = excluded.plate, model = excluded.model, current_km = excluded.current_km`,
      data.vehicle.plate,
      data.vehicle.model,
      data.vehicle.currentKm,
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
  });
}
