import { describe, it, expect } from '@jest/globals';

import { buildBackup, parseBackup } from '@/lib/backup';
import { groupByMonth } from '@/lib/group';
import { decimalToInput, parseDecimal, toIsoDate } from '@/lib/format';
import { distanceKm, nearbyStations, parseStations, provincesNear, type Station } from '@/lib/stations';
import { normalizePlate, parseKm, validateVehicle } from '@/lib/vehicle';
import { nextUpcoming } from '@/lib/widget';

describe('format', () => {
  it('parses decimals with comma or dot', () => {
    expect(parseDecimal('1,459')).toBe(1.459);
    expect(parseDecimal('1.459')).toBe(1.459);
    expect(parseDecimal('abc')).toBeUndefined();
    expect(decimalToInput(35.5)).toBe('35,5');
  });

  it('keeps the local day', () => {
    expect(toIsoDate(new Date(2026, 11, 15, 23, 59))).toBe('2026-12-15');
  });
});

describe('vehicle', () => {
  it('normalizes plates and km', () => {
    expect(normalizePlate('8008 csk')).toBe('8008CSK');
    expect(parseKm('123.456')).toBe(123456);
    expect(parseKm('')).toBeNull();
    expect(parseKm('12a')).toBeUndefined();
  });

  it('validates the vehicle', () => {
    const today = new Date(2026, 11, 15);
    expect(validateVehicle({ plate: '1234-abc', model: ' Golf ', currentKm: '100', registrationDate: null }, today)).toEqual({
      ok: true,
      vehicle: { plate: '1234ABC', model: 'Golf', currentKm: 100, registrationDate: null },
    });
    expect(validateVehicle({ plate: '1234', model: '', currentKm: '', registrationDate: null }, today)).toEqual({ ok: false, error: 'error.vehicleModel' });
  });
});

describe('groupByMonth', () => {
  it('groups consecutive months and adds the amounts', () => {
    const items = [
      { date: '2026-12-10', amount: 10 },
      { date: '2026-12-01', amount: null },
      { date: '2026-11-20', amount: 5 },
    ];
    const sections = groupByMonth(items, (i) => i.date, (i) => i.amount);
    expect(sections.map((s) => [s.month, s.total, s.data.length])).toEqual([
      ['2026-12', 10, 2],
      ['2026-11', 5, 1],
    ]);
  });
});

describe('nextUpcoming', () => {
  const today = new Date(2026, 11, 15);

  it('picks the nearest, overdue first', () => {
    const next = nextUpcoming(
      [
        { title: 'ITV', dueOn: '2027-06-01' },
        { title: 'Seguro', dueOn: '2026-12-10' },
        { title: 'Aceite', dueOn: '2026-12-20' },
      ],
      today,
    );
    expect(next).toMatchObject({ title: 'Seguro', days: -5, status: 'overdue' });
  });

  it('soon within 30 days, null when empty', () => {
    expect(nextUpcoming([{ title: 'Aceite', dueOn: '2026-12-20' }], today)?.status).toBe('soon');
    expect(nextUpcoming([], today)).toBeNull();
  });
});

describe('backup', () => {
  const data = {
    vehicle: { plate: '1234ABC', model: 'Golf', currentKm: 1000, registrationDate: '2020-01-01' },
    refuels: [{ date: '2026-12-01', liters: 40, pricePerLiter: 1.5, odometerKm: 1000, isFullTank: true }],
    washes: [],
    maintenance: [],
    intervals: [],
  };

  it('round-trips', () => {
    const text = JSON.stringify(buildBackup(data, new Date('2026-12-15T10:00:00Z')));
    const parsed = parseBackup(text);
    expect(parsed.ok).toBe(true);
    expect(parsed.ok && parsed.data.refuels).toEqual(data.refuels);
  });

  it('rejects other files', () => {
    expect(parseBackup('not json')).toEqual({ ok: false, error: { key: 'error.backupJson' } });
    expect(parseBackup('{"app":"other"}')).toEqual({ ok: false, error: { key: 'error.backupApp' } });
  });
});

describe('stations', () => {
  const response = {
    Fecha: '15/12/2026 9:25:10',
    ListaEESSPrecio: [
      { IDEESS: '1', Rótulo: 'REPSOL', Latitud: '40,4168', 'Longitud (WGS84)': '-3,7038', 'Precio Gasolina 95 E5': '1,559', 'Precio Gasoleo A': '1,459' },
      { IDEESS: '2', Rótulo: 'BP', Latitud: '40,4500', 'Longitud (WGS84)': '-3,7000', 'Precio Gasolina 95 E5': '1,499' },
      { IDEESS: '3', Rótulo: 'SIN PRECIO', Latitud: '40,4', 'Longitud (WGS84)': '-3,7', 'Precio Gasolina 95 E5': '' },
      { IDEESS: '4', Rótulo: 'SIN SITIO', Latitud: '', 'Longitud (WGS84)': '', 'Precio Gasolina 95 E5': '1,4' },
    ],
  };

  it('parses the Ministry response and drops stations without price or position', () => {
    const { stations } = parseStations(response);
    expect(stations.map((s) => s.brand)).toEqual(['Repsol', 'BP']);
    expect(stations[0].prices).toEqual({ gasoline95: 1.559, diesel: 1.459 });
    expect(() => parseStations({})).toThrow();
  });

  it('sorts by price or distance', () => {
    const { stations } = parseStations(response);
    const here = { latitude: 40.4168, longitude: -3.7038 };
    expect(nearbyStations(stations, 'gasoline95', here, 'cheapest').map((s) => s.id)).toEqual(['2', '1']);
    expect(nearbyStations(stations, 'gasoline95', here, 'nearest').map((s) => s.id)).toEqual(['1', '2']);
    expect(nearbyStations(stations as Station[], 'diesel', null, 'cheapest').map((s) => s.id)).toEqual(['1']);
  });

  it('measures distances and finds nearby provinces', () => {
    expect(distanceKm({ latitude: 40.4168, longitude: -3.7038 }, { latitude: 41.3874, longitude: 2.1686 })).toBeCloseTo(505, -1);
    expect(provincesNear({ latitude: 40.42, longitude: -3.7 })).toEqual(['28']);
    expect(provincesNear({ latitude: 40.48, longitude: -3.36 })).toEqual(['19', '28']);
  });
});
