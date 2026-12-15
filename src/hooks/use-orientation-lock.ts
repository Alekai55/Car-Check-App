import * as ScreenOrientation from 'expo-screen-orientation';
import { useEffect } from 'react';
import { Dimensions } from 'react-native';

/** Narrowest side of a tablet, in dp (Android's usual "sw600dp" breakpoint). */
export const TABLET_MIN_WIDTH = 600;

export function isTablet(): boolean {
  const { width, height } = Dimensions.get('screen');
  return Math.min(width, height) >= TABLET_MIN_WIDTH;
}

/**
 * Phones stay in portrait; tablets may rotate. app.json allows every orientation
 * and this narrows it at start-up.
 */
export function useOrientationLock() {
  useEffect(() => {
    if (!isTablet()) ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP).catch(() => {});
  }, []);
}
