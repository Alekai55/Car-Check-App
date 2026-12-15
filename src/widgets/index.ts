import { requireOptionalNativeModule } from 'expo';
import type { SQLiteDatabase } from 'expo-sqlite';

import { listDocuments } from '@/db/documents';
import { loadMaintenanceState } from '@/db/maintenance';
import { listRefuels } from '@/db/refuels';
import { getVehicle } from '@/db/vehicle';
import type { Message, TranslationKey, TranslationParams } from '@/i18n';
import { documentTypeKey } from '@/lib/documents';
import type { Formatters } from '@/lib/format';
import { allDues, maintenanceTypeKey } from '@/lib/maintenance';
import { averageConsumption, consumptionSegments } from '@/lib/stats';
import { timeAgo, timeUntil } from '@/lib/time';
import { nextUpcoming, WIDGET_COLORS } from '@/lib/widget';

import type { SummaryWidgetProps } from './types';

/**
 * Home screen widgets only exist in the installed app (APK/IPA). In Expo Go the native
 * module is missing, so nothing is loaded and updates are skipped.
 */
const available = requireOptionalNativeModule('ExpoWidgets') !== null;

type I18nLike = {
  t: (key: TranslationKey, params?: TranslationParams) => string;
  tm: (message: Message) => string;
  f: Formatters;
};

/** Builds the widget's texts from the data on the phone and sends them to the widget. */
export async function syncWidgets(db: SQLiteDatabase, { t, tm, f }: I18nLike) {
  if (!available) return;
  const [vehicle, state, documents, refuels] = await Promise.all([
    getVehicle(db),
    loadMaintenanceState(db),
    listDocuments(db),
    listRefuels(db),
  ]);

  const upcoming = nextUpcoming([
    ...allDues(state)
      .filter((due) => due.remindOn !== null)
      .map((due) => ({ title: t(maintenanceTypeKey(due.type)), dueOn: due.remindOn as string })),
    ...documents
      .filter((document) => document.expiresOn !== null)
      .map((document) => ({
        title: document.title ?? t(documentTypeKey(document.type)),
        dueOn: document.expiresOn as string,
      })),
  ]);

  const consumption = averageConsumption(consumptionSegments(refuels));
  const lastPrice = refuels[0]?.pricePerLiter;
  const props: SummaryWidgetProps = {
    vehicle: [vehicle?.model || 'Car-Check', vehicle?.plate].filter(Boolean).join(' · '),
    label: upcoming ? t('widget.next') : '',
    title: upcoming ? upcoming.title : t('widget.allGood'),
    when: upcoming
      ? `${tm(upcoming.days >= 0 ? timeUntil(upcoming.days) : timeAgo(-upcoming.days))} · ${f.date(upcoming.dueOn)}`
      : t('widget.nothingSoon'),
    color: WIDGET_COLORS[upcoming?.status ?? 'ok'],
    footer: [consumption !== null && f.consumption(consumption), lastPrice !== undefined && f.pricePerLiter(lastPrice)]
      .filter(Boolean)
      .join(' · '),
  };

  // Loaded only here, so Expo Go never evaluates `expo-widgets`.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const summary = require('./summary').default as { updateSnapshot: (props: SummaryWidgetProps) => void };
  summary.updateSnapshot(props);
}
