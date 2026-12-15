import { SymbolView } from 'expo-symbols';
import { StyleSheet, View } from 'react-native';

import { GlassCard } from '@/components/glass-card';
import { MAINTENANCE_ICONS } from '@/components/maintenance-icon';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useI18n, type TranslationKey } from '@/i18n';
import { maintenanceTypeKey, type MaintenanceDue } from '@/lib/maintenance';

/** Grid tile for the Maintenance tab: icon, name and status. The details are one tap away. */
export function MaintenanceTile({ due }: { due: MaintenanceDue }) {
  const theme = useTheme();
  const { t } = useI18n();

  const status: { key: TranslationKey; color: string } =
    due.status === 'overdue'
      ? { key: 'maintenance.status.overdue', color: theme.danger }
      : due.status === 'soon'
        ? { key: 'maintenance.status.soon', color: theme.warning }
        : due.status === 'ok'
          ? { key: 'maintenance.status.ok', color: theme.tint }
          : { key: 'maintenance.never', color: theme.textSecondary };

  return (
    <GlassCard style={styles.tile}>
      <View style={[styles.iconCircle, { backgroundColor: theme.tintSoft }]}>
        <SymbolView name={MAINTENANCE_ICONS[due.type]} size={30} tintColor={status.color} />
      </View>
      <ThemedText type="smallBold" style={styles.name} numberOfLines={2}>
        {t(maintenanceTypeKey(due.type))}
      </ThemedText>
      <View style={[styles.chip, { borderColor: status.color }]}>
        <ThemedText type="small" style={{ color: status.color }} numberOfLines={1}>
          {t(status.key)}
        </ThemedText>
      </View>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  tile: {
    alignItems: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.four,
    minHeight: 168,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    fontSize: 15,
    textAlign: 'center',
    minHeight: 40,
  },
  chip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: Spacing.two,
  },
});
