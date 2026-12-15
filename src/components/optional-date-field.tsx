import { Pressable, StyleSheet, View } from 'react-native';

import { DateField } from '@/components/date-field';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useI18n } from '@/i18n';

type Props = { label: string; value: Date | null; onChange: (date: Date | null) => void; allowFuture?: boolean };

/** A date that can be left empty: "Add" until set, then the native picker and "Remove date". */
export function OptionalDateField({ label, value, onChange, allowFuture }: Props) {
  const theme = useTheme();
  const { t } = useI18n();

  if (value === null) {
    return (
      <View style={[styles.row, { borderBottomColor: theme.backgroundSelected }]}>
        <ThemedText>{label}</ThemedText>
        <Pressable
          onPress={() => onChange(new Date())}
          accessibilityRole="button"
          accessibilityLabel={`${t('vehicle.addDate')}: ${label}`}
          hitSlop={8}
          android_ripple={{ color: theme.tintSoft }}
          style={[styles.add, { backgroundColor: theme.tintSoft }]}>
          <ThemedText type="smallBold" style={{ color: theme.tint }}>
            {t('vehicle.addDate')}
          </ThemedText>
        </Pressable>
      </View>
    );
  }

  return (
    <View>
      <DateField label={label} value={value} onChange={onChange} allowFuture={allowFuture} />
      <Pressable onPress={() => onChange(null)} accessibilityRole="button" hitSlop={8} style={styles.remove}>
        <ThemedText type="small" style={{ color: theme.danger }}>
          {t('vehicle.removeDate')}
        </ThemedText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.two,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  add: {
    borderRadius: 999,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
    overflow: 'hidden',
  },
  remove: {
    alignSelf: 'flex-end',
    paddingVertical: Spacing.one,
  },
});
