import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { GlassCard } from '@/components/glass-card';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import type { Refuel } from '@/db/refuels';
import { useTheme } from '@/hooks/use-theme';
import { useI18n } from '@/i18n';
import { averageConsumption, averagePricePerLiter, consumptionSegments, fuelSpending } from '@/lib/stats';

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <View style={styles.stat} accessible accessibilityLabel={[label, value, hint].filter(Boolean).join(', ')}>
      <ThemedText type="small" themeColor="textSecondary">
        {label}
      </ThemedText>
      <ThemedText type="subtitle">{value}</ThemedText>
      {hint && (
        <ThemedText type="small" themeColor="textSecondary">
          {hint}
        </ThemedText>
      )}
    </View>
  );
}

export function RefuelStats({ refuels }: { refuels: Refuel[] }) {
  const theme = useTheme();
  const { t, f } = useI18n();

  const stats = useMemo(() => {
    const segments = consumptionSegments(refuels);
    const last = segments.at(-1);
    return {
      average: averageConsumption(segments),
      last: last?.lPer100 ?? null,
      price: averagePricePerLiter(refuels),
      spending: fuelSpending(refuels),
    };
  }, [refuels]);

  return (
    <GlassCard style={styles.card}>
      <View style={styles.row}>
        <Stat
          label={t('stats.avgConsumption')}
          value={stats.average === null ? '—' : f.consumption(stats.average)}
          hint={stats.last === null ? t('stats.needTwoFull') : t('stats.lastConsumption', { value: f.consumption(stats.last) })}
        />
        <Stat label={t('stats.avgPrice')} value={stats.price === null ? '—' : f.pricePerLiter(stats.price)} />
      </View>
      <View style={[styles.divider, { backgroundColor: theme.backgroundSelected }]} />
      <View style={styles.row}>
        <Stat label={t('stats.thisMonth')} value={f.euro(stats.spending.thisMonth)} />
        <Stat
          label={t('stats.monthlyAverage')}
          value={stats.spending.monthlyAverage === null ? '—' : f.euro(stats.spending.monthlyAverage)}
        />
      </View>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: Spacing.three,
  },
  // Wraps to one stat per line with large text sizes.
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.three,
  },
  stat: {
    flex: 1,
    minWidth: 140,
    gap: Spacing.half,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
  },
});
