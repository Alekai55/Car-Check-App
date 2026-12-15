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
import { SegmentedField } from '@/components/segmented-field';
import { Spacing } from '@/constants/theme';
import { addWash, deleteWash, getWash, updateWash } from '@/db/washes';
import { useFieldChain } from '@/hooks/use-field-chain';
import { useI18n, type TranslationKey } from '@/i18n';
import { toIsoDate } from '@/lib/format';
import {
  duplicateWashForm,
  EMPTY_WASH_FORM,
  validateWash,
  WASH_PLACES,
  WASH_TYPES,
  washPlaceKey,
  washToForm,
  washTypeKey,
  type WashForm,
} from '@/lib/wash';

const TOOLBAR_ID = 'wash-form';

/** Add a wash, or edit one when opened with `?id=`. */
export default function WashFormScreen() {
  const db = useSQLiteContext();
  const { t, f } = useI18n();
  // `copy`: a new wash filled in from another one (iOS context menu "Duplicate").
  const params = useLocalSearchParams<{ id?: string; copy?: string }>();
  const id = params.id ? Number(params.id) : null;
  const copyId = id === null && params.copy ? Number(params.copy) : null;

  const [form, setForm] = useState<WashForm | null>(id === null && copyId === null ? EMPTY_WASH_FORM() : null);
  const [error, setError] = useState<TranslationKey | null>(null);
  const [saving, setSaving] = useState(false);
  const chain = useFieldChain(2);

  useEffect(() => {
    if (id !== null) {
      getWash(db, id).then((wash) => {
        if (wash) setForm(washToForm(wash));
        else router.back();
      });
    } else if (copyId !== null) {
      getWash(db, copyId).then((wash) => setForm(wash ? duplicateWashForm(wash) : EMPTY_WASH_FORM()));
    }
  }, [db, id, copyId]);

  if (form === null) return <ActivityIndicator style={styles.loading} />;

  const set = <K extends keyof WashForm>(field: K, value: WashForm[K]) => {
    setForm((current) => current && { ...current, [field]: value });
    setError(null);
  };

  const onSave = async () => {
    const result = validateWash(form);
    if (!result.ok) {
      Keyboard.dismiss();
      haptics.warning();
      setError(result.error);
      return;
    }
    setSaving(true);
    if (id === null) await addWash(db, result.wash);
    else await updateWash(db, id, result.wash);
    haptics.success();
    router.back();
  };

  const onDelete = () => {
    if (id === null) return;
    haptics.warning();
    Alert.alert(t('washes.deleteTitle'), t('washes.deleteConfirm', { date: f.date(toIsoDate(form.date)) }), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('common.delete'), style: 'destructive', onPress: () => deleteWash(db, id).then(() => router.back()) },
    ]);
  };

  return (
    <Screen keyboardDismissMode="interactive" keyboardShouldPersistTaps="handled">
      <Stack.Screen
        options={{
          title: id === null ? t('washes.new') : t('washes.edit'),
          ...headerButtons({
            left: [{ label: t('common.cancel'), onPress: () => router.back(), iosOnly: true }],
            right: [{ label: t('common.save'), onPress: onSave, prominent: true, disabled: saving }],
          }),
        }}
      />

      {error && <FormError message={t(error)} />}

      <GlassCard style={styles.form}>
        <DateField value={form.date} onChange={(date) => set('date', date)} />
        <SegmentedField
          label={t('washes.type')}
          value={form.type}
          options={labels(WASH_TYPES, (type) => t(washTypeKey(type)))}
          onChange={(type) => set('type', type)}
        />
        <SegmentedField
          label={t('washes.place')}
          value={form.place}
          options={labels(WASH_PLACES, (place) => t(washPlaceKey(place)))}
          onChange={(place) => set('place', place)}
        />
        <FormField
          label={t('common.optional', { label: t('washes.price') })}
          value={form.price}
          onChangeText={(text) => set('price', text)}
          placeholder="6,50"
          keyboardType="decimal-pad"
          inputAccessoryViewID={TOOLBAR_ID}
          {...chain.field(0)}
        />
        <FormField
          label={t('common.optional', { label: t('washes.notes') })}
          value={form.notes}
          onChangeText={(text) => set('notes', text)}
          placeholder={t('washes.notesPlaceholder')}
          multiline
          inputAccessoryViewID={TOOLBAR_ID}
          {...chain.field(1)}
          last
        />
      </GlassCard>

      {id !== null && <PrimaryButton title={t('washes.deleteButton')} variant="danger" onPress={onDelete} />}
      <KeyboardToolbar nativeID={TOOLBAR_ID} onNext={chain.hasNext ? chain.next : undefined} onDone={Keyboard.dismiss} />
    </Screen>
  );
}

/** `['a', 'b']` -> `{ a: label(a), b: label(b) }`, in order, for `SegmentedField`. */
function labels<T extends string>(keys: readonly T[], label: (key: T) => string): Record<T, string> {
  return Object.fromEntries(keys.map((key) => [key, label(key)])) as Record<T, string>;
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
