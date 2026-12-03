import { Pressable, StyleSheet, View } from 'react-native';

import { GlassCard } from '@/components/glass-card';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import type { Refuel } from '@/db/refuels';
import { useTheme } from '@/hooks/use-theme';
import { formatDate, formatEuro, formatKm, formatLiters, formatPricePerLiter } from '@/lib/format';
import { refuelTotal } from '@/lib/refuel';

type Props = { refuel: Refuel; onPress: () => void; onLongPress: () => void };

export function RefuelCard({ refuel, onPress, onLongPress }: Props) {
  const theme = useTheme();

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      accessibilityRole="button"
      accessibilityHint="Toca para editar; mantén pulsado para eliminar">
      {({ pressed }) => (
        <GlassCard style={pressed && styles.pressed}>
          <View style={styles.row}>
            <ThemedText type="smallBold" themeColor="textSecondary">
              {formatDate(refuel.date)}
            </ThemedText>
            {refuel.isFullTank && (
              <View style={[styles.badge, { backgroundColor: theme.tintSoft }]}>
                <ThemedText type="small" style={{ color: theme.tint }}>
                  Lleno
                </ThemedText>
              </View>
            )}
          </View>
          <View style={styles.row}>
            <ThemedText type="subtitle">{formatEuro(refuelTotal(refuel.liters, refuel.pricePerLiter))}</ThemedText>
            <ThemedText themeColor="textSecondary">{formatKm(refuel.odometerKm)}</ThemedText>
          </View>
          <ThemedText type="small" themeColor="textSecondary">
            {formatLiters(refuel.liters)} · {formatPricePerLiter(refuel.pricePerLiter)}
          </ThemedText>
        </GlassCard>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  badge: {
    borderRadius: 999,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.half,
  },
  pressed: {
    opacity: 0.7,
  },
});
