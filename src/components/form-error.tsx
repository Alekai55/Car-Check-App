import { SymbolView } from 'expo-symbols';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/** Error banner shown at the top of a form, read out by screen readers when it appears. */
export function FormError({ message }: { message: string }) {
  const theme = useTheme();

  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="assertive"
      style={[styles.banner, { borderColor: theme.danger }]}>
      <SymbolView name={{ ios: 'exclamationmark.circle.fill', android: 'error' }} size={20} tintColor={theme.danger} />
      <ThemedText style={[styles.text, { color: theme.danger }]}>{message}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    borderWidth: 1,
    borderRadius: 16,
    padding: Spacing.three,
  },
  text: {
    flex: 1,
  },
});
