import { Stack } from 'expo-router';

import { TabStack } from '@/components/tab-stack';
import { useI18n } from '@/i18n';

export default function Layout() {
  const { t } = useI18n();

  return (
    <TabStack title={t('vehicle.title')}>
      <Stack.Screen name="settings" options={{ title: t('settings.title') }} />
      <Stack.Screen name="document" options={{ presentation: 'modal' }} />
    </TabStack>
  );
}
