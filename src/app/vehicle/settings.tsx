import { BackupSection } from '@/components/backup-section';
import { LanguageSection } from '@/components/language-section';
import { Screen } from '@/components/screen';

/** App settings, opened from the gear on the Vehicle tab: language and backup. */
export default function SettingsScreen() {
  return (
    <Screen>
      <LanguageSection />
      <BackupSection />
    </Screen>
  );
}
