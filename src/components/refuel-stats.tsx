import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { GlassCard } from '@/components/glass-card';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import type { Refuel } from '@/db/refuels';
import { useTheme } from '@/hooks/use-theme';
import { formatEuro, formatPricePerLiter } from '@/lib/format';
import { averageConsumption, averagePricePerLiter, consumptionSegments, fuelSpending } from '@/lib/stats';

function formatConsumption(value: number): string {
  return `${value.toLocaleString('es-ES', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} L/100`;
}

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <View style={styles.stat}>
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
          label="Consumo medio"
          value={stats.average === null ? '—' : formatConsumption(stats.average)}
          hint={stats.last === null ? 'Faltan 2 depósitos llenos' : `Último: ${formatConsumption(stats.last)}`}
        />
        <Stat label="Precio medio" value={stats.price === null ? '—' : formatPricePerLiter(stats.price)} />
      </View>
      <View style={[styles.divider, { backgroundColor: theme.backgroundSelected }]} />
      <View style={styles.row}>
        <Stat label="Este mes" value={formatEuro(stats.spending.thisMonth)} />
        <Stat
          label="Media mensual"
          value={stats.spending.monthlyAverage === null ? '—' : formatEuro(stats.spending.monthlyAverage)}
        />
      </View>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: Spacing.three,
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  stat: {
    flex: 1,
    gap: Spacing.half,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
  },
});
