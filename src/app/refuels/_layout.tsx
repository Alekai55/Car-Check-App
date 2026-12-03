import { Stack } from 'expo-router';

import { TabStack } from '@/components/tab-stack';

export default function Layout() {
  return (
    <TabStack title="Repostajes">
      <Stack.Screen name="form" options={{ title: 'Repostaje', presentation: 'modal' }} />
    </TabStack>
  );
}
