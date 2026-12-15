import { Directory, File, Paths } from 'expo-file-system';
import type { SQLiteDatabase } from 'expo-sqlite';

import { isDocumentType, storedFileName, type NewVehicleDocument, type VehicleDocument } from '@/lib/documents';

type Row = { id: number; type: string; title: string | null; expires_on: string | null; file_name: string; mime_type: string | null };

const SELECT = 'SELECT id, type, title, expires_on, file_name, mime_type FROM document';

function fromRow(row: Row): VehicleDocument | null {
  if (!isDocumentType(row.type)) return null;
  return {
    id: row.id,
    type: row.type,
    title: row.title,
    expiresOn: row.expires_on,
    fileName: row.file_name,
    mimeType: row.mime_type,
  };
}

/** Documents, the ones expiring soonest first, then those without a date. */
export async function listDocuments(db: SQLiteDatabase): Promise<VehicleDocument[]> {
  const rows = await db.getAllAsync<Row>(`${SELECT} ORDER BY expires_on IS NULL, expires_on, id DESC`);
  return rows.map(fromRow).filter((d): d is VehicleDocument => d !== null);
}

export async function getDocument(db: SQLiteDatabase, id: number): Promise<VehicleDocument | null> {
  const row = await db.getFirstAsync<Row>(`${SELECT} WHERE id = ?`, id);
  return row ? fromRow(row) : null;
}

export async function addDocument(db: SQLiteDatabase, document: NewVehicleDocument) {
  await db.runAsync(
    'INSERT INTO document (type, title, expires_on, file_name, mime_type) VALUES (?, ?, ?, ?, ?)',
    document.type,
    document.title,
    document.expiresOn,
    document.fileName,
    document.mimeType,
  );
}

export async function updateDocument(db: SQLiteDatabase, id: number, document: NewVehicleDocument) {
  await db.runAsync(
    'UPDATE document SET type = ?, title = ?, expires_on = ?, file_name = ?, mime_type = ? WHERE id = ?',
    document.type,
    document.title,
    document.expiresOn,
    document.fileName,
    document.mimeType,
    id,
  );
}

export async function deleteDocument(db: SQLiteDatabase, document: VehicleDocument) {
  await db.runAsync('DELETE FROM document WHERE id = ?', document.id);
  deleteDocumentFile(document.fileName);
}

// --- Files ----------------------------------------------------------------
// Copies of the picked files, kept in the app's own folder: they stay even if the
// original is deleted, and never leave the phone.

function folder(): Directory {
  const dir = new Directory(Paths.document, 'documents');
  if (!dir.exists) dir.create({ intermediates: true, idempotent: true });
  return dir;
}

export function documentFile(fileName: string): File {
  return new File(folder(), fileName);
}

/** Copies a picked file (or camera photo) into the app; returns the stored name. */
export function storeDocumentFile(uri: string, originalName: string): string {
  const name = storedFileName(originalName);
  new File(uri).copySync(new File(folder(), name));
  return name;
}

export function deleteDocumentFile(fileName: string) {
  const file = documentFile(fileName);
  if (file.exists) file.delete();
}
