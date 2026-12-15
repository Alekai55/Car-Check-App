import { SymbolView } from 'expo-symbols';
import { StyleSheet, View } from 'react-native';

import { GlassCard } from '@/components/glass-card';
import { MAINTENANCE_ICONS } from '@/components/maintenance-icon';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useI18n } from '@/i18n';
import { daysBetween, maintenanceTypeKey, type MaintenanceDue } from '@/lib/maintenance';
import { timeAgo, timeUntil } from '@/lib/time';
import { toIsoDate } from '@/lib/format';

/** One maintenance item: last time, next time and a status chip. */
export function MaintenanceCard({ due, hasRegistrationDate }: { due: MaintenanceDue; hasRegistrationDate: boolean }) {
  const theme = useTheme();
  const i18n = useI18n();
  const { t } = i18n;
  const lines = dueLines(due, hasRegistrationDate, i18n);

  const chip =
    due.status === 'overdue'
      ? { key: 'maintenance.status.overdue' as const, color: theme.danger }
      : due.status === 'soon'
        ? { key: 'maintenance.status.soon' as const, color: theme.warning }
        : due.status === 'ok'
          ? { key: 'maintenance.status.ok' as const, color: theme.tint }
          : null;

  return (
    <GlassCard style={styles.card}>
      <SymbolView name={MAINTENANCE_ICONS[due.type]} size={28} tintColor={chip?.color ?? theme.textSecondary} />
      <View style={styles.text}>
        <View style={styles.titleRow}>
          <ThemedText type="smallBold" style={styles.title}>
            {t(maintenanceTypeKey(due.type))}
          </ThemedText>
          {chip && (
            <View style={[styles.chip, { borderColor: chip.color }]}>
              <ThemedText type="small" style={{ color: chip.color }}>
                {t(chip.key)}
              </ThemedText>
            </View>
          )}
        </View>
        {lines.map((line) => (
          <ThemedText key={line} type="small" themeColor="textSecondary">
            {line}
          </ThemedText>
        ))}
      </View>
    </GlassCard>
  );
}

/** "Last: 3 Mar 2026 · 150.000 km" and "Next: in 3 months (15 Jun 2026) or at 165.000 km". */
export function dueLines(
  due: MaintenanceDue,
  hasRegistrationDate: boolean,
  { t, tm, f }: Pick<ReturnType<typeof useI18n>, 't' | 'tm' | 'f'>,
  today: Date = new Date(),
): string[] {
  const last = due.last
    ? t('maintenance.last', {
        date: [f.date(due.last.date), due.last.odometerKm !== null ? f.km(due.last.odometerKm) : null]
          .filter(Boolean)
          .join(' · '),
      })
    : t('maintenance.never');

  if (due.type === 'itv' && !hasRegistrationDate && !due.last) return [t('maintenance.itvNeedsDate')];
  if (!due.last && due.type !== 'itv') return [last, t('maintenance.neverHint')];
  if (!due.remindOn && due.dueKm === null) return [last];

  const parts: string[] = [];
  if (due.remindOn) {
    const days = daysBetween(toIsoDate(today), due.remindOn);
    const when = tm(days >= 0 ? timeUntil(days) : timeAgo(-days));
    parts.push(`${when} (${f.date(due.remindOn)})`);
  }
  let next = t('maintenance.next', { when: parts.join('') });
  if (due.dueKm !== null) next += parts.length ? ` ${t('maintenance.nextKm', { km: f.km(due.dueKm) })}` : f.km(due.dueKm);
  return due.last ? [last, next] : [next];
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  text: {
    flex: 1,
    gap: Spacing.half,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  title: {
    flex: 1,
    fontSize: 16,
  },
  chip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: Spacing.two,
  },
});
