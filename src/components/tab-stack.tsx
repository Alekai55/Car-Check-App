import { Stack } from 'expo-router';
import type { ReactNode } from 'react';
import { Platform } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

type Props = {
  title: string;
  /** Extra screens of this tab (e.g. a "new" form sheet). */
  children?: ReactNode;
};

/**
 * Stack used inside each tab.
 * - iOS: large collapsing title over a transparent header, which iOS 26+ renders with Liquid Glass.
 * - Android: large titles and transparent headers aren't supported (the title would overlap the
 *   content), so use a solid header in the background colour; it also keeps content below the status bar.
 */
export function TabStack({ title, children }: Props) {
  const theme = useTheme();

  return (
    <Stack
      screenOptions={{
        headerTintColor: theme.tint,
        headerTitleStyle: { color: theme.text },
        ...(Platform.OS !== 'ios' && { headerStyle: { backgroundColor: theme.background } }),
        contentStyle: { backgroundColor: theme.background },
      }}>
      <Stack.Screen
        name="index"
        options={Platform.select({
          ios: {
            title,
            headerLargeTitleEnabled: true,
            headerTransparent: true,
            headerLargeTitleStyle: { color: theme.text },
          },
          default: {
            title,
            headerTransparent: false,
            headerShadowVisible: false,
            headerStyle: { backgroundColor: theme.background },
            headerTitleStyle: { color: theme.text, fontSize: 24, fontWeight: '700' },
          },
        })}
      />
      {children}
    </Stack>
  );
}
