import { Button, Form, Host, Picker, Section, Text } from '@expo/ui/swift-ui';
import { disabled, pickerStyle, tag, tint } from '@expo/ui/swift-ui/modifiers';
import { StyleSheet } from 'react-native';

import { CLOUD_EXAMPLE, useBackupActions } from '@/components/backup-section';
import { useTheme } from '@/hooks/use-theme';
import { useI18n } from '@/i18n';
import { LANGUAGES, type LanguagePreference } from '@/i18n/languages';

/**
 * iOS settings: a native SwiftUI form (grouped sections, like the system Settings app).
 * Every option applies as soon as it is picked; there is nothing to save.
 * Android: `settings-content.android.tsx`.
 */
export function SettingsContent() {
  const theme = useTheme();
  const { t, preference, setPreference } = useI18n();
  const { onExport, onImport, busy } = useBackupActions();

  return (
    <Host style={styles.host}>
      <Form modifiers={[tint(theme.tint)]}>
        <Section title={t('language.section')}>
          <Picker<LanguagePreference>
            selection={preference}
            onSelectionChange={setPreference}
            modifiers={[pickerStyle('inline')]}>
            <Text modifiers={[tag('system')]}>{t('language.system')}</Text>
            {LANGUAGES.map((language) => (
              <Text key={language.code} modifiers={[tag(language.code)]}>
                {language.name}
              </Text>
            ))}
          </Picker>
        </Section>

        <Section
          title={t('backup.section')}
          footer={
            <Text>{`${t('backup.description', { cloud: CLOUD_EXAMPLE })}\n\n${t('backup.documentsNote')}`}</Text>
          }>
          <Button systemImage="square.and.arrow.up" label={t('backup.export')} onPress={onExport} modifiers={[disabled(busy)]} />
          <Button systemImage="square.and.arrow.down" label={t('backup.import')} onPress={onImport} modifiers={[disabled(busy)]} />
        </Section>
      </Form>
    </Host>
  );
}

const styles = StyleSheet.create({
  host: {
    flex: 1,
  },
});
