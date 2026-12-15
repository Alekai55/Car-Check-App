import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState, type ReactNode } from 'react';
import { Image, StyleSheet, View } from 'react-native';

import { useBackupActions } from '@/components/backup-section';
import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { VehicleFields } from '@/components/vehicle-fields';
import { Spacing } from '@/constants/theme';
import { getVehicle, saveVehicle } from '@/db/vehicle';
import { useTheme } from '@/hooks/use-theme';
import { useI18n, type TranslationKey } from '@/i18n';
import { EMPTY_VEHICLE_FORM, validateVehicle, type VehicleForm } from '@/lib/vehicle';

const LOGO = 112;

/**
 * Shows the welcome screen until there is a vehicle, then the app. A new install starts
 * without one (see migration v4), so everyone sets up their own car first.
 */
export function WelcomeGate({ children }: { children: ReactNode }) {
  const db = useSQLiteContext();
  const [hasVehicle, setHasVehicle] = useState<boolean | null>(null);

  useEffect(() => {
    getVehicle(db).then((vehicle) => setHasVehicle(vehicle !== null));
  }, [db]);

  if (hasVehicle === null) return null;
  if (!hasVehicle) return <Welcome onDone={() => setHasVehicle(true)} />;
  return children;
}

function Welcome({ onDone }: { onDone: () => void }) {
  const db = useSQLiteContext();
  const theme = useTheme();
  const { t } = useI18n();
  const [form, setForm] = useState<VehicleForm>(EMPTY_VEHICLE_FORM);
  const [error, setError] = useState<TranslationKey | null>(null);
  // Moving from Expo Go to the installed app: start from a backup instead.
  const { onImport, busy } = useBackupActions({ onImported: onDone });

  const onStart = async () => {
    const result = validateVehicle(form);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    await saveVehicle(db, result.vehicle);
    onDone();
  };

  return (
    <Screen
      keyboardDismissMode="interactive"
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <Image source={require('@/../assets/images/icon.png')} style={styles.logo} accessibilityIgnoresInvertColors />
        <ThemedText type="title" style={styles.center} accessibilityRole="header">
          {t('welcome.title')}
        </ThemedText>
        <ThemedText themeColor="textSecondary" style={styles.center}>
          {t('welcome.lead')}
        </ThemedText>
      </View>

      <VehicleFields
        form={form}
        onChange={(field, value) => {
          setForm((current) => ({ ...current, [field]: value }));
          setError(null);
        }}
        onSubmit={onStart}
      />

      {error && (
        <ThemedText accessibilityLiveRegion="polite" style={[styles.center, { color: theme.danger }]}>
          {t(error)}
        </ThemedText>
      )}
      <View style={styles.actions}>
        <PrimaryButton title={t('welcome.start')} onPress={onStart} />
        <PrimaryButton title={t('welcome.import')} variant="secondary" onPress={onImport} disabled={busy} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingTop: Spacing.six,
    paddingBottom: Spacing.five,
    gap: Spacing.four,
  },
  hero: {
    alignItems: 'center',
    gap: Spacing.three,
  },
  logo: {
    width: LOGO,
    height: LOGO,
    borderRadius: LOGO * 0.225,
    borderCurve: 'continuous',
  },
  center: {
    textAlign: 'center',
  },
  actions: {
    gap: Spacing.three,
  },
});
