import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet } from 'react-native';

import { DateField } from '@/components/date-field';
import { FormField } from '@/components/form-field';
import { GlassCard } from '@/components/glass-card';
import { HeaderButton } from '@/components/header-button';
import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { SegmentedField } from '@/components/segmented-field';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { addWash, deleteWash, getWash, updateWash } from '@/db/washes';
import { useTheme } from '@/hooks/use-theme';
import {
  EMPTY_WASH_FORM,
  validateWash,
  WASH_PLACE_LABELS,
  WASH_TYPE_LABELS,
  washToForm,
  type WashForm,
} from '@/lib/wash';

/** Add a wash, or edit one when opened with `?id=`. */
export default function WashFormScreen() {
  const db = useSQLiteContext();
  const theme = useTheme();
  const params = useLocalSearchParams<{ id?: string }>();
  const id = params.id ? Number(params.id) : null;

  const [form, setForm] = useState<WashForm | null>(id === null ? EMPTY_WASH_FORM() : null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (id === null) return;
    getWash(db, id).then((wash) => {
      if (wash) setForm(washToForm(wash));
      else router.back();
    });
  }, [db, id]);

  if (form === null) return <ActivityIndicator style={styles.loading} />;

  const set = <K extends keyof WashForm>(field: K, value: WashForm[K]) => {
    setForm((current) => current && { ...current, [field]: value });
    setError(null);
  };

  const onSave = async () => {
    const result = validateWash(form);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setSaving(true);
    if (id === null) await addWash(db, result.wash);
    else await updateWash(db, id, result.wash);
    router.back();
  };

  const onDelete = () => {
    if (id === null) return;
    Alert.alert('Eliminar lavado', '¿Seguro que quieres eliminarlo?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: () => deleteWash(db, id).then(() => router.back()) },
    ]);
  };

  return (
    <Screen keyboardDismissMode="interactive" keyboardShouldPersistTaps="handled">
      <Stack.Screen
        options={{
          title: id === null ? 'Nuevo lavado' : 'Editar lavado',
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
      {id !== null && <PrimaryButton title="Eliminar lavado" variant="danger" onPress={onDelete} />}
    </Screen>
  );
}

const styles = StyleSheet.create({
  loading: {
    marginTop: Spacing.six,
  },
  form: {
    gap: 0,
    paddingVertical: Spacing.two,
  },
  error: {
    textAlign: 'center',
  },
});
