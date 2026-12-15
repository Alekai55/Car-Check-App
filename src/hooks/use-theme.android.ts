import { getMaterialColors, isDynamicColorAvailable, type MaterialColors } from '@expo/ui/jetpack-compose';
import { useMemo } from 'react';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useDynamicColor } from '@/hooks/theme-preference';

type Palette = { [K in keyof typeof Colors.light]: string };

/** '#RRGGBBAA' with a new alpha: the soft tint for ripples and selected chips. */
const withAlpha = (hex: string, alpha: number) =>
  `${hex.slice(0, 7)}${Math.round(alpha * 255)
    .toString(16)
    .padStart(2, '0')}`;

/** Material 3 roles mapped onto the app's own colour names. */
function fromMaterial(m: MaterialColors, warning: string): Palette {
  return {
    text: m.onBackground,
    textSecondary: m.onSurfaceVariant,
    background: m.surface,
    backgroundElement: m.surfaceContainer,
    backgroundSelected: m.secondaryContainer,
    tint: m.primary,
    tintSoft: withAlpha(m.primary, 0.16),
    danger: m.error,
    warning,
  };
}

/**
 * Android version of `use-theme.ts`: the app's green palette, or the wallpaper colours
 * (Material You, Android 12+) when the user turns them on in Settings.
 */
export function useTheme(): Palette {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const dynamic = useDynamicColor() && dynamicColorSupported();

  return useMemo(() => {
    if (!dynamic) return Colors[scheme];
    try {
      return fromMaterial(getMaterialColors({ scheme }), Colors[scheme].warning);
    } catch {
      return Colors[scheme];
    }
  }, [dynamic, scheme]);
}

/** Android 12+ and an Expo UI build that can read the palette (Expo Go included). */
export function dynamicColorSupported(): boolean {
  return isDynamicColorAvailable && typeof getMaterialColors === 'function';
}
