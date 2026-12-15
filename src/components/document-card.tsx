import { SymbolView } from 'expo-symbols';
import { StyleSheet, View } from 'react-native';

import { GlassCard } from '@/components/glass-card';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useI18n } from '@/i18n';
import { documentTypeKey, expiryStatus, type VehicleDocument } from '@/lib/documents';

const ICONS = {
  insurance: { ios: 'shield.lefthalf.filled', android: 'shield' },
  registration: { ios: 'doc.text', android: 'description' },
  technical_sheet: { ios: 'wrench.and.screwdriver', android: 'build' },
  other: { ios: 'doc', android: 'draft' },
} as const;

/** A stored document: its name, type, and when it expires (red if expired, amber if soon). */
export function DocumentCard({ document }: { document: VehicleDocument }) {
  const theme = useTheme();
  const { t, f } = useI18n();
  const status = expiryStatus(document.expiresOn);
  const color = status === 'expired' ? theme.danger : status === 'soon' ? theme.warning : theme.textSecondary;
  const typeName = t(documentTypeKey(document.type));

  return (
    <GlassCard style={styles.card}>
      <SymbolView name={ICONS[document.type]} size={26} tintColor={theme.tint} />
      <View style={styles.text}>
        <ThemedText type="smallBold" style={styles.title}>
          {document.title ?? typeName}
        </ThemedText>
        {document.title && (
          <ThemedText type="small" themeColor="textSecondary">
            {typeName}
          </ThemedText>
        )}
        {document.expiresOn && (
          <ThemedText type="small" style={{ color }}>
            {t(status === 'expired' ? 'documents.expiredOn' : 'documents.expiresOn', { date: f.date(document.expiresOn) })}
          </ThemedText>
        )}
      </View>
      <SymbolView name={{ ios: 'chevron.right', android: 'open_in_new' }} size={16} tintColor={theme.textSecondary} />
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  text: {
    flex: 1,
    gap: Spacing.half,
  },
  title: {
    fontSize: 16,
  },
});
