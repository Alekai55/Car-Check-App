import { Stack } from 'expo-router';

import { useTheme } from '@/hooks/use-theme';

/**
 * Stack used inside each tab: large collapsing title over a transparent
 * header, which iOS 26+ renders with Liquid Glass.
 */
export function TabStack({ title }: { title: string }) {
  const theme = useTheme();

  return (
    <Stack
      screenOptions={{
        headerLargeTitleEnabled: true,
        headerTransparent: true,
        headerTintColor: theme.tint,
        headerLargeTitleStyle: { color: theme.text },
        headerTitleStyle: { color: theme.text },
        contentStyle: { backgroundColor: theme.background },
      }}>
      <Stack.Screen name="index" options={{ title }} />
    </Stack>
  );
}
