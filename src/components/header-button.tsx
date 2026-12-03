import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';

type Props = {
  onPress: () => void;
  accessibilityLabel: string;
  /** SF Symbol; if omitted, `label` is shown as text. */
  icon?: SymbolViewProps['name'];
  label?: string;
  bold?: boolean;
  disabled?: boolean;
};

/** Header bar button (iOS 26+ wraps it in a glass capsule). */
export function HeaderButton({ onPress, accessibilityLabel, icon, label, bold, disabled }: Props) {
  const theme = useTheme();

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={[styles.button, disabled && styles.disabled]}>
      {icon ? (
        <SymbolView name={icon} size={20} weight="semibold" tintColor={theme.tint} />
      ) : (
        <ThemedText style={{ color: theme.tint, fontWeight: bold ? 600 : 400, fontSize: 17 }}>{label}</ThemedText>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  disabled: {
    opacity: 0.4,
  },
});
