import { Stack } from 'expo-router';
import type { ReactNode } from 'react';

import { useTheme } from '@/hooks/use-theme';

type Props = {
  title: string;
  /** Extra screens of this tab (e.g. a "new" form sheet). */
  children?: ReactNode;
};

/**
 * Stack used inside each tab: large collapsing title over a transparent
 * header, which iOS 26+ renders with Liquid Glass.
 */
export function TabStack({ title, children }: Props) {
  const theme = useTheme();

  return (
    <Stack
      screenOptions={{
        headerTintColor: theme.tint,
        headerTitleStyle: { color: theme.text },
        contentStyle: { backgroundColor: theme.background },
      }}>
      <Stack.Screen
        name="index"
        options={{
          title,
          headerLargeTitleEnabled: true,
          headerTransparent: true,
          headerLargeTitleStyle: { color: theme.text },
        }}
      />
      {children}
    </Stack>
  );
}
