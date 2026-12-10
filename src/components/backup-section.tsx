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
import { backupFileName, buildBackup, parseBackup, type BackupData } from '@/lib/backup';

type Props = { onImported: () => void };

const CLOUD_EXAMPLE = Platform.OS === 'ios' ? 'iCloud Drive' : 'Google Drive';

function summary(data: BackupData): string {
  return `${data.refuels.length} repostajes y ${data.washes.length} lavados`;
}

/** Export all data to a .json file (system share sheet) and import it back. */
export function BackupSection({ onImported }: Props) {
  const db = useSQLiteContext();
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
        dialogTitle: 'Guardar copia de Car-Check',
      });
    } catch (e) {
      Alert.alert('No se pudo exportar', e instanceof Error ? e.message : String(e));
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
        Alert.alert('Copia no válida', result.error);
        return;
      }
      Alert.alert(
        'Importar copia',
        `Se reemplazarán TODOS los datos actuales por los de la copia (${summary(result.data)}). Esto no se puede deshacer.`,
        [
          { text: 'Cancelar', style: 'cancel' },
          {
            text: 'Reemplazar',
            style: 'destructive',
            onPress: async () => {
              await replaceAllData(db, result.data);
              onImported();
              Alert.alert('Copia importada', `Se han cargado ${summary(result.data)}.`);
            },
          },
        ],
      );
    } catch (e) {
      Alert.alert('No se pudo importar', e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <>
      <ThemedText type="smallBold" themeColor="textSecondary" style={styles.sectionTitle}>
        COPIA DE SEGURIDAD
      </ThemedText>
      <GlassCard style={styles.card}>
        <ThemedText themeColor="textSecondary">
          Guarda todos tus datos en un archivo (por ejemplo en {CLOUD_EXAMPLE}) para no perderlos al cambiar de móvil o
          de app.
        </ThemedText>
        <PrimaryButton title="Exportar datos" onPress={onExport} disabled={busy} />
        <PrimaryButton title="Importar copia" variant="secondary" onPress={onImport} disabled={busy} />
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
