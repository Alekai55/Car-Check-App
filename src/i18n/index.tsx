import { useLocales } from 'expo-localization';
import Storage from 'expo-sqlite/kv-store';
import { createContext, use, useMemo, useState, type ReactNode } from 'react';

import { isLanguage, localeOf, resolveLanguage, type Language, type LanguagePreference } from '@/i18n/languages';
import { ca } from '@/i18n/translations/ca';
import { en } from '@/i18n/translations/en';
import { es, type TranslationKey, type Translations } from '@/i18n/translations/es';
import { eu } from '@/i18n/translations/eu';
import { gl } from '@/i18n/translations/gl';
import { makeFormatters, type Formatters } from '@/lib/format';

export type { TranslationKey } from '@/i18n/translations/es';
export type TranslationParams = Record<string, string | number>;
/** A translatable message: a key plus its parameters (what `src/lib` returns for errors). */
export type Message = { key: TranslationKey; params?: TranslationParams };

const DICTIONARIES: Record<Language, Translations> = { es, en, ca, gl, eu };
const STORAGE_KEY = 'language';

/** Looks up a key and fills in `{params}`; `{ one, other }` entries pick by `count`. */
export function translate(language: Language, key: TranslationKey, params?: TranslationParams): string {
  const entry = DICTIONARIES[language][key] ?? es[key];
  const text = typeof entry === 'string' ? entry : params?.count === 1 ? entry.one : entry.other;
  return text.replace(/\{(\w+)\}/g, (match, name: string) => (params && name in params ? String(params[name]) : match));
}

type I18n = {
  language: Language;
  preference: LanguagePreference;
  setPreference: (preference: LanguagePreference) => void;
  t: (key: TranslationKey, params?: TranslationParams) => string;
  /** Translates a `Message` returned by `src/lib`. */
  tm: (message: Message) => string;
  /** Dates, numbers and money in the current language. */
  f: Formatters;
};

const I18nContext = createContext<I18n | null>(null);

function readPreference(): LanguagePreference {
  const stored = Storage.getItemSync(STORAGE_KEY);
  return isLanguage(stored) ? stored : 'system';
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const deviceLocales = useLocales();
  const [preference, setPreferenceState] = useState<LanguagePreference>(readPreference);
  const language = resolveLanguage(
    preference,
    deviceLocales.map((locale) => locale.languageCode),
  );

  const value = useMemo<I18n>(() => {
    const t = (key: TranslationKey, params?: TranslationParams) => translate(language, key, params);
    return {
      language,
      preference,
      setPreference: (next) => {
        if (next === 'system') Storage.removeItemSync(STORAGE_KEY);
        else Storage.setItemSync(STORAGE_KEY, next);
        setPreferenceState(next);
      },
      t,
      tm: (message) => t(message.key, message.params),
      f: makeFormatters(localeOf(language)),
    };
  }, [language, preference]);

  return <I18nContext value={value}>{children}</I18nContext>;
}

export function useI18n(): I18n {
  const i18n = use(I18nContext);
  if (!i18n) throw new Error('useI18n must be used inside <I18nProvider>');
  return i18n;
}
