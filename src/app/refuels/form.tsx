import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Keyboard, StyleSheet, Switch, View } from 'react-native';

import { DateField } from '@/components/date-field';
import { FormError } from '@/components/form-error';
import { FormField } from '@/components/form-field';
import { GlassCard } from '@/components/glass-card';
import { haptics } from '@/components/haptics';
import { headerButtons } from '@/components/header-items';
import { KeyboardToolbar } from '@/components/keyboard-toolbar';
import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { addRefuel, deleteRefuel, getRefuel, listRefuels, updateRefuel, type NewRefuel, type Refuel } from '@/db/refuels';
import { getVehicle } from '@/db/vehicle';
import { useFieldChain } from '@/hooks/use-field-chain';
import { useTheme } from '@/hooks/use-theme';
import { useI18n, type TranslationKey } from '@/i18n';
import { decimalToInput, toIsoDate } from '@/lib/format';
import {
  duplicateRefuelForm,
  EMPTY_REFUEL_FORM,
  odometerConflict,
  refuelPreview,
  refuelToForm,
  validateRefuel,
  type RefuelForm,
} from '@/lib/refuel';

const TOOLBAR_ID = 'refuel-form';

/** Add a refuel, or edit one when opened with `?id=`. */
export default function RefuelFormScreen() {
  const db = useSQLiteContext();
  const theme = useTheme();
  const { t, f } = useI18n();
  // `copy`: a new refuel filled in from another one (iOS context menu "Duplicate").
  const params = useLocalSearchParams<{ id?: string; copy?: string }>();
  const id = params.id ? Number(params.id) : null;
  const copyId = id === null && params.copy ? Number(params.copy) : null;

  const [form, setForm] = useState<RefuelForm | null>(id === null && copyId === null ? EMPTY_REFUEL_FORM() : null);
  const [error, setError] = useState<TranslationKey | null>(null);
  const [saving, setSaving] = useState(false);
  // Other refuels (to check the km) and hints taken from the last one.
  const [history, setHistory] = useState<Refuel[]>([]);
  const [hints, setHints] = useState<{ price?: string; km?: string }>({});
  // The total is typed only when the litres are not; otherwise it is worked out.
  const chain = useFieldChain(4, (index) => index !== 2 || form?.liters === '');

  useEffect(() => {
    if (id !== null) {
      getRefuel(db, id).then((refuel) => {
        if (refuel) setForm(refuelToForm(refuel));
        else router.back();
      });
    } else if (copyId !== null) {
      getRefuel(db, copyId).then((refuel) => setForm(refuel ? duplicateRefuelForm(refuel) : EMPTY_REFUEL_FORM()));
    }
    Promise.all([listRefuels(db), getVehicle(db)]).then(([refuels, vehicle]) => {
      setHistory(refuels);
      const latest = refuels.find((r) => r.id !== id);
      setHints({
        price: latest ? decimalToInput(latest.pricePerLiter) : undefined,
        km: vehicle?.currentKm ? String(vehicle.currentKm) : undefined,
      });
    });
  }, [db, id, copyId]);

  if (form === null) return <ActivityIndicator style={styles.loading} />;

  const set = <K extends keyof RefuelForm>(field: K, value: RefuelForm[K]) => {
    setForm((current) => current && { ...current, [field]: value });
    setError(null);
  };

  const preview = refuelPreview(form);

  const save = async (refuel: NewRefuel) => {
    setSaving(true);
    if (id === null) await addRefuel(db, refuel);
    else await updateRefuel(db, id, refuel);
    haptics.success();
    router.back();
  };

  const onSave = () => {
    const result = validateRefuel(form);
    if (!result.ok) {
      // The error shows above the form: put the keyboard away so it can be seen.
      Keyboard.dismiss();
      haptics.warning();
      setError(result.error);
      return;
    }
    const conflict = odometerConflict(history, result.refuel, id);
    if (conflict) {
      haptics.warning();
      Alert.alert(
        t('refuels.kmConflictTitle'),
        t('refuels.kmConflict', { date: f.date(conflict.date), km: f.km(conflict.odometerKm) }),
        [
          { text: t('common.review'), style: 'cancel' },
          { text: t('refuels.saveAnyway'), onPress: () => save(result.refuel) },
        ],
      );
      return;
    }
    save(result.refuel);
  };

  const onDelete = () => {
    if (id === null) return;
    haptics.warning();
    Alert.alert(t('refuels.deleteTitle'), t('refuels.deleteConfirm', { date: f.date(toIsoDate(form.date)) }), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('common.delete'), style: 'destructive', onPress: () => deleteRefuel(db, id).then(() => router.back()) },
    ]);
  };

  const field = (index: number) => ({ ...chain.field(index), inputAccessoryViewID: TOOLBAR_ID });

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

      {error && <FormError message={t(error)} />}

      <GlassCard style={styles.form}>
        <DateField value={form.date} onChange={(date) => set('date', date)} />
        <FormField
          label={t('refuels.liters')}
          value={form.liters}
          onChangeText={(text) => set('liters', text)}
          placeholder={form.liters === '' && preview.liters !== null ? decimalToInput(preview.liters) : '35,50'}
          keyboardType="decimal-pad"
          autoFocus={id === null}
          {...field(0)}
        />
        <FormField
          label={t('refuels.pricePerLiter')}
          value={form.pricePerLiter}
          onChangeText={(text) => set('pricePerLiter', text)}
          placeholder={hints.price ?? '1,459'}
          keyboardType="decimal-pad"
          {...field(1)}
        />
        <FormField
          label={t('common.optional', { label: t('refuels.totalPaid') })}
          value={form.liters !== '' && preview.total !== null ? f.euro(preview.total) : form.total}
          onChangeText={(text) => set('total', text)}
          // With litres and price typed, the total is worked out and shown here.
          editable={form.liters === ''}
          placeholder="50,00"
          keyboardType="decimal-pad"
          {...field(2)}
        />
        <FormField
          label={t('refuels.odometer')}
          value={form.odometerKm}
          onChangeText={(text) => set('odometerKm', text)}
          placeholder={hints.km ?? '185000'}
          keyboardType="number-pad"
          {...field(3)}
        />
        <View style={styles.row}>
          <ThemedText>{t('refuels.fullTank')}</ThemedText>
          <Switch
            value={form.isFullTank}
            onValueChange={(value) => set('isFullTank', value)}
            trackColor={{ true: theme.tint }}
            accessibilityLabel={t('refuels.fullTank')}
          />
        </View>
      </GlassCard>

      {id !== null && <PrimaryButton title={t('refuels.deleteButton')} variant="danger" onPress={onDelete} />}
      <KeyboardToolbar nativeID={TOOLBAR_ID} onNext={chain.hasNext ? chain.next : undefined} onDone={Keyboard.dismiss} />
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
});
