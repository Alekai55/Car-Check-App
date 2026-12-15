import { StyleSheet, Switch, View } from 'react-native';

import { GlassCard } from '@/components/glass-card';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { setDynamicColor, useDynamicColor } from '@/hooks/theme-preference';
import { dynamicColorSupported, useTheme } from '@/hooks/use-theme.android';
import { useI18n } from '@/i18n';

/** Material You switch: the wallpaper colours instead of Car-Check's green (Android 12+). */
export function AppearanceSection() {
  const theme = useTheme();
  const { t } = useI18n();
  const enabled = useDynamicColor();
  const supported = dynamicColorSupported();

  return (
    <>
      <ThemedText type="smallBold" themeColor="textSecondary" style={styles.sectionTitle}>
        {t('appearance.section').toUpperCase()}
      </ThemedText>
      <GlassCard style={styles.card}>
        <View style={styles.row}>
          <ThemedText style={styles.label}>{t('appearance.dynamic')}</ThemedText>
          <Switch
            value={enabled && supported}
            onValueChange={setDynamicColor}
            disabled={!supported}
            accessibilityLabel={t('appearance.dynamic')}
            trackColor={{ true: theme.tint, false: theme.backgroundSelected }}
            thumbColor={enabled && supported ? theme.backgroundElement : theme.textSecondary}
          />
        </View>
        <ThemedText type="small" themeColor="textSecondary">
          {t(supported ? 'appearance.dynamicHint' : 'appearance.unavailable')}
        </ThemedText>
      </GlassCard>
    </>
  );
}

const styles = StyleSheet.create({
  sectionTitle: {
    marginTop: Spacing.three,
    marginLeft: Spacing.three,
    marginBottom: -Spacing.two,
  },
  card: {
    gap: Spacing.two,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  label: {
    flex: 1,
  },
});
