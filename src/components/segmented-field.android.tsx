import { Host, SegmentedButton, SingleChoiceSegmentedButtonRow, Text } from '@expo/ui/jetpack-compose';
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

/**
 * Android version of the segmented field: Material 3 segmented buttons (Jetpack Compose,
 * `@expo/ui`). Same API as `segmented-field.tsx` (SwiftUI, iOS).
 */
export function SegmentedField<T extends string>({ label, value, options, onChange, last }: Props<T>) {
  const theme = useTheme();

  return (
    <View style={[styles.row, !last && { borderBottomColor: theme.backgroundSelected, borderBottomWidth: StyleSheet.hairlineWidth }]}>
      <ThemedText type="small" themeColor="textSecondary">
        {label}
      </ThemedText>
      <Host matchContents={{ vertical: true }} style={styles.host}>
        <SingleChoiceSegmentedButtonRow>
          {(Object.keys(options) as T[]).map((key) => (
            <SegmentedButton
              key={key}
              selected={key === value}
              onClick={() => onChange(key)}
              colors={{ activeContainerColor: theme.tintSoft, activeContentColor: theme.tint, activeBorderColor: theme.tint }}>
              <SegmentedButton.Label>
                <Text maxLines={1} softWrap={false} overflow="ellipsis">
                  {options[key]}
                </Text>
              </SegmentedButton.Label>
            </SegmentedButton>
          ))}
        </SingleChoiceSegmentedButtonRow>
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
