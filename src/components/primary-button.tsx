import { Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Props = { title: string; onPress: () => void; disabled?: boolean; variant?: 'primary' | 'danger' };

export function PrimaryButton({ title, onPress, disabled, variant = 'primary' }: Props) {
  const theme = useTheme();
  const danger = variant === 'danger';

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: danger ? 'transparent' : theme.tint, opacity: disabled ? 0.5 : pressed ? 0.8 : 1 },
      ]}>
      <ThemedText type="smallBold" style={[styles.label, { color: danger ? theme.danger : theme.background }]}>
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
