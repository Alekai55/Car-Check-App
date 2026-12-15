import { File, Paths } from 'expo-file-system';
import { useSQLiteContext } from 'expo-sqlite';
import * as Sharing from 'expo-sharing';
import { useState } from 'react';
import { Alert, Platform, StyleSheet } from 'react-native';

import { GlassCard } from '@/components/glass-card';
import { PrimaryButton } from '@/components/primary-button';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { readAllData, replaceAllData } from '@/db/backup';
import { useI18n } from '@/i18n';
import { backupFileName, buildBackup, parseBackup, type BackupData } from '@/lib/backup';

type Props = { onImported?: () => void };

export const CLOUD_EXAMPLE = Platform.OS === 'ios' ? 'iCloud Drive' : 'Google Drive';

/** Export all data to a .json file (system share sheet) and import it back. */
export function useBackupActions({ onImported }: Props = {}) {
  const db = useSQLiteContext();
  const { t, tm } = useI18n();
  const summary = (data: BackupData) =>
    t('backup.summary', {
      refuels: t('refuels.count', { count: data.refuels.length }),
      washes: t('washes.count', { count: data.washes.length }),
      maintenance: t('maintenance.count', { count: data.maintenance.length }),
    });
  const [busy, setBusy] = useState(false);

  const onExport = async () => {
    setBusy(true);
    try {
      const data = await readAllData(db);
      const file = new File(Paths.cache, backupFileName());
      file.create({ overwrite: true });
      await file.write(JSON.stringify(buildBackup(data), null, 2));
      await Sharing.shareAsync(file.uri, {
        mimeType: 'application/json',
        UTI: 'public.json',
        dialogTitle: t('backup.dialogTitle'),
      });
    } catch (e) {
      Alert.alert(t('backup.exportFailed'), e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  const onImport = async () => {
    try {
      const picked = await File.pickFileAsync({ mimeTypes: ['application/json', 'text/plain'] });
      if (picked.canceled) return;
      const result = parseBackup(await picked.result.text());
      if (!result.ok) {
        Alert.alert(t('backup.invalidTitle'), tm(result.error));
        return;
      }
      Alert.alert(
        t('backup.importTitle'),
        t('backup.importConfirm', { summary: summary(result.data) }),
        [
          { text: t('common.cancel'), style: 'cancel' },
          {
            text: t('backup.replace'),
            style: 'destructive',
            onPress: async () => {
              await replaceAllData(db, result.data);
              onImported?.();
              Alert.alert(t('backup.importedTitle'), t('backup.imported', { summary: summary(result.data) }));
            },
          },
        ],
      );
    } catch (e) {
      Alert.alert(t('backup.importFailed'), e instanceof Error ? e.message : String(e));
    }
  };

  return { onExport, onImport, busy };
}

export function BackupSection(props: Props = {}) {
  const { t } = useI18n();
  const { onExport, onImport, busy } = useBackupActions(props);

  return (
    <>
      <ThemedText type="smallBold" themeColor="textSecondary" style={styles.sectionTitle}>
        {t('backup.section').toUpperCase()}
      </ThemedText>
      <GlassCard style={styles.card}>
        <ThemedText themeColor="textSecondary">
          {t('backup.description', { cloud: CLOUD_EXAMPLE })}
        </ThemedText>
        <PrimaryButton title={t('backup.export')} onPress={onExport} disabled={busy} />
        <PrimaryButton title={t('backup.import')} variant="secondary" onPress={onImport} disabled={busy} />
        <ThemedText type="small" themeColor="textSecondary">
          {t('backup.documentsNote')}
        </ThemedText>
      </GlassCard>
    </>
  );
}

const styles = StyleSheet.create({
  sectionTitle: {
    marginTop: Spacing.three,
    marginLeft: Spacing.three,
    marginBottom: -Spacing.two,
  },
  card: {
    gap: Spacing.three,
  },
});
