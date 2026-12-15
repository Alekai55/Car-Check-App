import type { SQLiteDatabase } from 'expo-sqlite';

/**
 * Schema migrations, tracked with SQLite's `user_version`.
 * Never edit a migration that has shipped: add a new one at the end.
 */
const MIGRATIONS: ((db: SQLiteDatabase) => Promise<void>)[] = [
  // v1: single vehicle
  async (db) => {
    await db.execAsync(`
      CREATE TABLE vehicle (
        id INTEGER PRIMARY KEY NOT NULL,
        plate TEXT NOT NULL,
        model TEXT NOT NULL,
        current_km INTEGER
      );
    `);
    await db.runAsync('INSERT INTO vehicle (id, plate, model, current_km) VALUES (1, ?, ?, NULL)', '8008CSK', 'Daewoo Lacetti');
  },
  // v2: refuels. `date` is a local 'YYYY-MM-DD' string.
  async (db) => {
    await db.execAsync(`
      CREATE TABLE refuel (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        date TEXT NOT NULL,
        liters REAL NOT NULL,
        price_per_liter REAL NOT NULL,
        odometer_km INTEGER NOT NULL,
        is_full_tank INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
      CREATE INDEX refuel_date ON refuel (date DESC, odometer_km DESC);
    `);
  },
  // v3: washes. type: exterior | interior | full; place: tunnel | self_service | hand
  async (db) => {
    await db.execAsync(`
      CREATE TABLE wash (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        date TEXT NOT NULL,
        type TEXT NOT NULL,
        place TEXT NOT NULL,
        price REAL,
        notes TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
      CREATE INDEX wash_date ON wash (date DESC);
    `);
  },
  // v4: new installs start without a vehicle so the welcome screen asks for it. v1 used to
  // create the author's car; drop it only if it is untouched (no km, no records).
  async (db) => {
    await db.execAsync(`
      DELETE FROM vehicle
      WHERE id = 1 AND plate = '8008CSK' AND model = 'Daewoo Lacetti' AND current_km IS NULL
        AND NOT EXISTS (SELECT 1 FROM refuel) AND NOT EXISTS (SELECT 1 FROM wash);
    `);
  },
  // v5: maintenance records, their intervals (only those changed by the user; the rest
  // use DEFAULT_INTERVALS) and the registration date, which the ITV is worked out from.
  async (db) => {
    await db.execAsync(`
      CREATE TABLE maintenance (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        date TEXT NOT NULL,
        type TEXT NOT NULL,
        odometer_km INTEGER,
        cost REAL,
        notes TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
      CREATE INDEX maintenance_type_date ON maintenance (type, date DESC);
      CREATE TABLE maintenance_interval (
        type TEXT PRIMARY KEY NOT NULL,
        months INTEGER,
        km INTEGER
      );
      ALTER TABLE vehicle ADD COLUMN registration_date TEXT;
    `);
  },
  // v6: vehicle documents. The files live in the app's documents folder; this keeps their names.
  async (db) => {
    await db.execAsync(`
      CREATE TABLE document (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        type TEXT NOT NULL,
        title TEXT,
        expires_on TEXT,
        file_name TEXT NOT NULL,
        mime_type TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
    `);
  },
];

export async function migrateDbIfNeeded(db: SQLiteDatabase) {
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  let version = row?.user_version ?? 0;

  while (version < MIGRATIONS.length) {
    await db.withTransactionAsync(async () => {
      await MIGRATIONS[version](db);
      await db.execAsync(`PRAGMA user_version = ${version + 1}`);
    });
    version += 1;
  }
}
