import { Stack } from 'expo-router';

import { TabStack } from '@/components/tab-stack';

export default function Layout() {
  return (
    <TabStack title="Lavados">
      <Stack.Screen name="new" options={{ title: 'Nuevo lavado', presentation: 'modal' }} />
    </TabStack>
  );
}
