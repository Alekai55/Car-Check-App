import { Host, Picker, Text } from '@expo/ui/swift-ui';
import { pickerStyle, tag } from '@expo/ui/swift-ui/modifiers';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Props<T extends string> = {
  label: string;
  value: T;
  options: Record<T, string>;
  onChange: (value: T) => void;
  last?: boolean;
};

/** Native iOS segmented control with a label, for use inside a GlassCard. */
export function SegmentedField<T extends string>({ label, value, options, onChange, last }: Props<T>) {
  const theme = useTheme();

  return (
    <View style={[styles.row, !last && { borderBottomColor: theme.backgroundSelected, borderBottomWidth: StyleSheet.hairlineWidth }]}>
      <ThemedText type="small" themeColor="textSecondary">
        {label}
      </ThemedText>
      <Host matchContents={{ vertical: true }} style={styles.host}>
        <Picker<T> selection={value} onSelectionChange={onChange} modifiers={[pickerStyle('segmented')]}>
          {(Object.keys(options) as T[]).map((key) => (
            <Text key={key} modifiers={[tag(key)]}>
              {options[key]}
            </Text>
          ))}
        </Picker>
      </Host>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingVertical: Spacing.two,
    gap: Spacing.two,
  },
  host: {
    alignSelf: 'stretch',
  },
});
