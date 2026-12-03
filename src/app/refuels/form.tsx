import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Switch, View } from 'react-native';

import { DateField } from '@/components/date-field';
import { FormField } from '@/components/form-field';
import { GlassCard } from '@/components/glass-card';
import { HeaderButton } from '@/components/header-button';
import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { addRefuel, deleteRefuel, getRefuel, updateRefuel } from '@/db/refuels';
import { useTheme } from '@/hooks/use-theme';
import { formatEuro, parseDecimal } from '@/lib/format';
import { EMPTY_REFUEL_FORM, refuelTotal, refuelToForm, validateRefuel, type RefuelForm } from '@/lib/refuel';

/** Add a refuel, or edit one when opened with `?id=`. */
export default function RefuelFormScreen() {
  const db = useSQLiteContext();
  const theme = useTheme();
  const params = useLocalSearchParams<{ id?: string }>();
  const id = params.id ? Number(params.id) : null;

  const [form, setForm] = useState<RefuelForm | null>(id === null ? EMPTY_REFUEL_FORM() : null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (id === null) return;
    getRefuel(db, id).then((refuel) => {
      if (refuel) setForm(refuelToForm(refuel));
      else router.back();
    });
  }, [db, id]);

  if (form === null) return <ActivityIndicator style={styles.loading} />;

  const set = <K extends keyof RefuelForm>(field: K, value: RefuelForm[K]) => {
    setForm((current) => current && { ...current, [field]: value });
    setError(null);
  };

  const liters = parseDecimal(form.liters);
  const price = parseDecimal(form.pricePerLiter);
  const total = liters !== undefined && price !== undefined ? refuelTotal(liters, price) : null;

  const onSave = async () => {
    const result = validateRefuel(form);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setSaving(true);
    if (id === null) await addRefuel(db, result.refuel);
    else await updateRefuel(db, id, result.refuel);
    router.back();
  };

  const onDelete = () => {
    if (id === null) return;
    Alert.alert('Eliminar repostaje', '¿Seguro que quieres eliminarlo?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: () => deleteRefuel(db, id).then(() => router.back()) },
    ]);
  };

  return (
    <Screen keyboardDismissMode="interactive" keyboardShouldPersistTaps="handled">
      <Stack.Screen
        options={{
          title: id === null ? 'Nuevo repostaje' : 'Editar repostaje',
          headerLeft: () => <HeaderButton label="Cancelar" accessibilityLabel="Cancelar" onPress={() => router.back()} />,
          headerRight: () => (
            <HeaderButton label="Guardar" bold accessibilityLabel="Guardar repostaje" onPress={onSave} disabled={saving} />
          ),
        }}
      />

      <GlassCard style={styles.form}>
        <DateField value={form.date} onChange={(date) => set('date', date)} />
        <FormField
          label="Litros"
          value={form.liters}
          onChangeText={(text) => set('liters', text)}
          placeholder="35,50"
          keyboardType="decimal-pad"
          autoFocus={id === null}
        />
        <FormField
          label="Precio por litro (€)"
          value={form.pricePerLiter}
          onChangeText={(text) => set('pricePerLiter', text)}
          placeholder="1,459"
          keyboardType="decimal-pad"
        />
        <FormField
          label="Kilómetros del cuentakilómetros"
          value={form.odometerKm}
          onChangeText={(text) => set('odometerKm', text)}
          placeholder="185000"
          keyboardType="number-pad"
        />
        <View style={styles.row}>
          <ThemedText>Depósito lleno</ThemedText>
          <Switch value={form.isFullTank} onValueChange={(value) => set('isFullTank', value)} trackColor={{ true: theme.tint }} />
        </View>
      </GlassCard>

      <GlassCard style={styles.totalCard}>
        <ThemedText themeColor="textSecondary">Total</ThemedText>
        <ThemedText type="subtitle">{total === null ? '—' : formatEuro(total)}</ThemedText>
      </GlassCard>

      {error && <ThemedText style={[styles.error, { color: theme.danger }]}>{error}</ThemedText>}
      {id !== null && <PrimaryButton title="Eliminar repostaje" variant="danger" onPress={onDelete} />}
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
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.two,
  },
  totalCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  error: {
    textAlign: 'center',
  },
});
