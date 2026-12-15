import Storage from 'expo-sqlite/kv-store';

import {
  isFuel,
  parseStations,
  STATIONS_API,
  STATIONS_MAX_AGE_MS,
  type Fuel,
  type StationList,
  type StationSort,
} from '@/lib/stations';

/**
 * Downloads a province's prices from the Ministry and keeps them on the phone for
 * half an hour (`expo-sqlite/kv-store`). Only the province code goes in the request.
 */

type Cached = { fetchedAt: number; list: StationList };

const cacheKey = (provinceId: string) => `stations:${provinceId}`;

function readCache(provinceId: string): Cached | null {
  try {
    const text = Storage.getItemSync(cacheKey(provinceId));
    return text ? (JSON.parse(text) as Cached) : null;
  } catch {
    return null;
  }
}

async function download(provinceId: string): Promise<StationList> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  try {
    const response = await fetch(STATIONS_API + provinceId, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return parseStations(await response.json());
  } finally {
    clearTimeout(timer);
  }
}

/** One province: from the cache if fresh (or if `force` fails, the stale copy). */
async function loadProvince(provinceId: string, force: boolean): Promise<StationList> {
  const cached = readCache(provinceId);
  if (cached && !force && Date.now() - cached.fetchedAt < STATIONS_MAX_AGE_MS) return cached.list;
  try {
    const list = await download(provinceId);
    Storage.setItemSync(cacheKey(provinceId), JSON.stringify({ fetchedAt: Date.now(), list }));
    return list;
  } catch (error) {
    if (cached) return cached.list;
    throw error;
  }
}

/** Several provinces merged into one list; `updatedAt` is the oldest of them. */
export async function loadStations(provinceIds: string[], force = false): Promise<StationList> {
  const lists = await Promise.all(provinceIds.map((id) => loadProvince(id, force)));
  return {
    updatedAt: lists.map((list) => list.updatedAt).sort()[0] ?? new Date().toISOString(),
    stations: lists.flatMap((list) => list.stations),
  };
}

/** What the user chose on the screen: fuel, order and (optionally) a fixed province. */
export type StationPrefs = { fuel: Fuel; sort: StationSort; province: string | null };

const PREFS_KEY = 'stations.prefs';

export function readStationPrefs(): StationPrefs {
  const fallback: StationPrefs = { fuel: 'gasoline95', sort: 'cheapest', province: null };
  try {
    const stored = JSON.parse(Storage.getItemSync(PREFS_KEY) ?? 'null') as Partial<StationPrefs> | null;
    if (!stored) return fallback;
    return {
      fuel: isFuel(stored.fuel) ? stored.fuel : fallback.fuel,
      sort: stored.sort === 'nearest' ? 'nearest' : 'cheapest',
      province: typeof stored.province === 'string' ? stored.province : null,
    };
  } catch {
    return fallback;
  }
}

export function saveStationPrefs(prefs: StationPrefs) {
  Storage.setItemSync(PREFS_KEY, JSON.stringify(prefs));
}
