import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Props = { label: string; onPress: () => void };

/** Room to leave under a list so the FAB does not cover the last card. */
export const ADD_ACTION_SPACE = 88;

/** Android: Material 3 extended FAB at the bottom right. Same API as `add-action.tsx` (iOS). */
export function AddAction({ label, onPress }: Props) {
  const theme = useTheme();

  return (
    <View style={styles.anchor} pointerEvents="box-none">
      <View style={[styles.fab, { backgroundColor: theme.backgroundSelected }]}>
        <Pressable
          onPress={onPress}
          accessibilityRole="button"
          accessibilityLabel={label}
          android_ripple={{ color: theme.tintSoft }}
          style={styles.content}>
          <SymbolView name={{ ios: 'plus', android: 'add' }} size={24} tintColor={theme.tint} />
          <ThemedText type="smallBold" style={[styles.label, { color: theme.tint }]}>
            {label}
          </ThemedText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  anchor: {
    position: 'absolute',
    right: Spacing.three,
    bottom: Spacing.three,
  },
  fab: {
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 3,
  },
  content: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingLeft: Spacing.three,
    paddingRight: Spacing.four,
  },
  label: {
    fontSize: 15,
  },
});
