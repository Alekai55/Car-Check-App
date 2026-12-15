import type { SQLiteDatabase } from 'expo-sqlite';

export type Vehicle = {
  plate: string;
  model: string;
  currentKm: number | null;
  /** 'YYYY-MM-DD'; the ITV is worked out from it. */
  registrationDate: string | null;
};

type VehicleRow = { plate: string; model: string; current_km: number | null; registration_date: string | null };

export async function getVehicle(db: SQLiteDatabase): Promise<Vehicle | null> {
  const row = await db.getFirstAsync<VehicleRow>(
    'SELECT plate, model, current_km, registration_date FROM vehicle WHERE id = 1',
  );
  return row
    ? { plate: row.plate, model: row.model, currentKm: row.current_km, registrationDate: row.registration_date }
    : null;
}

export async function saveVehicle(db: SQLiteDatabase, vehicle: Vehicle) {
  await db.runAsync(
    `INSERT INTO vehicle (id, plate, model, current_km, registration_date) VALUES (1, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET plate = excluded.plate, model = excluded.model,
       current_km = excluded.current_km, registration_date = excluded.registration_date`,
    vehicle.plate,
    vehicle.model,
    vehicle.currentKm,
    vehicle.registrationDate,
  );
}
