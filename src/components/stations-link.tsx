import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Platform, Pressable, StyleSheet, View } from 'react-native';

import { GlassCard } from '@/components/glass-card';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useI18n } from '@/i18n';

/** Entry to the nearby fuel prices, at the top of the refuels list. */
export function StationsLink() {
  const theme = useTheme();
  const { t } = useI18n();

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push('/refuels/stations')}
      android_ripple={{ color: theme.tintSoft, foreground: true }}
      style={({ pressed }) => [styles.pressable, pressed && Platform.OS === 'ios' && { opacity: 0.7 }]}>
      <GlassCard style={styles.card}>
        <SymbolView name={{ ios: 'mappin.and.ellipse', android: 'local_gas_station' }} size={26} tintColor={theme.tint} />
        <View style={styles.text}>
          <ThemedText type="smallBold" style={styles.title}>
            {t('stations.linkTitle')}
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {t('stations.linkSubtitle')}
          </ThemedText>
        </View>
        <SymbolView name={{ ios: 'chevron.right', android: 'chevron_right' }} size={16} tintColor={theme.textSecondary} />
      </GlassCard>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressable: {
    borderRadius: 24,
    overflow: 'hidden',
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  text: {
    flex: 1,
    gap: Spacing.half,
  },
  title: {
    fontSize: 16,
  },
});
