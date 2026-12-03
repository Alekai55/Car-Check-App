import type { SQLiteDatabase } from 'expo-sqlite';

export type NewRefuel = {
  date: string; // 'YYYY-MM-DD'
  liters: number;
  pricePerLiter: number;
  odometerKm: number;
  isFullTank: boolean;
};

export type Refuel = NewRefuel & { id: number };

type RefuelRow = {
  id: number;
  date: string;
  liters: number;
  price_per_liter: number;
  odometer_km: number;
  is_full_tank: number;
};

const SELECT = 'SELECT id, date, liters, price_per_liter, odometer_km, is_full_tank FROM refuel';

function fromRow(row: RefuelRow): Refuel {
  return {
    id: row.id,
    date: row.date,
    liters: row.liters,
    pricePerLiter: row.price_per_liter,
    odometerKm: row.odometer_km,
    isFullTank: row.is_full_tank === 1,
  };
}

export async function listRefuels(db: SQLiteDatabase): Promise<Refuel[]> {
  const rows = await db.getAllAsync<RefuelRow>(`${SELECT} ORDER BY date DESC, odometer_km DESC`);
  return rows.map(fromRow);
}

export async function getRefuel(db: SQLiteDatabase, id: number): Promise<Refuel | null> {
  const row = await db.getFirstAsync<RefuelRow>(`${SELECT} WHERE id = ?`, id);
  return row ? fromRow(row) : null;
}

/** Moves the vehicle odometer forward if this reading is higher (never backwards). */
async function bumpVehicleKm(db: SQLiteDatabase, km: number) {
  await db.runAsync('UPDATE vehicle SET current_km = ? WHERE id = 1 AND (current_km IS NULL OR current_km < ?)', km, km);
}

export async function addRefuel(db: SQLiteDatabase, refuel: NewRefuel) {
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      'INSERT INTO refuel (date, liters, price_per_liter, odometer_km, is_full_tank) VALUES (?, ?, ?, ?, ?)',
      refuel.date,
      refuel.liters,
      refuel.pricePerLiter,
      refuel.odometerKm,
      refuel.isFullTank ? 1 : 0,
    );
    await bumpVehicleKm(db, refuel.odometerKm);
  });
}

export async function updateRefuel(db: SQLiteDatabase, id: number, refuel: NewRefuel) {
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      'UPDATE refuel SET date = ?, liters = ?, price_per_liter = ?, odometer_km = ?, is_full_tank = ? WHERE id = ?',
      refuel.date,
      refuel.liters,
      refuel.pricePerLiter,
      refuel.odometerKm,
      refuel.isFullTank ? 1 : 0,
      id,
    );
    await bumpVehicleKm(db, refuel.odometerKm);
  });
}

export async function deleteRefuel(db: SQLiteDatabase, id: number) {
  await db.runAsync('DELETE FROM refuel WHERE id = ?', id);
}
