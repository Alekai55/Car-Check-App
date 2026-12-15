import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Keyboard, StyleSheet } from 'react-native';

import { DateField } from '@/components/date-field';
import { FormError } from '@/components/form-error';
import { FormField } from '@/components/form-field';
import { GlassCard } from '@/components/glass-card';
import { haptics } from '@/components/haptics';
import { headerButtons } from '@/components/header-items';
import { KeyboardToolbar } from '@/components/keyboard-toolbar';
import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { Spacing } from '@/constants/theme';
import { addMaintenance, deleteMaintenance, getMaintenance, updateMaintenance } from '@/db/maintenance';
import { getVehicle } from '@/db/vehicle';
import { useFieldChain } from '@/hooks/use-field-chain';
import { useReminders } from '@/hooks/use-reminders';
import { useI18n, type TranslationKey } from '@/i18n';
import { toIsoDate } from '@/lib/format';
import {
  EMPTY_MAINTENANCE_FORM,
  isMaintenanceType,
  maintenanceToForm,
  maintenanceTypeKey,
  validateMaintenance,
  type MaintenanceForm,
  type MaintenanceType,
} from '@/lib/maintenance';

const TOOLBAR_ID = 'maintenance-form';

/** Log a maintenance item (`?type=`), or edit a record (`?id=`). */
export default function MaintenanceFormScreen() {
  const db = useSQLiteContext();
  const { t, f } = useI18n();
  const { sync } = useReminders();
  const params = useLocalSearchParams<{ id?: string; type?: string }>();
  const id = params.id ? Number(params.id) : null;
  const chain = useFieldChain(3);

  const [type, setType] = useState<MaintenanceType | null>(isMaintenanceType(params.type) ? params.type : null);
  const [form, setForm] = useState<MaintenanceForm | null>(id === null ? EMPTY_MAINTENANCE_FORM() : null);
  const [kmHint, setKmHint] = useState<string | undefined>();
  const [error, setError] = useState<TranslationKey | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (id !== null) {
      getMaintenance(db, id).then((record) => {
        if (!record) return router.back();
        setType(record.type);
        setForm(maintenanceToForm(record));
      });
    }
    getVehicle(db).then((vehicle) => setKmHint(vehicle?.currentKm ? String(vehicle.currentKm) : undefined));
  }, [db, id]);

  if (form === null || type === null) return <ActivityIndicator style={styles.loading} />;

  const set = <K extends keyof MaintenanceForm>(field: K, value: MaintenanceForm[K]) => {
    setForm((current) => current && { ...current, [field]: value });
    setError(null);
  };

  const onSave = async () => {
    const result = validateMaintenance(type, form);
    if (!result.ok) {
      Keyboard.dismiss();
      haptics.warning();
      setError(result.error);
      return;
    }
    setSaving(true);
    if (id === null) await addMaintenance(db, result.record);
    else await updateMaintenance(db, id, result.record);
    haptics.success();
    sync();
    router.back();
  };

  const onDelete = () => {
    if (id === null) return;
    haptics.warning();
    Alert.alert(t('maintenance.deleteTitle'), t('maintenance.deleteConfirm', { date: f.date(toIsoDate(form.date)) }), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.delete'),
        style: 'destructive',
        onPress: () =>
          deleteMaintenance(db, id).then(() => {
            sync();
            router.back();
          }),
      },
    ]);
  };

  return (
    <Screen keyboardDismissMode="interactive" keyboardShouldPersistTaps="handled">
      <Stack.Screen
        options={{
          title: t(maintenanceTypeKey(type)),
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
          label={t('common.optional', { label: t('refuels.odometer') })}
          value={form.odometerKm}
          onChangeText={(text) => set('odometerKm', text)}
          placeholder={kmHint ?? '185000'}
          keyboardType="number-pad"
          inputAccessoryViewID={TOOLBAR_ID}
          {...chain.field(0)}
        />
        <FormField
          label={t('common.optional', { label: t('maintenance.cost') })}
          value={form.cost}
          onChangeText={(text) => set('cost', text)}
          placeholder="45,90"
          keyboardType="decimal-pad"
          inputAccessoryViewID={TOOLBAR_ID}
          {...chain.field(1)}
        />
        <FormField
          label={t('common.optional', { label: t('washes.notes') })}
          value={form.notes}
          onChangeText={(text) => set('notes', text)}
          placeholder={t('maintenance.notesPlaceholder')}
          multiline
          inputAccessoryViewID={TOOLBAR_ID}
          {...chain.field(2)}
          last
        />
      </GlassCard>

      {id !== null && <PrimaryButton title={t('maintenance.deleteButton')} variant="danger" onPress={onDelete} />}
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
});
