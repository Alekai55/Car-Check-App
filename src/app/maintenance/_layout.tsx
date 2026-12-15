import { Stack } from 'expo-router';

import { TabStack } from '@/components/tab-stack';
import { useI18n } from '@/i18n';

export default function Layout() {
  const { t } = useI18n();

  return (
    <TabStack title={t('maintenance.title')}>
      <Stack.Screen name="[type]" options={{ title: '' }} />
      <Stack.Screen name="form" options={{ title: t('maintenance.new'), presentation: 'modal' }} />
    </TabStack>
  );
}
