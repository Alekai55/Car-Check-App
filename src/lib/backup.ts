import type { NewRefuel } from '@/db/refuels';
import type { Vehicle } from '@/db/vehicle';
import type { NewWash, WashPlace, WashType } from '@/db/washes';
import { WASH_PLACE_LABELS, WASH_TYPE_LABELS } from '@/lib/wash';

export const BACKUP_APP = 'car-check';
export const BACKUP_VERSION = 1;

export type BackupData = {
  vehicle: Vehicle;
  refuels: NewRefuel[];
  washes: NewWash[];
};

export type Backup = BackupData & {
  app: typeof BACKUP_APP;
  version: typeof BACKUP_VERSION;
  exportedAt: string; // ISO timestamp
};

export type BackupParse = { ok: true; data: BackupData } | { ok: false; error: string };

export function buildBackup(data: BackupData, now: Date = new Date()): Backup {
  return { app: BACKUP_APP, version: BACKUP_VERSION, exportedAt: now.toISOString(), ...data };
}

/** 'car-check-2026-12-03.json' */
export function backupFileName(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `car-check-${y}-${m}-${d}.json`;
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isIsoDate = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
const isPositive = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v > 0;
const isNonNegative = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0;

function parseVehicle(v: unknown): Vehicle | null {
  if (!isObject(v) || typeof v.plate !== 'string' || typeof v.model !== 'string') return null;
  if (v.currentKm !== null && !isNonNegative(v.currentKm)) return null;
  return { plate: v.plate, model: v.model, currentKm: v.currentKm as number | null };
}

function parseRefuel(r: unknown): NewRefuel | null {
  if (!isObject(r) || !isIsoDate(r.date) || !isPositive(r.liters) || !isPositive(r.pricePerLiter)) return null;
  if (!isPositive(r.odometerKm) || typeof r.isFullTank !== 'boolean') return null;
  return {
    date: r.date,
    liters: r.liters,
    pricePerLiter: r.pricePerLiter,
    odometerKm: Math.round(r.odometerKm),
    isFullTank: r.isFullTank,
  };
}

function parseWash(w: unknown): NewWash | null {
  if (!isObject(w) || !isIsoDate(w.date)) return null;
  if (typeof w.type !== 'string' || !(w.type in WASH_TYPE_LABELS)) return null;
  if (typeof w.place !== 'string' || !(w.place in WASH_PLACE_LABELS)) return null;
  if (w.price !== null && !isNonNegative(w.price)) return null;
  if (w.notes !== null && typeof w.notes !== 'string') return null;
  return {
    date: w.date,
    type: w.type as WashType,
    place: w.place as WashPlace,
    price: w.price as number | null,
    notes: w.notes as string | null,
  };
}

/** Validates a backup file's text. Rejects the whole file if any record is invalid. */
export function parseBackup(text: string): BackupParse {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return { ok: false, error: 'El archivo no es un JSON válido.' };
  }

  if (!isObject(json) || json.app !== BACKUP_APP) return { ok: false, error: 'El archivo no es una copia de Car-Check.' };
  if (json.version !== BACKUP_VERSION) return { ok: false, error: `Versión de copia no compatible (${String(json.version)}).` };

  const vehicle = parseVehicle(json.vehicle);
  if (!vehicle) return { ok: false, error: 'Los datos del vehículo no son válidos.' };
  if (!Array.isArray(json.refuels) || !Array.isArray(json.washes)) return { ok: false, error: 'Faltan repostajes o lavados.' };

  const refuels: NewRefuel[] = [];
  for (const [i, raw] of json.refuels.entries()) {
    const refuel = parseRefuel(raw);
    if (!refuel) return { ok: false, error: `El repostaje nº ${i + 1} no es válido.` };
    refuels.push(refuel);
  }

  const washes: NewWash[] = [];
  for (const [i, raw] of json.washes.entries()) {
    const wash = parseWash(raw);
    if (!wash) return { ok: false, error: `El lavado nº ${i + 1} no es válido.` };
    washes.push(wash);
  }

  return { ok: true, data: { vehicle, refuels, washes } };
}
