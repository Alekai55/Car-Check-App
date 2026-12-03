import type { SQLiteDatabase } from 'expo-sqlite';

export type Vehicle = {
  plate: string;
  model: string;
  currentKm: number | null;
};

type VehicleRow = { plate: string; model: string; current_km: number | null };

export async function getVehicle(db: SQLiteDatabase): Promise<Vehicle | null> {
  const row = await db.getFirstAsync<VehicleRow>('SELECT plate, model, current_km FROM vehicle WHERE id = 1');
  return row ? { plate: row.plate, model: row.model, currentKm: row.current_km } : null;
}

export async function saveVehicle(db: SQLiteDatabase, vehicle: Vehicle) {
  await db.runAsync(
    `INSERT INTO vehicle (id, plate, model, current_km) VALUES (1, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET plate = excluded.plate, model = excluded.model, current_km = excluded.current_km`,
    vehicle.plate,
    vehicle.model,
    vehicle.currentKm,
  );
}
