/**
 * Fuel prices from the Spanish Ministry's open data (Geoportal de Gasolineras).
 * Only the province is sent to the server; the phone's location is used here,
 * on the device, to measure distances.
 */

export const STATIONS_API =
  'https://sedeaplicaciones.minetur.gob.es/ServiciosRESTCarburantes/PreciosCarburantes/EstacionesTerrestres/FiltroProvincia/';

export const FUELS = ['gasoline95', 'gasoline98', 'diesel', 'lpg'] as const;
export type Fuel = (typeof FUELS)[number];

/** Price field of each fuel in the Ministry's JSON. */
const FUEL_FIELDS: Record<Fuel, string> = {
  gasoline95: 'Precio Gasolina 95 E5',
  gasoline98: 'Precio Gasolina 98 E5',
  diesel: 'Precio Gasoleo A',
  lpg: 'Precio Gases licuados del petróleo',
};

export function isFuel(value: unknown): value is Fuel {
  return typeof value === 'string' && (FUELS as readonly string[]).includes(value);
}

export type Station = {
  id: string;
  brand: string;
  address: string;
  town: string;
  schedule: string;
  latitude: number;
  longitude: number;
  prices: Partial<Record<Fuel, number>>;
};

export type StationList = { updatedAt: string; stations: Station[] };

/** '1,459' -> 1.459; '' -> undefined */
function parseNumber(value: unknown): number | undefined {
  if (typeof value !== 'string' || value.trim() === '') return undefined;
  const parsed = Number.parseFloat(value.replace(',', '.'));
  return Number.isFinite(parsed) ? parsed : undefined;
}

/** Brands come in capitals ("REPSOL"); "Repsol" reads better. Short ones (BP) stay. */
function prettyBrand(brand: string): string {
  const text = brand.trim();
  if (text.length <= 3 || text !== text.toUpperCase()) return text;
  return text.toLowerCase().replace(/(^|[\s\-/.])\p{L}/gu, (match) => match.toUpperCase());
}

/** '15/12/2026 9:25:10' -> '2026-12-15T09:25:10' (local time). */
function parseUpdatedAt(value: unknown): string {
  const match = typeof value === 'string' && value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})\s+(\d{1,2}):(\d{2})/);
  if (!match) return new Date().toISOString();
  const [, day, month, year, hours, minutes] = match;
  return new Date(Number(year), Number(month) - 1, Number(day), Number(hours), Number(minutes)).toISOString();
}

/** The Ministry's response, reduced to what the app shows. Throws if it is not that format. */
export function parseStations(json: unknown): StationList {
  const data = json as { Fecha?: unknown; ListaEESSPrecio?: unknown };
  if (!data || !Array.isArray(data.ListaEESSPrecio)) throw new Error('Unexpected response');
  const stations: Station[] = [];
  for (const raw of data.ListaEESSPrecio as Record<string, unknown>[]) {
    const latitude = parseNumber(raw['Latitud']);
    const longitude = parseNumber(raw['Longitud (WGS84)']);
    if (latitude === undefined || longitude === undefined) continue;
    const prices: Station['prices'] = {};
    for (const fuel of FUELS) {
      const price = parseNumber(raw[FUEL_FIELDS[fuel]]);
      if (price !== undefined && price > 0) prices[fuel] = price;
    }
    if (Object.keys(prices).length === 0) continue;
    stations.push({
      id: String(raw['IDEESS'] ?? `${latitude},${longitude}`),
      brand: prettyBrand(String(raw['Rótulo'] ?? '')),
      address: String(raw['Dirección'] ?? '').trim(),
      town: String(raw['Localidad'] ?? raw['Municipio'] ?? '').trim(),
      schedule: String(raw['Horario'] ?? '').trim(),
      latitude,
      longitude,
      prices,
    });
  }
  return { updatedAt: parseUpdatedAt(data.Fecha), stations };
}

export type Coordinates = { latitude: number; longitude: number };

/** Great-circle distance in km (haversine). */
export function distanceKm(a: Coordinates, b: Coordinates): number {
  const rad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = rad(b.latitude - a.latitude);
  const dLon = rad(b.longitude - a.longitude);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

export type StationSort = 'cheapest' | 'nearest';
export type NearbyStation = Station & { price: number; distanceKm: number | null };

export const NEARBY_RADIUS_KM = 10;
export const NEARBY_LIMIT = 25;

/**
 * Stations that sell `fuel`. With a location: those within `radiusKm` (or, if none,
 * the closest ones). Sorted by price or by distance; without a location, by price.
 */
export function nearbyStations(
  stations: Station[],
  fuel: Fuel,
  here: Coordinates | null,
  sort: StationSort,
  { radiusKm = NEARBY_RADIUS_KM, limit = NEARBY_LIMIT } = {},
): NearbyStation[] {
  let list: NearbyStation[] = [];
  for (const station of stations) {
    const price = station.prices[fuel];
    if (price === undefined) continue;
    list.push({ ...station, price, distanceKm: here ? distanceKm(here, station) : null });
  }
  if (here) {
    const byDistance = (a: NearbyStation, b: NearbyStation) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0);
    const close = list.filter((station) => (station.distanceKm ?? 0) <= radiusKm);
    list = close.length > 0 ? close : [...list].sort(byDistance).slice(0, limit);
    list.sort(sort === 'nearest' ? byDistance : (a, b) => a.price - b.price || byDistance(a, b));
  } else {
    list.sort((a, b) => a.price - b.price);
  }
  return list.slice(0, limit);
}

/** Cheapest and dearest price in a list, to colour the prices. */
export function priceRange(stations: NearbyStation[]): { min: number; max: number } | null {
  if (stations.length === 0) return null;
  const prices = stations.map((station) => station.price);
  return { min: Math.min(...prices), max: Math.max(...prices) };
}

/** Spanish provinces with the INE code the Ministry uses and their capital, to guess the province offline. */
export const PROVINCES: { id: string; name: string; latitude: number; longitude: number }[] = [
  { id: '01', name: 'Araba/Álava', latitude: 42.85, longitude: -2.67 },
  { id: '02', name: 'Albacete', latitude: 38.99, longitude: -1.86 },
  { id: '03', name: 'Alicante/Alacant', latitude: 38.35, longitude: -0.48 },
  { id: '04', name: 'Almería', latitude: 36.84, longitude: -2.46 },
  { id: '05', name: 'Ávila', latitude: 40.66, longitude: -4.7 },
  { id: '06', name: 'Badajoz', latitude: 38.88, longitude: -6.97 },
  { id: '07', name: 'Illes Balears', latitude: 39.57, longitude: 2.65 },
  { id: '08', name: 'Barcelona', latitude: 41.39, longitude: 2.17 },
  { id: '09', name: 'Burgos', latitude: 42.34, longitude: -3.7 },
  { id: '10', name: 'Cáceres', latitude: 39.47, longitude: -6.37 },
  { id: '11', name: 'Cádiz', latitude: 36.53, longitude: -6.29 },
  { id: '12', name: 'Castellón/Castelló', latitude: 39.99, longitude: -0.05 },
  { id: '13', name: 'Ciudad Real', latitude: 38.98, longitude: -3.93 },
  { id: '14', name: 'Córdoba', latitude: 37.89, longitude: -4.78 },
  { id: '15', name: 'A Coruña', latitude: 43.36, longitude: -8.41 },
  { id: '16', name: 'Cuenca', latitude: 40.07, longitude: -2.14 },
  { id: '17', name: 'Girona', latitude: 41.98, longitude: 2.82 },
  { id: '18', name: 'Granada', latitude: 37.18, longitude: -3.6 },
  { id: '19', name: 'Guadalajara', latitude: 40.63, longitude: -3.17 },
  { id: '20', name: 'Gipuzkoa', latitude: 43.32, longitude: -1.98 },
  { id: '21', name: 'Huelva', latitude: 37.26, longitude: -6.95 },
  { id: '22', name: 'Huesca', latitude: 42.14, longitude: -0.41 },
  { id: '23', name: 'Jaén', latitude: 37.77, longitude: -3.79 },
  { id: '24', name: 'León', latitude: 42.6, longitude: -5.57 },
  { id: '25', name: 'Lleida', latitude: 41.62, longitude: 0.63 },
  { id: '26', name: 'La Rioja', latitude: 42.47, longitude: -2.45 },
  { id: '27', name: 'Lugo', latitude: 43.01, longitude: -7.56 },
  { id: '28', name: 'Madrid', latitude: 40.42, longitude: -3.7 },
  { id: '29', name: 'Málaga', latitude: 36.72, longitude: -4.42 },
  { id: '30', name: 'Murcia', latitude: 37.99, longitude: -1.13 },
  { id: '31', name: 'Navarra', latitude: 42.81, longitude: -1.64 },
  { id: '32', name: 'Ourense', latitude: 42.34, longitude: -7.86 },
  { id: '33', name: 'Asturias', latitude: 43.36, longitude: -5.85 },
  { id: '34', name: 'Palencia', latitude: 42.01, longitude: -4.53 },
  { id: '35', name: 'Las Palmas', latitude: 28.12, longitude: -15.43 },
  { id: '36', name: 'Pontevedra', latitude: 42.43, longitude: -8.64 },
  { id: '37', name: 'Salamanca', latitude: 40.97, longitude: -5.66 },
  { id: '38', name: 'Santa Cruz de Tenerife', latitude: 28.47, longitude: -16.25 },
  { id: '39', name: 'Cantabria', latitude: 43.46, longitude: -3.81 },
  { id: '40', name: 'Segovia', latitude: 40.95, longitude: -4.12 },
  { id: '41', name: 'Sevilla', latitude: 37.39, longitude: -5.98 },
  { id: '42', name: 'Soria', latitude: 41.76, longitude: -2.46 },
  { id: '43', name: 'Tarragona', latitude: 41.12, longitude: 1.25 },
  { id: '44', name: 'Teruel', latitude: 40.34, longitude: -1.11 },
  { id: '45', name: 'Toledo', latitude: 39.86, longitude: -4.03 },
  { id: '46', name: 'Valencia/València', latitude: 39.47, longitude: -0.38 },
  { id: '47', name: 'Valladolid', latitude: 41.65, longitude: -4.72 },
  { id: '48', name: 'Bizkaia', latitude: 43.26, longitude: -2.93 },
  { id: '49', name: 'Zamora', latitude: 41.5, longitude: -5.75 },
  { id: '50', name: 'Zaragoza', latitude: 41.65, longitude: -0.88 },
  { id: '51', name: 'Ceuta', latitude: 35.89, longitude: -5.32 },
  { id: '52', name: 'Melilla', latitude: 35.29, longitude: -2.94 },
];

export function provinceName(id: string): string {
  return PROVINCES.find((province) => province.id === id)?.name ?? id;
}

/**
 * Provinces to download for a location: the one whose capital is nearest and, if the
 * second nearest is not much further, that one too (near a border the nearest capital
 * can be in the next province).
 */
export function provincesNear(here: Coordinates): string[] {
  const ranked = PROVINCES.map((province) => ({ id: province.id, km: distanceKm(here, province) })).sort(
    (a, b) => a.km - b.km,
  );
  const [first, second] = ranked;
  return second && second.km < first.km * 1.5 ? [first.id, second.id] : [first.id];
}

/** Cached prices are reused for this long. The Ministry updates them several times a day. */
export const STATIONS_MAX_AGE_MS = 30 * 60 * 1000;

/** Apple Maps on iOS; on Android a `geo:` link opens the user's maps app. */
export function mapsUrl(station: Pick<Station, 'latitude' | 'longitude' | 'brand'>, platform: 'ios' | 'android' | string) {
  const { latitude, longitude } = station;
  const label = encodeURIComponent(station.brand || 'Gasolinera');
  return platform === 'ios'
    ? `https://maps.apple.com/?daddr=${latitude},${longitude}&q=${label}`
    : `geo:${latitude},${longitude}?q=${latitude},${longitude}(${label})`;
}
