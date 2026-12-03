import type { SQLiteDatabase } from 'expo-sqlite';

export type WashType = 'exterior' | 'interior' | 'full';
export type WashPlace = 'tunnel' | 'self_service' | 'hand';

export type NewWash = {
  date: string; // 'YYYY-MM-DD'
  type: WashType;
  place: WashPlace;
  price: number | null;
  notes: string | null;
};

export type Wash = NewWash & { id: number };

export async function listWashes(db: SQLiteDatabase): Promise<Wash[]> {
  return db.getAllAsync<Wash>('SELECT id, date, type, place, price, notes FROM wash ORDER BY date DESC, id DESC');
}

export async function getWash(db: SQLiteDatabase, id: number): Promise<Wash | null> {
  return db.getFirstAsync<Wash>('SELECT id, date, type, place, price, notes FROM wash WHERE id = ?', id);
}

export async function updateWash(db: SQLiteDatabase, id: number, wash: NewWash) {
  await db.runAsync(
    'UPDATE wash SET date = ?, type = ?, place = ?, price = ?, notes = ? WHERE id = ?',
    wash.date,
    wash.type,
    wash.place,
    wash.price,
    wash.notes,
    id,
  );
}

export async function addWash(db: SQLiteDatabase, wash: NewWash) {
  await db.runAsync(
    'INSERT INTO wash (date, type, place, price, notes) VALUES (?, ?, ?, ?, ?)',
    wash.date,
    wash.type,
    wash.place,
    wash.price,
    wash.notes,
  );
}

export async function deleteWash(db: SQLiteDatabase, id: number) {
  await db.runAsync('DELETE FROM wash WHERE id = ?', id);
}
