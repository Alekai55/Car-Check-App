import { Stack } from 'expo-router';

import { TabStack } from '@/components/tab-stack';
import { useI18n } from '@/i18n';

export default function Layout() {
  const { t } = useI18n();

  return (
    <TabStack title={t('washes.title')}>
      <Stack.Screen name="form" options={{ title: t('washes.sheetTitle'), presentation: 'modal' }} />
    </TabStack>
  );
}
