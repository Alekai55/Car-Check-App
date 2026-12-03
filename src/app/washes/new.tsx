import { router, Stack } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { DateField } from '@/components/date-field';
import { FormField } from '@/components/form-field';
import { GlassCard } from '@/components/glass-card';
import { HeaderButton } from '@/components/header-button';
import { Screen } from '@/components/screen';
import { SegmentedField } from '@/components/segmented-field';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { addWash } from '@/db/washes';
import { useTheme } from '@/hooks/use-theme';
import { validateWash, WASH_PLACE_LABELS, WASH_TYPE_LABELS, type WashForm } from '@/lib/wash';

export default function NewWashScreen() {
  const db = useSQLiteContext();
  const theme = useTheme();
  const [form, setForm] = useState<WashForm>({
    date: new Date(),
    type: 'exterior',
    place: 'tunnel',
    price: '',
    notes: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof WashForm>(field: K, value: WashForm[K]) => {
    setForm((current) => ({ ...current, [field]: value }));
    setError(null);
  };

  const onSave = async () => {
    const result = validateWash(form);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setSaving(true);
    await addWash(db, result.wash);
    router.back();
  };

  return (
    <Screen keyboardDismissMode="interactive" keyboardShouldPersistTaps="handled">
      <Stack.Screen
        options={{
          headerLeft: () => <HeaderButton label="Cancelar" accessibilityLabel="Cancelar" onPress={() => router.back()} />,
          headerRight: () => (
            <HeaderButton label="Guardar" bold accessibilityLabel="Guardar lavado" onPress={onSave} disabled={saving} />
          ),
        }}
      />

      <GlassCard style={styles.form}>
        <DateField value={form.date} onChange={(date) => set('date', date)} />
        <SegmentedField label="Tipo" value={form.type} options={WASH_TYPE_LABELS} onChange={(type) => set('type', type)} />
        <SegmentedField label="Lugar" value={form.place} options={WASH_PLACE_LABELS} onChange={(place) => set('place', place)} />
        <FormField
          label="Precio (€, opcional)"
          value={form.price}
          onChangeText={(text) => set('price', text)}
          placeholder="6,50"
          keyboardType="decimal-pad"
        />
        <FormField
          label="Notas (opcional)"
          value={form.notes}
          onChangeText={(text) => set('notes', text)}
          placeholder="Cera, aspirado, llantas…"
          multiline
          last
        />
      </GlassCard>

      {error && <ThemedText style={[styles.error, { color: theme.danger }]}>{error}</ThemedText>}
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: 0,
    paddingVertical: Spacing.two,
  },
  error: {
    textAlign: 'center',
  },
});
