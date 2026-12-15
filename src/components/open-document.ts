import * as Sharing from 'expo-sharing';
import { Alert } from 'react-native';

import { documentFile } from '@/db/documents';

/**
 * Opens a stored document with the system viewer: Quick Look on iOS, the app chosen
 * for that type on Android (`File.preview`). Falls back to the share sheet.
 */
export async function openDocument(fileName: string, mimeType: string | null, title: string, failedTitle: string) {
  const file = documentFile(fileName);
  const options = { title, ...(mimeType && { mimeType }) };
  try {
    if (await file.canPreview(options)) {
      await file.preview(options);
      return;
    }
  } catch {
    // Not available in this build: try sharing instead.
  }
  try {
    await Sharing.shareAsync(file.uri, { ...(mimeType && { mimeType }), dialogTitle: title });
  } catch (e) {
    Alert.alert(failedTitle, e instanceof Error ? e.message : String(e));
  }
}
