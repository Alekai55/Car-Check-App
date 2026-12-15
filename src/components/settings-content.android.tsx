import { AppearanceSection } from '@/components/appearance-section';
import { BackupSection } from '@/components/backup-section';
import { LanguageSection } from '@/components/language-section';
import { Screen } from '@/components/screen';

/** Android settings: Material cards for language, Material You and backup. iOS: `settings-content.tsx`. */
export function SettingsContent() {
  return (
    <Screen>
      <LanguageSection />
      <AppearanceSection />
      <BackupSection />
    </Screen>
  );
}
