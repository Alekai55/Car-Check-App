import * as Location from 'expo-location';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';

import {
  nearbyStations,
  provincesNear,
  type Coordinates,
  type NearbyStation,
  type StationList,
} from '@/lib/stations';
import { loadStations, readStationPrefs, saveStationPrefs, type StationPrefs } from '@/stations/source';

export type LocationState = 'checking' | 'granted' | 'denied' | 'undetermined';

type Status =
  | { kind: 'loading' }
  | { kind: 'needsPlace' }
  | { kind: 'error' }
  | { kind: 'ready'; updatedAt: string; stations: NearbyStation[] };

/**
 * Nearby stations for the chosen fuel. The location is read on the phone and only used
 * to pick the province and measure distances; it is never sent anywhere.
 */
export function useStations() {
  const [prefs, setPrefsState] = useState<StationPrefs>(readStationPrefs);
  const [location, setLocation] = useState<LocationState>('checking');
  const [here, setHere] = useState<Coordinates | null>(null);
  const [locating, setLocating] = useState(false);
  // The list remembers which provinces it is for, so a change never shows the old one.
  const [loaded, setLoaded] = useState<{ key: string; list: StationList } | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const setPrefs = useCallback((change: Partial<StationPrefs>) => {
    setPrefsState((current) => {
      const next = { ...current, ...change };
      saveStationPrefs(next);
      return next;
    });
  }, []);

  // The province is chosen on its own screen: pick it up when coming back.
  useFocusEffect(
    useCallback(() => {
      setPrefsState((current) => {
        const stored = readStationPrefs();
        return stored.province === current.province ? current : { ...current, province: stored.province };
      });
    }, []),
  );

  const locate = useCallback(async () => {
    setLocating(true);
    try {
      const position =
        (await Location.getLastKnownPositionAsync({ maxAge: 10 * 60 * 1000 })) ??
        (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }));
      setHere({ latitude: position.coords.latitude, longitude: position.coords.longitude });
    } catch {
      setHere(null);
    } finally {
      setLocating(false);
    }
  }, []);

  // Check (without asking) whether the location may be used.
  useEffect(() => {
    Location.getForegroundPermissionsAsync().then(async ({ status }) => {
      setLocation(status);
      if (status === 'granted') await locate();
    });
  }, [locate]);

  const allowLocation = useCallback(async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    setLocation(status);
    if (status === 'granted') await locate();
  }, [locate]);

  const provinces = useMemo(
    () => (prefs.province ? [prefs.province] : here ? provincesNear(here) : null),
    [prefs.province, here],
  );
  const provincesKey = provinces?.join(',') ?? '';

  const load = useCallback(
    async (force: boolean) => {
      if (!provincesKey) return;
      setFailed(null);
      try {
        const list = await loadStations(provincesKey.split(','), force);
        setLoaded({ key: provincesKey, list });
      } catch {
        setFailed(provincesKey);
      }
    },
    [provincesKey],
  );

  useEffect(() => {
    // Downloading happens outside React; the state is set when it arrives.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load(false);
  }, [load]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    if (location === 'granted') await locate();
    await load(true);
    setRefreshing(false);
  }, [load, locate, location]);

  // Only measure from the user when the list is around them, not a province chosen by hand far away.
  const origin = here && (!prefs.province || provincesNear(here).includes(prefs.province)) ? here : null;

  const data = loaded?.key === provincesKey ? loaded.list : null;

  let status: Status;
  if (location === 'checking' || (locating && !provinces)) status = { kind: 'loading' };
  else if (!provinces) status = { kind: 'needsPlace' };
  else if (failed === provincesKey && !data) status = { kind: 'error' };
  else if (!data) status = { kind: 'loading' };
  else
    status = {
      kind: 'ready',
      updatedAt: data.updatedAt,
      stations: nearbyStations(data.stations, prefs.fuel, origin, origin ? prefs.sort : 'cheapest'),
    };

  return { status, prefs, setPrefs, location, allowLocation, hasOrigin: origin !== null, refresh, refreshing, provinces };
}
