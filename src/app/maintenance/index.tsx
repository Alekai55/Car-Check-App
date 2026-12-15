import { router, useFocusEffect } from 'expo-router';
import { ActivityIndicator, Pressable, StyleSheet, Platform, useWindowDimensions, View } from 'react-native';

import { GlassCard } from '@/components/glass-card';
import { MaintenanceTile } from '@/components/maintenance-tile';
import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useMaintenance } from '@/hooks/use-maintenance';
import { useReminders } from '@/hooks/use-reminders';
import { useTheme } from '@/hooks/use-theme';
import { useI18n } from '@/i18n';

/** Each maintenance item with its last and next date; tap one for its history. */
export default function MaintenanceScreen() {
  const theme = useTheme();
  const { t } = useI18n();
  const { state, dues } = useMaintenance();
  const reminders = useReminders();
  // Two columns on a phone, three on a tablet.
  const columns = useWindowDimensions().width >= 600 ? 3 : 2;
  // Km and records may have changed elsewhere (a refuel moves the pace): re-plan.
  useFocusEffect(reminders.sync);

  if (!state || !dues) {
    return (
      <Screen>
        <ActivityIndicator />
      </Screen>
    );
  }

  return (
    <Screen>
      {reminders.permission !== null && reminders.permission !== 'granted' && (
        <GlassCard style={styles.reminders}>
          <ThemedText themeColor="textSecondary">
            {t(reminders.permission === 'denied' ? 'maintenance.remindersDenied' : 'maintenance.remindersOff')}
          </ThemedText>
          <PrimaryButton
            title={t(reminders.permission === 'denied' ? 'maintenance.openSettings' : 'maintenance.enableReminders')}
            variant="secondary"
            onPress={reminders.enable}
          />
        </GlassCard>
      )}

      <View style={styles.grid}>
        {dues.map((due) => (
          <View key={due.type} style={[styles.cell, { width: `${100 / columns}%` }]}>
            <Pressable
              onPress={() => router.push({ pathname: '/maintenance/[type]', params: { type: due.type } })}
              accessibilityRole="button"
              android_ripple={{ color: theme.tintSoft, foreground: true }}
              style={({ pressed }) => [styles.item, pressed && Platform.OS === 'ios' && styles.pressed]}>
              <MaintenanceTile due={due} />
            </Pressable>
          </View>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  reminders: {
    gap: Spacing.three,
  },
  // Gaps as padding inside each cell (2 × 8 = 16, like the rest of the screen), so the widths add up to exactly 100%.
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    margin: -Spacing.two,
  },
  cell: {
    padding: Spacing.two,
  },
  item: {
    borderRadius: 24,
    overflow: 'hidden',
  },
  pressed: {
    opacity: 0.85,
  },
});
