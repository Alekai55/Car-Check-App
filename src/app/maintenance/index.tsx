import { SymbolView } from 'expo-symbols';
import { Image, StyleSheet, View } from 'react-native';

import { GlassCard } from '@/components/glass-card';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Brand, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useI18n } from '@/i18n';

/**
 * Placeholder until maintenance records exist. The logo's clipboard with a single tick
 * says "work in progress"; the list below mirrors it with what this tab will hold.
 */

const LOGO = 140;

const UPCOMING = [
  { icon: { ios: 'drop.halffull', android: 'oil_barrel' }, title: 'maintenance.oil', detail: 'maintenance.oilDetail' },
  { icon: { ios: 'circle.circle', android: 'tire_repair' }, title: 'maintenance.tires', detail: 'maintenance.tiresDetail' },
  { icon: { ios: 'checkmark.seal', android: 'verified' }, title: 'maintenance.itv', detail: 'maintenance.itvDetail' },
] as const;

export default function MaintenanceScreen() {
  const theme = useTheme();
  const { t } = useI18n();

  return (
    <Screen contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <View style={styles.tile} accessibilityRole="image" accessibilityLabel={t('maintenance.logoLabel')}>
          <Image source={require('@/../assets/images/intro/car.png')} style={styles.layer} />
          <Image source={require('@/../assets/images/intro/board.png')} style={styles.layer} />
          <Image source={require('@/../assets/images/intro/line-0.png')} style={styles.layer} />
          <Image source={require('@/../assets/images/intro/check-0.png')} style={styles.layer} />
          <Image source={require('@/../assets/images/intro/line-1.png')} style={styles.layer} />
          <Image source={require('@/../assets/images/intro/line-2.png')} style={styles.layer} />
          <Image source={require('@/../assets/images/intro/line-3.png')} style={styles.layer} />
        </View>
        <ThemedText type="title" style={styles.center}>
          {t('maintenance.placeholderTitle')}
        </ThemedText>
        <ThemedText themeColor="textSecondary" style={[styles.center, styles.lead]}>
          {t('maintenance.placeholderLead')}
        </ThemedText>
      </View>

      <GlassCard style={styles.list}>
        {UPCOMING.map((item, i) => (
          <View
            key={item.title}
            style={[styles.row, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderColor: theme.textSecondary }]}>
            <SymbolView name={item.icon} size={24} tintColor={theme.tint} />
            <View style={styles.rowText}>
              <ThemedText type="smallBold">{t(item.title)}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {t(item.detail)}
              </ThemedText>
            </View>
            <SymbolView name={{ ios: 'circle', android: 'radio_button_unchecked' }} size={20} tintColor={theme.textSecondary} />
          </View>
        ))}
      </GlassCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.five,
    paddingTop: Spacing.four,
  },
  hero: {
    alignItems: 'center',
    gap: Spacing.three,
  },
  tile: {
    width: LOGO,
    height: LOGO,
    borderRadius: LOGO * 0.225,
    borderCurve: 'continuous',
    backgroundColor: Brand.green,
    overflow: 'hidden',
    marginBottom: Spacing.two,
  },
  layer: {
    position: 'absolute',
    top: LOGO * 0.1,
    left: LOGO * 0.1,
    width: LOGO * 0.8,
    height: LOGO * 0.8,
  },
  center: {
    textAlign: 'center',
  },
  lead: {
    maxWidth: 300,
  },
  list: {
    paddingVertical: 0,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingVertical: Spacing.three,
  },
  rowText: {
    flex: 1,
    gap: Spacing.half,
  },
});
