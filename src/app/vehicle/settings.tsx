import { AppearanceSection } from '@/components/appearance-section';
import { BackupSection } from '@/components/backup-section';
import { LanguageSection } from '@/components/language-section';
import { Screen } from '@/components/screen';

/** App settings, opened from the gear on the Vehicle tab: language, appearance (Android) and backup. */
export default function SettingsScreen() {
  return (
    <Screen>
      <LanguageSection />
      <AppearanceSection />
      <BackupSection />
    </Screen>
  );
}
