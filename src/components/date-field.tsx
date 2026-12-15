import { DatePicker, Host } from '@expo/ui/swift-ui';
import { labelsHidden, tint } from '@expo/ui/swift-ui/modifiers';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useI18n } from '@/i18n';

type Props = {
  label?: string;
  value: Date;
  onChange: (date: Date) => void;
  /** Dates after today too (expiry dates). By default only past dates. */
  allowFuture?: boolean;
};

/** Native iOS compact date picker row (no future dates), for use inside a GlassCard. */
export function DateField({ label, value, onChange, allowFuture }: Props) {
  const theme = useTheme();
  const { t } = useI18n();

  return (
    <View style={[styles.row, { borderBottomColor: theme.backgroundSelected }]}>
      <ThemedText>{label ?? t('common.date')}</ThemedText>
      <Host matchContents>
        <DatePicker
          selection={value}
          range={allowFuture ? undefined : { end: new Date() }}
          displayedComponents={['date']}
          onDateChange={onChange}
          modifiers={[labelsHidden(), tint(theme.tint)]}
        />
      </Host>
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
});
