import Storage from 'expo-sqlite/kv-store';
import { useSyncExternalStore } from 'react';

/**
 * Android only: use the wallpaper colours (Material You) instead of the app's green.
 * Kept in `expo-sqlite/kv-store`; every screen re-renders when it changes.
 */
const KEY = 'dynamicColor';
const listeners = new Set<() => void>();
let current = Storage.getItemSync(KEY) === '1';

export function setDynamicColor(enabled: boolean) {
  current = enabled;
  Storage.setItemSync(KEY, enabled ? '1' : '0');
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useDynamicColor(): boolean {
  return useSyncExternalStore(subscribe, () => current);
}
