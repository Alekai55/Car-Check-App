import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { SymbolView } from 'expo-symbols';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { BackupSection } from '@/components/backup-section';
import { FormField } from '@/components/form-field';
import { GlassCard } from '@/components/glass-card';
import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { getVehicle, saveVehicle, type Vehicle } from '@/db/vehicle';
import { useTheme } from '@/hooks/use-theme';
import { formatKm } from '@/lib/format';
import { validateVehicle, type VehicleForm } from '@/lib/vehicle';

const EMPTY_FORM: VehicleForm = { plate: '', model: '', currentKm: '' };

function toForm(vehicle: Vehicle): VehicleForm {
  return { plate: vehicle.plate, model: vehicle.model, currentKm: vehicle.currentKm?.toString() ?? '' };
}

export default function SettingsScreen() {
  const db = useSQLiteContext();
  const theme = useTheme();
  const [saved, setSaved] = useState<Vehicle | null>(null);
  const [form, setForm] = useState<VehicleForm>(EMPTY_FORM);
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null);

  const load = useCallback(() => {
    getVehicle(db).then((vehicle) => {
      setSaved(vehicle);
      if (vehicle) setForm(toForm(vehicle));
    });
  }, [db]);

  // Reload on focus: a new refuel may have moved the odometer forward.
  useFocusEffect(load);

  const update = (field: keyof VehicleForm) => (text: string) => {
    setForm((current) => ({ ...current, [field]: text }));
    setMessage(null);
  };

  const onSave = async () => {
    const result = validateVehicle(form);
    if (!result.ok) {
      setMessage({ text: result.error, error: true });
      return;
    }
    await saveVehicle(db, result.vehicle);
    setSaved(result.vehicle);
    setForm(toForm(result.vehicle));
    setMessage({ text: 'Guardado', error: false });
  };

  return (
    <Screen keyboardDismissMode="interactive" keyboardShouldPersistTaps="handled">
      <GlassCard style={styles.summary}>
        <SymbolView name={{ ios: 'car.fill', android: 'directions_car_filled' }} size={36} tintColor={theme.tint} />
        <View style={styles.summaryText}>
          <ThemedText type="subtitle">{saved?.model ?? 'Tu coche'}</ThemedText>
          <ThemedText themeColor="textSecondary">
            {saved ? `${saved.plate} · ${formatKm(saved.currentKm)}` : 'Cargando…'}
          </ThemedText>
        </View>
      </GlassCard>

      <ThemedText type="smallBold" themeColor="textSecondary" style={styles.sectionTitle}>
        VEHÍCULO
      </ThemedText>
      <GlassCard style={styles.form}>
        <FormField label="Modelo" value={form.model} onChangeText={update('model')} placeholder="Daewoo Lacetti" />
        <FormField
          label="Matrícula"
          value={form.plate}
          onChangeText={update('plate')}
          placeholder="0000ABC"
          autoCapitalize="characters"
          autoCorrect={false}
        />
        <FormField
          label="Kilómetros actuales"
          value={form.currentKm}
          onChangeText={update('currentKm')}
          placeholder="Ej. 185000"
          keyboardType="number-pad"
          last
        />
      </GlassCard>

      <PrimaryButton title="Guardar" onPress={onSave} />
      {message && (
        <ThemedText style={[styles.message, { color: message.error ? theme.danger : theme.tint }]}>
          {message.text}
        </ThemedText>
      )}

      <BackupSection onImported={load} />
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
  form: {
    gap: 0,
    paddingVertical: Spacing.two,
  },
  message: {
    textAlign: 'center',
  },
});
