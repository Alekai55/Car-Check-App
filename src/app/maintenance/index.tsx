import { router, useFocusEffect } from 'expo-router';
import { ActivityIndicator, Pressable, StyleSheet } from 'react-native';

import { GlassCard } from '@/components/glass-card';
import { MaintenanceCard } from '@/components/maintenance-card';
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

      {dues.map((due) => (
        <Pressable
          key={due.type}
          onPress={() => router.push({ pathname: '/maintenance/[type]', params: { type: due.type } })}
          accessibilityRole="button"
          android_ripple={{ color: theme.tintSoft, foreground: true }}
          style={({ pressed }) => [styles.item, pressed && styles.pressed]}>
          <MaintenanceCard due={due} hasRegistrationDate={state.registrationDate !== null} />
        </Pressable>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  reminders: {
    gap: Spacing.three,
  },
  item: {
    borderRadius: 24,
    overflow: 'hidden',
  },
  pressed: {
    opacity: 0.85,
  },
});
