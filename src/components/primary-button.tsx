import { Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Variant = 'primary' | 'secondary' | 'danger';
type Props = { title: string; onPress: () => void; disabled?: boolean; variant?: Variant };

export function PrimaryButton({ title, onPress, disabled, variant = 'primary' }: Props) {
  const theme = useTheme();
  const colors: Record<Variant, { background: string; text: string }> = {
    primary: { background: theme.tint, text: theme.background },
    secondary: { background: theme.tintSoft, text: theme.tint },
    danger: { background: 'transparent', text: theme.danger },
  };
  const { background, text } = colors[variant];

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: background, opacity: disabled ? 0.5 : pressed ? 0.8 : 1 },
      ]}>
      <ThemedText type="smallBold" style={[styles.label, { color: text }]}>
        {title}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 999,
    paddingVertical: Spacing.three,
    alignItems: 'center',
  },
  label: {
    fontSize: 17,
  },
});
