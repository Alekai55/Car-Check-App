import { Pressable, StyleSheet, View } from 'react-native';

import { GlassCard } from '@/components/glass-card';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import type { Wash } from '@/db/washes';
import { useTheme } from '@/hooks/use-theme';
import { useI18n } from '@/i18n';
import { washPlaceKey, washTypeKey } from '@/lib/wash';

type Props = { wash: Wash; onPress: () => void; onLongPress: () => void };

export function WashCard({ wash, onPress, onLongPress }: Props) {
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
              {f.date(wash.date)}
            </ThemedText>
            <View style={[styles.badge, { backgroundColor: theme.tintSoft }]}>
              <ThemedText type="small" style={{ color: theme.tint }}>
                {t(washPlaceKey(wash.place))}
              </ThemedText>
            </View>
          </View>
          <View style={styles.row}>
            <ThemedText type="subtitle">{t(washTypeKey(wash.type))}</ThemedText>
            {wash.price !== null && <ThemedText themeColor="textSecondary">{f.euro(wash.price)}</ThemedText>}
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
