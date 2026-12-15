import type { Vehicle } from '@/db/vehicle';
import type { TranslationKey } from '@/i18n';
import { fromIsoDate, toIsoDate } from '@/lib/format';

export type VehicleForm = { plate: string; model: string; currentKm: string; registrationDate: Date | null };

export const EMPTY_VEHICLE_FORM: VehicleForm = { plate: '', model: '', currentKm: '', registrationDate: null };

/** Stored vehicle -> editable form values. */
export function vehicleToForm(vehicle: Vehicle): VehicleForm {
  return {
    plate: vehicle.plate,
    model: vehicle.model,
    currentKm: vehicle.currentKm?.toString() ?? '',
    registrationDate: vehicle.registrationDate ? fromIsoDate(vehicle.registrationDate) : null,
  };
}

export type VehicleValidation = { ok: true; vehicle: Vehicle } | { ok: false; error: TranslationKey };

/** Normalizes a Spanish plate: uppercase, no spaces or dashes ("8008 csk" -> "8008CSK"). */
export function normalizePlate(plate: string): string {
  return plate.replace(/[\s-]/g, '').toUpperCase();
}

/** Parses an odometer value typed by the user ("123.456" or "123456"). Empty -> null. */
export function parseKm(text: string): number | null | undefined {
  const digits = text.replace(/[.\s]/g, '');
  if (digits === '') return null;
  if (!/^\d+$/.test(digits)) return undefined;
  return Number(digits);
}

export function validateVehicle(form: VehicleForm, today: Date = new Date()): VehicleValidation {
  const plate = normalizePlate(form.plate);
  const model = form.model.trim();
  const currentKm = parseKm(form.currentKm);

  if (!model) return { ok: false, error: 'error.vehicleModel' };
  if (!plate) return { ok: false, error: 'error.vehiclePlate' };
  if (currentKm === undefined) return { ok: false, error: 'error.vehicleKm' };
  const registrationDate = form.registrationDate ? toIsoDate(form.registrationDate) : null;
  if (registrationDate && registrationDate > toIsoDate(today)) return { ok: false, error: 'error.dateFuture' };
  return { ok: true, vehicle: { plate, model, currentKm, registrationDate } };
}
