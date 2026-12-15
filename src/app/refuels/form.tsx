import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Switch, View } from 'react-native';

import { DateField } from '@/components/date-field';
import { FormField } from '@/components/form-field';
import { GlassCard } from '@/components/glass-card';
import { headerButtons } from '@/components/header-items';
import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { addRefuel, deleteRefuel, getRefuel, updateRefuel } from '@/db/refuels';
import { useTheme } from '@/hooks/use-theme';
import { useI18n, type TranslationKey } from '@/i18n';
import { parseDecimal, toIsoDate } from '@/lib/format';
import { EMPTY_REFUEL_FORM, refuelTotal, refuelToForm, validateRefuel, type RefuelForm } from '@/lib/refuel';

/** Add a refuel, or edit one when opened with `?id=`. */
export default function RefuelFormScreen() {
  const db = useSQLiteContext();
  const theme = useTheme();
  const { t, f } = useI18n();
  const params = useLocalSearchParams<{ id?: string }>();
  const id = params.id ? Number(params.id) : null;

  const [form, setForm] = useState<RefuelForm | null>(id === null ? EMPTY_REFUEL_FORM() : null);
  const [error, setError] = useState<TranslationKey | null>(null);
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
    Alert.alert(t('refuels.deleteTitle'), t('refuels.deleteConfirm', { date: f.date(toIsoDate(form.date)) }), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('common.delete'), style: 'destructive', onPress: () => deleteRefuel(db, id).then(() => router.back()) },
    ]);
  };

  return (
    <Screen keyboardDismissMode="interactive" keyboardShouldPersistTaps="handled">
      <Stack.Screen
        options={{
          title: id === null ? t('refuels.new') : t('refuels.edit'),
          ...headerButtons({
            left: [{ label: t('common.cancel'), onPress: () => router.back(), iosOnly: true }],
            right: [{ label: t('common.save'), onPress: onSave, prominent: true, disabled: saving }],
          }),
        }}
      />

      <GlassCard style={styles.form}>
        <DateField value={form.date} onChange={(date) => set('date', date)} />
        <FormField
          label={t('refuels.liters')}
          value={form.liters}
          onChangeText={(text) => set('liters', text)}
          placeholder="35,50"
          keyboardType="decimal-pad"
          autoFocus={id === null}
        />
        <FormField
          label={t('refuels.pricePerLiter')}
          value={form.pricePerLiter}
          onChangeText={(text) => set('pricePerLiter', text)}
          placeholder="1,459"
          keyboardType="decimal-pad"
        />
        <FormField
          label={t('refuels.odometer')}
          value={form.odometerKm}
          onChangeText={(text) => set('odometerKm', text)}
          placeholder="185000"
          keyboardType="number-pad"
        />
        <View style={styles.row}>
          <ThemedText>{t('refuels.fullTank')}</ThemedText>
          <Switch value={form.isFullTank} onValueChange={(value) => set('isFullTank', value)} trackColor={{ true: theme.tint }} />
        </View>
      </GlassCard>

      <GlassCard style={styles.totalCard}>
        <ThemedText themeColor="textSecondary">{t('refuels.total')}</ThemedText>
        <ThemedText type="subtitle">{total === null ? '—' : f.euro(total)}</ThemedText>
      </GlassCard>

      {error && <ThemedText style={[styles.error, { color: theme.danger }]}>{t(error)}</ThemedText>}
      {id !== null && <PrimaryButton title={t('refuels.deleteButton')} variant="danger" onPress={onDelete} />}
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
