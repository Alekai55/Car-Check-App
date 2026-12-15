import { Pressable, StyleSheet, View } from 'react-native';

import { GlassCard } from '@/components/glass-card';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import type { Refuel } from '@/db/refuels';
import { useTheme } from '@/hooks/use-theme';
import { useI18n } from '@/i18n';
import { refuelTotal } from '@/lib/refuel';

type Props = { refuel: Refuel; onPress: () => void; onLongPress: () => void };

export function RefuelCard({ refuel, onPress, onLongPress }: Props) {
  const theme = useTheme();
  const { t, f } = useI18n();

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      accessibilityRole="button"
      accessibilityHint={t('common.cardHint')}>
      {({ pressed }) => (
        <GlassCard style={pressed && styles.pressed}>
          <View style={styles.row}>
            <ThemedText type="smallBold" themeColor="textSecondary">
              {f.date(refuel.date)}
            </ThemedText>
            {refuel.isFullTank && (
              <View style={[styles.badge, { backgroundColor: theme.tintSoft }]}>
                <ThemedText type="small" style={{ color: theme.tint }}>
                  {t('refuels.fullBadge')}
                </ThemedText>
              </View>
            )}
          </View>
          <View style={styles.row}>
            <ThemedText type="subtitle">{f.euro(refuelTotal(refuel.liters, refuel.pricePerLiter))}</ThemedText>
            <ThemedText themeColor="textSecondary">{f.km(refuel.odometerKm)}</ThemedText>
          </View>
          <ThemedText type="small" themeColor="textSecondary">
            {f.liters(refuel.liters)} · {f.pricePerLiter(refuel.pricePerLiter)}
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
