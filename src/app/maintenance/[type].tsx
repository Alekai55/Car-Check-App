import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Keyboard, StyleSheet, View } from 'react-native';

import { FormError } from '@/components/form-error';
import { FormField } from '@/components/form-field';
import { GlassCard } from '@/components/glass-card';
import { haptics } from '@/components/haptics';
import { KeyboardToolbar } from '@/components/keyboard-toolbar';
import { MaintenanceCard } from '@/components/maintenance-card';
import { PrimaryButton } from '@/components/primary-button';
import { RecordRow } from '@/components/record-row';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { useDeleteRecord } from '@/components/use-delete-record';
import { Spacing } from '@/constants/theme';
import { addMaintenance, deleteMaintenance, saveInterval } from '@/db/maintenance';
import { useFieldChain } from '@/hooks/use-field-chain';
import { useMaintenance } from '@/hooks/use-maintenance';
import { useReminders } from '@/hooks/use-reminders';
import { useTheme } from '@/hooks/use-theme';
import { useI18n, type TranslationKey } from '@/i18n';
import {
  intervalToForm,
  isMaintenanceType,
  maintenanceTypeKey,
  validateInterval,
  type IntervalForm,
  type MaintenanceRecord,
} from '@/lib/maintenance';

const TOOLBAR_ID = 'interval-form';

/** One maintenance item: status, "Log it", how often (editable) and its history. */
export default function MaintenanceTypeScreen() {
  const db = useSQLiteContext();
  const theme = useTheme();
  const { t, f } = useI18n();
  const { type } = useLocalSearchParams<{ type: string }>();
  const { state, dues, reload } = useMaintenance();
  const { sync } = useReminders();
  const chain = useFieldChain(2);
  // What the user is typing; until then, the saved interval.
  const [edited, setIntervalForm] = useState<IntervalForm | null>(null);
  const [message, setMessage] = useState<{ key: TranslationKey; error: boolean } | null>(null);

  const valid = isMaintenanceType(type);
  const due = valid ? dues?.find((d) => d.type === type) : undefined;

  const saved = valid && state ? state.intervals[type] : null;
  const interval = edited ?? (saved ? intervalToForm(saved) : null);

  useEffect(() => {
    if (!message || message.error) return;
    const timer = setTimeout(() => setMessage(null), 2000);
    return () => clearTimeout(timer);
  }, [message]);

  const { request: remove, snackbar } = useDeleteRecord<MaintenanceRecord>({
    remove: (record) => deleteMaintenance(db, record.id),
    restore: ({ id: _id, ...record }) => addMaintenance(db, record),
    reload: () => {
      reload();
      sync();
    },
    confirm: (record) => ({
      title: t('maintenance.deleteTitle'),
      message: t('maintenance.deleteConfirm', { date: f.date(record.date) }),
      action: t('common.delete'),
      cancel: t('common.cancel'),
    }),
    deleted: { message: t('maintenance.deleted'), undo: t('common.undo') },
  });

  if (!valid) return null;
  if (!state || !due) return <ActivityIndicator style={styles.loading} />;

  const history = state.records.filter((r) => r.type === type);

  const onSaveInterval = async () => {
    if (!interval) return;
    const result = validateInterval(interval);
    if (!result.ok) {
      Keyboard.dismiss();
      haptics.warning();
      setMessage({ key: result.error, error: true });
      return;
    }
    await saveInterval(db, type, result.interval);
    Keyboard.dismiss();
    haptics.success();
    setMessage({ key: 'common.saved', error: false });
    reload();
    sync();
  };

  return (
    <View style={styles.root}>
      <Screen keyboardDismissMode="interactive" keyboardShouldPersistTaps="handled">
        <Stack.Screen options={{ title: t(maintenanceTypeKey(type)) }} />

        <MaintenanceCard due={due} hasRegistrationDate={state.registrationDate !== null} />
        <PrimaryButton
          title={t('maintenance.record')}
          onPress={() => router.push({ pathname: '/maintenance/form', params: { type } })}
        />

        <ThemedText type="smallBold" themeColor="textSecondary" style={styles.sectionTitle}>
          {t('maintenance.interval').toUpperCase()}
        </ThemedText>
        {type === 'itv' ? (
          <GlassCard>
            <ThemedText themeColor="textSecondary">{t('maintenance.itvRule')}</ThemedText>
            {state.registrationDate === null && (
              <PrimaryButton title={t('vehicle.title')} variant="secondary" onPress={() => router.navigate('/vehicle')} />
            )}
          </GlassCard>
        ) : (
          interval && (
            <>
              {message?.error && <FormError message={t(message.key)} />}
              <GlassCard style={styles.form}>
                <FormField
                  label={t('maintenance.intervalMonths')}
                  value={interval.months}
                  onChangeText={(months) => {
                    setIntervalForm({ ...interval, months });
                    setMessage(null);
                  }}
                  placeholder="12"
                  keyboardType="number-pad"
                  inputAccessoryViewID={TOOLBAR_ID}
                  {...chain.field(0)}
                />
                <FormField
                  label={t('maintenance.intervalKm')}
                  value={interval.km}
                  onChangeText={(km) => {
                    setIntervalForm({ ...interval, km });
                    setMessage(null);
                  }}
                  placeholder="15000"
                  keyboardType="number-pad"
                  inputAccessoryViewID={TOOLBAR_ID}
                  {...chain.field(1)}
                  last
                />
              </GlassCard>
              <ThemedText type="small" themeColor="textSecondary" style={styles.hint}>
                {t('maintenance.intervalHint')}
              </ThemedText>
              <PrimaryButton title={t('common.save')} variant="secondary" onPress={onSaveInterval} />
              {message && !message.error && (
                <ThemedText accessibilityLiveRegion="polite" style={[styles.center, { color: theme.tint }]}>
                  {t(message.key)}
                </ThemedText>
              )}
            </>
          )
        )}

        {history.length > 0 && (
          <ThemedText type="smallBold" themeColor="textSecondary" style={styles.sectionTitle}>
            {t('maintenance.history').toUpperCase()}
          </ThemedText>
        )}
        {history.map((record) => (
          <RecordRow
            key={record.id}
            href={{ pathname: '/maintenance/form', params: { id: record.id } }}
            onDelete={() => remove(record)}>
            <GlassCard>
              <View style={styles.row}>
                <ThemedText type="smallBold">{f.date(record.date)}</ThemedText>
                {record.cost !== null && <ThemedText themeColor="textSecondary">{f.euro(record.cost)}</ThemedText>}
              </View>
              {record.odometerKm !== null && (
                <ThemedText type="small" themeColor="textSecondary">
                  {f.km(record.odometerKm)}
                </ThemedText>
              )}
              {record.notes && (
                <ThemedText type="small" themeColor="textSecondary">
                  {record.notes}
                </ThemedText>
              )}
            </GlassCard>
          </RecordRow>
        ))}
        <KeyboardToolbar nativeID={TOOLBAR_ID} onNext={chain.hasNext ? chain.next : undefined} onDone={Keyboard.dismiss} />
      </Screen>
      {snackbar}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  loading: {
    marginTop: Spacing.six,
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
  hint: {
    marginHorizontal: Spacing.three,
    marginTop: -Spacing.two,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  center: {
    textAlign: 'center',
  },
});
