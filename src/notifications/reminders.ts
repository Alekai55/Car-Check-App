import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import type { SQLiteDatabase } from 'expo-sqlite';
import { Platform } from 'react-native';

import { loadMaintenanceState } from '@/db/maintenance';
import type { TranslationKey, TranslationParams } from '@/i18n';
import type { Formatters } from '@/lib/format';
import { allDues, maintenanceTypeKey } from '@/lib/maintenance';
import { planReminders, type Reminder } from '@/lib/reminders';

/**
 * Local reminders (no server): scheduled on the phone with `expo-notifications`.
 * Every sync cancels what was scheduled and plans again from the current data, so
 * edits, deletions and language changes are always reflected.
 */

const CHANNEL_ID = 'reminders';

// Show reminders as banners even when the app is open.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export type ReminderPermission = 'granted' | 'denied' | 'undetermined';

export async function getReminderPermission(): Promise<ReminderPermission> {
  const { status } = await Notifications.getPermissionsAsync();
  return status;
}

/** Asks the system for permission (only shows a dialog the first time). */
export async function requestReminderPermission(channelName: string): Promise<ReminderPermission> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: channelName,
      importance: AndroidImportance.DEFAULT,
    });
  }
  const { status } = await Notifications.requestPermissionsAsync();
  return status;
}

type I18nLike = { t: (key: TranslationKey, params?: TranslationParams) => string; f: Formatters };

/** Re-plans every reminder. Does nothing until the user has allowed notifications. */
export async function syncReminders(db: SQLiteDatabase, { t, f }: I18nLike) {
  if ((await getReminderPermission()) !== 'granted') return;
  const state = await loadMaintenanceState(db);
  const items = allDues(state)
    .filter((due) => due.remindOn !== null)
    .map((due) => ({ id: due.type, title: t(maintenanceTypeKey(due.type)), dueOn: due.remindOn as string }));

  const reminders: Reminder[] = planReminders(items, new Date());
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: t('notify.channel'),
      importance: AndroidImportance.DEFAULT,
    });
  }
  for (const reminder of reminders) {
    const onTheDay = reminder.kind === 'due';
    await Notifications.scheduleNotificationAsync({
      content: {
        title: t(onTheDay ? 'notify.todayTitle' : 'notify.dueTitle', { item: reminder.title }),
        body: t('notify.dueBody', { date: f.date(reminder.dueOn) }),
        data: { url: '/maintenance' },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: reminder.at,
        channelId: CHANNEL_ID,
      },
    });
  }
}

