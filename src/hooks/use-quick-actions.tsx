import * as QuickActions from 'expo-quick-actions';
import { useQuickActionRouting, type RouterAction } from 'expo-quick-actions/router';
import { useEffect } from 'react';

import { useI18n } from '@/i18n';

/**
 * Shortcuts on the app icon (touch and hold): new refuel, new wash, nearby prices.
 * Only in the installed app; in Expo Go the module is missing and this does nothing.
 */
export function QuickActionsSync() {
  const { t } = useI18n();

  // Each shortcut opens its screen through Expo Router (`params.href`).
  useQuickActionRouting();

  // Titles follow the app language, so they are set from here rather than in app.json.
  useEffect(() => {
    const items: RouterAction[] = [
      { id: 'refuel', title: t('refuels.add'), icon: 'symbol:fuelpump.fill', params: { href: '/refuels/form' } },
      { id: 'wash', title: t('washes.add'), icon: 'symbol:drop.fill', params: { href: '/washes/form' } },
      {
        id: 'stations',
        title: t('stations.title'),
        icon: 'symbol:mappin.and.ellipse',
        params: { href: '/refuels/stations' },
      },
    ];
    QuickActions.setItems(items).catch(() => {});
  }, [t]);

  return null;
}
