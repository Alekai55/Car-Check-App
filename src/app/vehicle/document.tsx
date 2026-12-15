import { File } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Keyboard, StyleSheet, View } from 'react-native';

import { FormError } from '@/components/form-error';
import { FormField } from '@/components/form-field';
import { GlassCard } from '@/components/glass-card';
import { haptics } from '@/components/haptics';
import { headerButtons } from '@/components/header-items';
import { OptionalDateField } from '@/components/optional-date-field';
import { openDocument } from '@/components/open-document';
import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { SegmentedField } from '@/components/segmented-field';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import {
  addDocument,
  deleteDocument,
  deleteDocumentFile,
  documentFile,
  getDocument,
  storeDocumentFile,
  updateDocument,
} from '@/db/documents';
import { useReminders } from '@/hooks/use-reminders';
import { useI18n, type TranslationKey } from '@/i18n';
import {
  DOCUMENT_TYPES,
  documentToForm,
  documentTypeKey,
  EMPTY_DOCUMENT_FORM,
  validateDocument,
  type DocumentForm,
  type DocumentType,
  type VehicleDocument,
} from '@/lib/documents';

/** Add a document (PDF or photo) to the vehicle, or edit one with `?id=`. */
export default function DocumentFormScreen() {
  const db = useSQLiteContext();
  const { t } = useI18n();
  const { sync } = useReminders();
  const params = useLocalSearchParams<{ id?: string }>();
  const id = params.id ? Number(params.id) : null;

  const [form, setForm] = useState<DocumentForm | null>(id === null ? EMPTY_DOCUMENT_FORM() : null);
  const [stored, setStored] = useState<VehicleDocument | null>(null);
  const [error, setError] = useState<TranslationKey | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (id === null) return;
    getDocument(db, id).then((document) => {
      if (!document) return router.back();
      setStored(document);
      setForm(documentToForm(document, documentFile(document.fileName).uri));
    });
  }, [db, id]);

  if (form === null) return <ActivityIndicator style={styles.loading} />;

  const set = <K extends keyof DocumentForm>(field: K, value: DocumentForm[K]) => {
    setForm((current) => current && { ...current, [field]: value });
    setError(null);
  };

  const pickFile = async () => {
    const picked = await File.pickFileAsync({ mimeTypes: ['application/pdf', 'image/*'] });
    if (picked.canceled) return;
    const file = picked.result;
    set('file', { uri: file.uri, name: file.name, mimeType: file.type || null, isNew: true });
  };

  const takePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(t('documents.takePhoto'), t('documents.cameraDenied'));
      return;
    }
    const result = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.8 });
    if (result.canceled) return;
    const asset = result.assets[0];
    set('file', { uri: asset.uri, name: asset.fileName ?? 'photo.jpg', mimeType: asset.mimeType ?? 'image/jpeg', isNew: true });
  };

  const onSave = async () => {
    const result = validateDocument(form);
    if (!result.ok || !form.file) {
      Keyboard.dismiss();
      haptics.warning();
      setError(result.ok ? 'error.documentFile' : result.error);
      return;
    }
    setSaving(true);
    try {
      // A new file is copied into the app; the old copy goes when it is replaced.
      const fileName = form.file.isNew ? storeDocumentFile(form.file.uri, form.file.name) : (stored?.fileName as string);
      const document = { ...result.document, fileName, mimeType: form.file.mimeType };
      if (id === null) await addDocument(db, document);
      else {
        await updateDocument(db, id, document);
        if (stored && form.file.isNew) deleteDocumentFile(stored.fileName);
      }
      haptics.success();
      sync();
      router.back();
    } catch (e) {
      setSaving(false);
      Alert.alert(t('backup.importFailed'), e instanceof Error ? e.message : String(e));
    }
  };

  const onDelete = () => {
    if (!stored) return;
    haptics.warning();
    const name = stored.title ?? t(documentTypeKey(stored.type));
    Alert.alert(t('documents.deleteTitle'), t('documents.deleteConfirm', { name }), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.delete'),
        style: 'destructive',
        onPress: () =>
          deleteDocument(db, stored).then(() => {
            sync();
            router.back();
          }),
      },
    ]);
  };

  const typeOptions = Object.fromEntries(DOCUMENT_TYPES.map((type) => [type, t(`documents.typeShort.${type}`)])) as Record<
    DocumentType,
    string
  >;

  return (
    <Screen keyboardDismissMode="interactive" keyboardShouldPersistTaps="handled">
      <Stack.Screen
        options={{
          title: id === null ? t('documents.new') : t('documents.edit'),
          ...headerButtons({
            left: [{ label: t('common.cancel'), onPress: () => router.back(), iosOnly: true }],
            right: [{ label: t('common.save'), onPress: onSave, prominent: true, disabled: saving }],
          }),
        }}
      />

      {error && <FormError message={t(error)} />}

      <GlassCard style={styles.form}>
        <SegmentedField label={t('documents.type')} value={form.type} options={typeOptions} onChange={(type) => set('type', type)} />
        <FormField
          label={t('common.optional', { label: t('documents.name') })}
          value={form.title}
          onChangeText={(text) => set('title', text)}
          placeholder={t('documents.namePlaceholder')}
          returnKeyType="done"
        />
        <OptionalDateField
          label={t('documents.expires')}
          value={form.expiresOn}
          onChange={(date) => set('expiresOn', date)}
          allowFuture
        />
      </GlassCard>

      <ThemedText type="smallBold" themeColor="textSecondary" style={styles.sectionTitle}>
        {t('documents.file').toUpperCase()}
      </ThemedText>
      <GlassCard style={styles.fileCard}>
        <ThemedText themeColor="textSecondary">
          {form.file ? t('documents.fileReady', { name: form.file.name }) : t('documents.noFile')}
        </ThemedText>
        <View style={styles.buttons}>
          <View style={styles.button}>
            <PrimaryButton title={t('documents.pickFile')} variant="secondary" onPress={pickFile} />
          </View>
          <View style={styles.button}>
            <PrimaryButton title={t('documents.takePhoto')} variant="secondary" onPress={takePhoto} />
          </View>
        </View>
        {stored && !form.file?.isNew && (
          <PrimaryButton
            title={t('documents.open')}
            onPress={() =>
              openDocument(stored.fileName, stored.mimeType, stored.title ?? t(documentTypeKey(stored.type)), t('documents.openFailed'))
            }
          />
        )}
        <ThemedText type="small" themeColor="textSecondary">
          {t('documents.private')}
        </ThemedText>
      </GlassCard>

      {stored && <PrimaryButton title={t('documents.deleteButton')} variant="danger" onPress={onDelete} />}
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
  sectionTitle: {
    marginTop: Spacing.two,
    marginLeft: Spacing.three,
    marginBottom: -Spacing.two,
  },
  fileCard: {
    gap: Spacing.three,
  },
  buttons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  button: {
    flexGrow: 1,
    minWidth: 140,
  },
});
