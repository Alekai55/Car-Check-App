import { DatePicker, Host } from '@expo/ui/swift-ui';
import { labelsHidden, tint } from '@expo/ui/swift-ui/modifiers';
import { router, Stack } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { StyleSheet, Switch, View } from 'react-native';

import { FormField } from '@/components/form-field';
import { GlassCard } from '@/components/glass-card';
import { HeaderButton } from '@/components/header-button';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { addRefuel } from '@/db/refuels';
import { useTheme } from '@/hooks/use-theme';
import { formatEuro, parseDecimal } from '@/lib/format';
import { refuelTotal, validateRefuel, type RefuelForm } from '@/lib/refuel';

export default function NewRefuelScreen() {
  const db = useSQLiteContext();
  const theme = useTheme();
  const [form, setForm] = useState<RefuelForm>({
    date: new Date(),
    liters: '',
    pricePerLiter: '',
    odometerKm: '',
    isFullTank: true,
  });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof RefuelForm>(field: K, value: RefuelForm[K]) => {
    setForm((current) => ({ ...current, [field]: value }));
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
    await addRefuel(db, result.refuel);
    router.back();
  };

  return (
    <Screen keyboardDismissMode="interactive" keyboardShouldPersistTaps="handled">
      <Stack.Screen
        options={{
          headerLeft: () => <HeaderButton label="Cancelar" accessibilityLabel="Cancelar" onPress={() => router.back()} />,
          headerRight: () => (
            <HeaderButton label="Guardar" bold accessibilityLabel="Guardar repostaje" onPress={onSave} disabled={saving} />
          ),
        }}
      />

      <GlassCard style={styles.form}>
        <View style={[styles.row, styles.separator, { borderBottomColor: theme.backgroundSelected }]}>
          <ThemedText>Fecha</ThemedText>
          <Host matchContents>
            <DatePicker
              selection={form.date}
              range={{ end: new Date() }}
              displayedComponents={['date']}
              onDateChange={(date) => set('date', date)}
              modifiers={[labelsHidden(), tint(theme.tint)]}
            />
          </Host>
        </View>
        <FormField
          label="Litros"
          value={form.liters}
          onChangeText={(text) => set('liters', text)}
          placeholder="35,50"
          keyboardType="decimal-pad"
          autoFocus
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
    </Screen>
  );
}

const styles = StyleSheet.create({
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
  separator: {
    borderBottomWidth: StyleSheet.hairlineWidth,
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
