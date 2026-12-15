import { StyleSheet, TextInput, View, type TextInputInstance, type TextInputProps } from 'react-native';
import type { Ref } from 'react';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Props = TextInputProps & { label: string; last?: boolean; ref?: Ref<TextInputInstance> };

/** Label + input row, meant to be stacked inside a GlassCard. */
export function FormField({ label, last, style, ref, ...rest }: Props) {
  const theme = useTheme();

  return (
    <View style={[styles.row, !last && { borderBottomColor: theme.backgroundSelected, borderBottomWidth: StyleSheet.hairlineWidth }]}>
      <ThemedText type="small" themeColor="textSecondary">
        {label}
      </ThemedText>
      <TextInput
        ref={ref}
        accessibilityLabel={label}
        placeholderTextColor={theme.textSecondary}
        selectionColor={theme.tint}
        style={[styles.input, { color: theme.text }, style]}
        {...rest}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingVertical: Spacing.two,
    gap: Spacing.half,
  },
  input: {
    fontSize: 17,
    paddingVertical: Spacing.one,
    minHeight: 32,
  },
});
