import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet } from 'react-native';

import { GlassCard } from '@/components/glass-card';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useI18n } from '@/i18n';
import { LANGUAGES, type LanguagePreference } from '@/i18n/languages';

/** Language picker: "same as system" or one of the app's languages, each in its own name. */
export function LanguageSection() {
  const theme = useTheme();
  const { t, preference, setPreference } = useI18n();

  const options: { value: LanguagePreference; label: string }[] = [
    { value: 'system', label: t('language.system') },
    ...LANGUAGES.map((language) => ({ value: language.code, label: language.name })),
  ];

  return (
    <>
      <ThemedText type="smallBold" themeColor="textSecondary" style={styles.sectionTitle}>
        {t('language.section').toUpperCase()}
      </ThemedText>
      <GlassCard style={styles.card}>
        {options.map((option, i) => {
          const selected = option.value === preference;
          return (
            <Pressable
              key={option.value}
              onPress={() => setPreference(option.value)}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              android_ripple={{ color: theme.tintSoft }}
              style={[styles.row, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderColor: theme.backgroundSelected }]}>
              <ThemedText>{option.label}</ThemedText>
              {selected && (
                <SymbolView name={{ ios: 'checkmark', android: 'check' }} size={20} tintColor={theme.tint} />
              )}
            </Pressable>
          );
        })}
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
    gap: 0,
    paddingVertical: 0,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    minHeight: 48,
    paddingVertical: Spacing.two,
  },
});
