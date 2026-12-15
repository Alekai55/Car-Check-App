import { Stack } from 'expo-router';

import { TabStack } from '@/components/tab-stack';
import { useI18n } from '@/i18n';

export default function Layout() {
  const { t } = useI18n();

  return (
    <TabStack title={t('refuels.title')}>
      <Stack.Screen name="form" options={{ title: t('refuels.sheetTitle'), presentation: 'modal' }} />
      <Stack.Screen name="stations" options={{ title: t('stations.title') }} />
      <Stack.Screen name="province" options={{ title: t('stations.province'), presentation: 'modal' }} />
    </TabStack>
  );
}
