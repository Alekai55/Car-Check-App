/** Languages the app is translated into, with the locale used for dates and numbers. */
export const LANGUAGES = [
  { code: 'es', name: 'Español', locale: 'es-ES' },
  { code: 'ca', name: 'Català', locale: 'ca-ES' },
  { code: 'gl', name: 'Galego', locale: 'gl-ES' },
  { code: 'eu', name: 'Euskara', locale: 'eu-ES' },
  { code: 'en', name: 'English', locale: 'en-GB' },
] as const;

export type Language = (typeof LANGUAGES)[number]['code'];
export type LanguagePreference = Language | 'system';

/** Used when the device language is not one of ours. */
export const FALLBACK_LANGUAGE: Language = 'en';

export function isLanguage(value: unknown): value is Language {
  return LANGUAGES.some((language) => language.code === value);
}

export function localeOf(language: Language): string {
  return LANGUAGES.find((l) => l.code === language)?.locale ?? 'es-ES';
}

/**
 * The language to show: the user's choice, or else the first device language we support
 * (device languages come in order of preference), or else English.
 */
export function resolveLanguage(preference: LanguagePreference, deviceLanguages: (string | null)[]): Language {
  if (preference !== 'system') return preference;
  return deviceLanguages.find(isLanguage) ?? FALLBACK_LANGUAGE;
}
