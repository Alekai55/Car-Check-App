import { Platform, Pressable, StyleSheet, View } from 'react-native';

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

  // iOS dims on press; Android shows the Material ripple (clipped to the pill by the wrapper).
  return (
    <View style={[styles.clip, { opacity: disabled ? 0.5 : 1 }]}>
      <Pressable
        onPress={onPress}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityState={{ disabled }}
        android_ripple={{ color: variant === 'primary' ? 'rgba(255,255,255,0.3)' : theme.tintSoft }}
        style={({ pressed }) => [
          styles.button,
          { backgroundColor: background },
          Platform.OS === 'ios' && pressed && styles.pressed,
        ]}>
        <ThemedText type="smallBold" style={[styles.label, { color: text }]}>
          {title}
        </ThemedText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  clip: {
    borderRadius: 999,
    overflow: 'hidden',
  },
  pressed: {
    opacity: 0.8,
  },
  button: {
    borderRadius: 999,
    paddingVertical: Spacing.three,
    alignItems: 'center',
  },
  label: {
    fontSize: 17,
  },
});
