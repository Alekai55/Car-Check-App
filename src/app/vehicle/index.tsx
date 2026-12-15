import { router, Stack, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { SymbolView } from 'expo-symbols';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { GlassCard } from '@/components/glass-card';
import { haptics } from '@/components/haptics';
import { headerButtons } from '@/components/header-items';
import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { VehicleFields } from '@/components/vehicle-fields';
import { Spacing } from '@/constants/theme';
import { getVehicle, saveVehicle, type Vehicle } from '@/db/vehicle';
import { useReminders } from '@/hooks/use-reminders';
import { useTheme } from '@/hooks/use-theme';
import { useI18n, type TranslationKey } from '@/i18n';
import { EMPTY_VEHICLE_FORM, validateVehicle, vehicleToForm, type VehicleForm } from '@/lib/vehicle';

/** Vehicle details. The gear in the header opens the app settings (language, backup). */
export default function VehicleScreen() {
  const db = useSQLiteContext();
  const theme = useTheme();
  const { t, f } = useI18n();
  const { sync } = useReminders();
  const [saved, setSaved] = useState<Vehicle | null>(null);
  const [form, setForm] = useState<VehicleForm>(EMPTY_VEHICLE_FORM);
  const [message, setMessage] = useState<{ text: TranslationKey; error: boolean } | null>(null);

  const load = useCallback(() => {
    getVehicle(db).then((vehicle) => {
      setSaved(vehicle);
      if (vehicle) setForm(vehicleToForm(vehicle));
    });
  }, [db]);

  // Reload on focus: a new refuel may have moved the odometer forward, or a backup was imported.
  useFocusEffect(load);

  // "Saved" fades out on its own; errors stay until the next edit.
  useEffect(() => {
    if (!message || message.error) return;
    const timer = setTimeout(() => setMessage(null), 2000);
    return () => clearTimeout(timer);
  }, [message]);

  const update = <K extends keyof VehicleForm>(field: K, value: VehicleForm[K]) => {
    setForm((current) => ({ ...current, [field]: value }));
    setMessage(null);
  };

  const onSave = async () => {
    const result = validateVehicle(form);
    if (!result.ok) {
      haptics.warning();
      setMessage({ text: result.error, error: true });
      return;
    }
    await saveVehicle(db, result.vehicle);
    setSaved(result.vehicle);
    setForm(vehicleToForm(result.vehicle));
    haptics.success();
    sync();
    setMessage({ text: 'common.saved', error: false });
  };

  return (
    <Screen keyboardDismissMode="interactive" keyboardShouldPersistTaps="handled">
      <Stack.Screen
        options={headerButtons({
          right: [
            {
              label: t('settings.title'),
              icon: { ios: 'gearshape', android: 'settings' },
              onPress: () => router.push('/vehicle/settings'),
            },
          ],
        })}
      />

      <GlassCard style={styles.summary}>
        <SymbolView name={{ ios: 'car.fill', android: 'directions_car' }} size={36} tintColor={theme.tint} />
        <View style={styles.summaryText}>
          <ThemedText type="subtitle">{saved?.model || t('vehicle.yourCar')}</ThemedText>
          <ThemedText themeColor="textSecondary">
            {saved ? [saved.plate, f.km(saved.currentKm)].filter(Boolean).join(' · ') : t('common.loading')}
          </ThemedText>
        </View>
      </GlassCard>

      <ThemedText type="smallBold" themeColor="textSecondary" style={styles.sectionTitle}>
        {t('vehicle.section').toUpperCase()}
      </ThemedText>
      <VehicleFields form={form} onChange={update} onSubmit={onSave} />

      <PrimaryButton title={t('common.save')} onPress={onSave} />
      {message && (
        <ThemedText
          accessibilityLiveRegion="polite"
          style={[styles.message, { color: message.error ? theme.danger : theme.tint }]}>
          {t(message.text)}
        </ThemedText>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  summaryText: {
    flex: 1,
  },
  sectionTitle: {
    marginTop: Spacing.two,
    marginLeft: Spacing.three,
    marginBottom: -Spacing.two,
  },
  message: {
    textAlign: 'center',
  },
});
