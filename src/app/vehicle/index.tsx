import { router, Stack, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { SymbolView } from 'expo-symbols';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import { DocumentCard } from '@/components/document-card';
import { GlassCard } from '@/components/glass-card';
import { haptics } from '@/components/haptics';
import { headerButtons } from '@/components/header-items';
import { openDocument } from '@/components/open-document';
import { PrimaryButton } from '@/components/primary-button';
import { RecordRow } from '@/components/record-row';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { TwoColumns } from '@/components/two-columns';
import { VehicleFields } from '@/components/vehicle-fields';
import { Spacing } from '@/constants/theme';
import { deleteDocument, listDocuments } from '@/db/documents';
import { getVehicle, saveVehicle, type Vehicle } from '@/db/vehicle';
import { useReminders } from '@/hooks/use-reminders';
import { useTheme } from '@/hooks/use-theme';
import { useI18n, type TranslationKey } from '@/i18n';
import { documentTypeKey, type VehicleDocument } from '@/lib/documents';
import { EMPTY_VEHICLE_FORM, validateVehicle, vehicleToForm, type VehicleForm } from '@/lib/vehicle';

/** Pause after typing before the vehicle is saved on its own. */
const AUTOSAVE_DELAY_MS = 800;

/** Vehicle details. The gear in the header opens the app settings (language, backup). */
export default function VehicleScreen() {
  const db = useSQLiteContext();
  const theme = useTheme();
  const { t, f } = useI18n();
  const { sync } = useReminders();
  const [saved, setSaved] = useState<Vehicle | null>(null);
  const [form, setForm] = useState<VehicleForm>(EMPTY_VEHICLE_FORM);
  const [documents, setDocuments] = useState<VehicleDocument[]>([]);
  const [message, setMessage] = useState<{ text: TranslationKey; error: boolean } | null>(null);

  // Edits waiting to be saved (autosave a moment after typing stops, or on leaving).
  const pending = useRef<VehicleForm | null>(null);

  const load = useCallback(() => {
    getVehicle(db).then((vehicle) => {
      setSaved(vehicle);
      if (vehicle && !pending.current) setForm(vehicleToForm(vehicle));
    });
    listDocuments(db).then(setDocuments);
  }, [db]);

  /** Saves the vehicle if the form is valid and changed; shows an error otherwise. */
  const save = useCallback(
    async (values: VehicleForm) => {
      pending.current = null;
      const result = validateVehicle(values);
      if (!result.ok) {
        setMessage({ text: result.error, error: true });
        return;
      }
      const current = await getVehicle(db);
      if (current && JSON.stringify(current) === JSON.stringify(result.vehicle)) return;
      await saveVehicle(db, result.vehicle);
      setSaved(result.vehicle);
      sync();
      setMessage({ text: 'common.saved', error: false });
    },
    [db, sync],
  );

  // Reload on focus: a new refuel may have moved the odometer forward, or a backup was
  // imported. On leaving, whatever is still pending is saved.
  useFocusEffect(
    useCallback(() => {
      load();
      return () => {
        if (pending.current) save(pending.current);
      };
    }, [load, save]),
  );

  // Autosave: a moment after the last change.
  useEffect(() => {
    if (!pending.current) return;
    const timer = setTimeout(() => pending.current && save(pending.current), AUTOSAVE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [form, save]);

  // "Saved" fades out on its own; errors stay until the next edit.
  useEffect(() => {
    if (!message || message.error) return;
    const timer = setTimeout(() => setMessage(null), 2000);
    return () => clearTimeout(timer);
  }, [message]);

  const update = <K extends keyof VehicleForm>(field: K, value: VehicleForm[K]) => {
    const next = { ...form, [field]: value };
    pending.current = next;
    setForm(next);
    setMessage(null);
  };

  /** Keyboard "done": save now, with the plate tidied up. */
  const onSubmit = async () => {
    await save(form);
    const result = validateVehicle(form);
    if (result.ok) {
      haptics.success();
      setForm(vehicleToForm(result.vehicle));
    } else {
      haptics.warning();
    }
  };

  const documentName = (document: VehicleDocument) => document.title ?? t(documentTypeKey(document.type));

  // Deleting also removes the stored file, so it is always confirmed (no undo).
  const confirmDelete = (document: VehicleDocument) => {
    haptics.warning();
    Alert.alert(t('documents.deleteTitle'), t('documents.deleteConfirm', { name: documentName(document) }), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.delete'),
        style: 'destructive',
        onPress: () =>
          deleteDocument(db, document).then(() => {
            sync();
            load();
          }),
      },
    ]);
  };

  return (
    <Screen wide keyboardDismissMode="interactive" keyboardShouldPersistTaps="handled">
      <Stack.Screen
        options={headerButtons({
          right: [
            {
              label: t('settings.title'),
              icon: { ios: 'gearshape', android: 'settings' },
              onPress: () => router.push('/vehicle/settings'),
            },
          ],
        })}
      />

      <TwoColumns
        left={
          <>
            <GlassCard style={styles.summary}>
              <SymbolView name={{ ios: 'car.fill', android: 'directions_car' }} size={36} tintColor={theme.tint} />
              <View style={styles.summaryText}>
                <ThemedText type="subtitle">{saved?.model || t('vehicle.yourCar')}</ThemedText>
                <ThemedText themeColor="textSecondary">
                  {saved ? [saved.plate, f.km(saved.currentKm)].filter(Boolean).join(' · ') : t('common.loading')}
                </ThemedText>
              </View>
            </GlassCard>

            <ThemedText type="smallBold" themeColor="textSecondary" style={styles.sectionTitle}>
              {t('vehicle.section').toUpperCase()}
            </ThemedText>
            <VehicleFields form={form} onChange={update} onSubmit={onSubmit} />
            <ThemedText type="small" themeColor="textSecondary" style={styles.hint}>
              {t('vehicle.autosave')}
            </ThemedText>
            {message && (
              <ThemedText
                accessibilityLiveRegion="polite"
                style={[styles.message, { color: message.error ? theme.danger : theme.tint }]}>
                {t(message.text)}
              </ThemedText>
            )}
          </>
        }
        right={
          <>
            <ThemedText type="smallBold" themeColor="textSecondary" style={styles.sectionTitle}>
              {t('documents.section').toUpperCase()}
            </ThemedText>
            {documents.length === 0 && (
              <ThemedText themeColor="textSecondary" style={styles.hint}>
                {t('documents.emptyHint')}
              </ThemedText>
            )}
            {documents.map((document) => (
              <RecordRow
                key={document.id}
                href={{ pathname: '/vehicle/document', params: { id: document.id } }}
                onPress={() => openDocument(document.fileName, document.mimeType, documentName(document), t('documents.openFailed'))}
                onDelete={() => confirmDelete(document)}
                hint={t('documents.rowHint')}>
                <DocumentCard document={document} />
              </RecordRow>
            ))}
            <PrimaryButton title={t('documents.add')} variant="secondary" onPress={() => router.push('/vehicle/document')} />
            <ThemedText type="small" themeColor="textSecondary" style={styles.hint}>
              {t('documents.private')}
            </ThemedText>
          </>
        }
      />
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
  message: {
    textAlign: 'center',
  },
  hint: {
    marginHorizontal: Spacing.three,
  },
});
