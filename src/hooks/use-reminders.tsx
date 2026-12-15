import { useLastNotificationResponse } from 'expo-notifications';
import { router, type Href } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';
import { AppState, Linking } from 'react-native';

import { syncWidgets } from '@/widgets';
import { useI18n } from '@/i18n';
import {
  getReminderPermission,
  requestReminderPermission,
  syncReminders,
  type ReminderPermission,
} from '@/notifications/reminders';

/** Reminder permission, a way to ask for it, and `sync()` to re-plan after a change. */
export function useReminders() {
  const db = useSQLiteContext();
  const { t, tm, f } = useI18n();
  const [permission, setPermission] = useState<ReminderPermission | null>(null);

  // Reminders and the home screen widget follow the same data, so they refresh together.
  const sync = useCallback(() => {
    syncReminders(db, { t, f }).catch(() => {});
    syncWidgets(db, { t, tm, f }).catch(() => {});
  }, [db, t, tm, f]);

  useEffect(() => {
    getReminderPermission().then(setPermission);
  }, []);

  const enable = async () => {
    if (permission === 'denied') {
      Linking.openSettings();
      return;
    }
    const status = await requestReminderPermission(t('notify.channel'));
    setPermission(status);
    if (status === 'granted') sync();
  };

  return { permission, enable, sync };
}

/**
 * Re-plans reminders when the app starts, comes back to the foreground or changes
 * language, so they follow the latest data without each screen having to remember.
 */
export function RemindersSync() {
  const { sync } = useReminders();
  const response = useLastNotificationResponse();

  // Tapping a reminder opens the screen it is about.
  const url = response?.notification.request.content.data?.url;
  useEffect(() => {
    if (typeof url === 'string') router.navigate(url as Href);
  }, [url]);

  useEffect(() => {
    sync();
    // Also on leaving the app, so the widget shows what was just saved.
    const subscription = AppState.addEventListener('change', (state) => state !== 'inactive' && sync());
    return () => subscription.remove();
  }, [sync]);

  return null;
}
