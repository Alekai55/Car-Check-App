import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import { StyleSheet, View, type ViewProps } from 'react-native';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/**
 * Card with the iOS Liquid Glass effect, tinted green.
 * Where Liquid Glass is unavailable (Android, older iOS) it falls back to a solid
 * card with a soft green border, closer to a Material "outlined card".
 */
export function GlassCard({ style, children, ...rest }: ViewProps) {
  const theme = useTheme();

  if (isLiquidGlassAvailable()) {
    return (
      <GlassView glassEffectStyle="regular" tintColor={theme.tintSoft} style={[styles.card, style]} {...rest}>
        {children}
      </GlassView>
    );
  }

  return (
    <View
      style={[
        styles.card,
        styles.fallback,
        { backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected },
        style,
      ]}
      {...rest}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.card,
    padding: Spacing.three,
    gap: Spacing.two,
    overflow: 'hidden',
  },
  fallback: {
    borderWidth: 1,
  },
});
