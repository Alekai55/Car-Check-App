import { Pressable, StyleSheet, View } from 'react-native';

import { GlassCard } from '@/components/glass-card';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import type { Wash } from '@/db/washes';
import { useTheme } from '@/hooks/use-theme';
import { formatDate, formatEuro } from '@/lib/format';
import { WASH_PLACE_LABELS, WASH_TYPE_LABELS } from '@/lib/wash';

type Props = { wash: Wash; onPress: () => void; onLongPress: () => void };

export function WashCard({ wash, onPress, onLongPress }: Props) {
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
              {formatDate(wash.date)}
            </ThemedText>
            <View style={[styles.badge, { backgroundColor: theme.tintSoft }]}>
              <ThemedText type="small" style={{ color: theme.tint }}>
                {WASH_PLACE_LABELS[wash.place]}
              </ThemedText>
            </View>
          </View>
          <View style={styles.row}>
            <ThemedText type="subtitle">{WASH_TYPE_LABELS[wash.type]}</ThemedText>
            {wash.price !== null && <ThemedText themeColor="textSecondary">{formatEuro(wash.price)}</ThemedText>}
          </View>
          {wash.notes && (
            <ThemedText type="small" themeColor="textSecondary">
              {wash.notes}
            </ThemedText>
          )}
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
