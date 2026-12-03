import { DatePicker, Host } from '@expo/ui/swift-ui';
import { labelsHidden, tint } from '@expo/ui/swift-ui/modifiers';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Props = { label?: string; value: Date; onChange: (date: Date) => void };

/** Native iOS compact date picker row (no future dates), for use inside a GlassCard. */
export function DateField({ label = 'Fecha', value, onChange }: Props) {
  const theme = useTheme();

  return (
    <View style={[styles.row, { borderBottomColor: theme.backgroundSelected }]}>
      <ThemedText>{label}</ThemedText>
      <Host matchContents>
        <DatePicker
          selection={value}
          range={{ end: new Date() }}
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
