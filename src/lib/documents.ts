import type { TranslationKey } from '@/i18n';
import { fromIsoDate, toIsoDate } from '@/lib/format';
import { daysBetween, SOON_DAYS } from '@/lib/maintenance';

/** Kinds of vehicle document, in the order shown. */
export const DOCUMENT_TYPES = ['insurance', 'registration', 'technical_sheet', 'other'] as const;
export type DocumentType = (typeof DOCUMENT_TYPES)[number];

export const documentTypeKey = (type: DocumentType): TranslationKey => `documents.type.${type}`;

export function isDocumentType(value: unknown): value is DocumentType {
  return DOCUMENT_TYPES.includes(value as DocumentType);
}

export type VehicleDocument = {
  id: number;
  type: DocumentType;
  /** Empty: the type's name is shown. */
  title: string | null;
  /** 'YYYY-MM-DD', optional: reminders before it. */
  expiresOn: string | null;
  /** File name inside the app's documents folder. */
  fileName: string;
  mimeType: string | null;
};
export type NewVehicleDocument = Omit<VehicleDocument, 'id'>;

export type DocumentForm = {
  type: DocumentType;
  title: string;
  expiresOn: Date | null;
  /** A file already in the app's folder, or one just picked (copied on save). */
  file: { uri: string; name: string; mimeType: string | null; isNew: boolean } | null;
};

export const EMPTY_DOCUMENT_FORM = (): DocumentForm => ({ type: 'insurance', title: '', expiresOn: null, file: null });

export type DocumentValidation =
  | { ok: true; document: Omit<NewVehicleDocument, 'fileName' | 'mimeType'> }
  | { ok: false; error: TranslationKey };

export function validateDocument(form: DocumentForm): DocumentValidation {
  if (!form.file) return { ok: false, error: 'error.documentFile' };
  return {
    ok: true,
    document: {
      type: form.type,
      title: form.title.trim() || null,
      expiresOn: form.expiresOn ? toIsoDate(form.expiresOn) : null,
    },
  };
}

export function documentToForm(document: VehicleDocument, uri: string): DocumentForm {
  return {
    type: document.type,
    title: document.title ?? '',
    expiresOn: document.expiresOn ? fromIsoDate(document.expiresOn) : null,
    file: { uri, name: document.fileName, mimeType: document.mimeType, isNew: false },
  };
}

export type ExpiryStatus = 'none' | 'ok' | 'soon' | 'expired';

export function expiryStatus(expiresOn: string | null, today: Date = new Date()): ExpiryStatus {
  if (!expiresOn) return 'none';
  const days = daysBetween(toIsoDate(today), expiresOn);
  if (days < 0) return 'expired';
  return days <= SOON_DAYS ? 'soon' : 'ok';
}

/** File name for a stored copy: '<time>-<random>.<ext>' (unique, no user text). */
export function storedFileName(original: string, now: number = Date.now(), random: number = Math.random()): string {
  const match = /\.([a-z0-9]{1,5})$/i.exec(original);
  const ext = match ? match[1].toLowerCase() : 'bin';
  return `${now}-${Math.floor(random * 1e6)}.${ext}`;
}
