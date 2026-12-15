import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut, LinearTransition } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Props = {
  label: string;
  onPress: () => void;
  /** Shows the label; false shrinks it to the round "+" while scrolling down. */
  expanded?: boolean;
};

/** Room to leave under a list so the FAB does not cover the last card. */
export const ADD_ACTION_SPACE = 88;

const TRANSITION = LinearTransition.duration(200);

/**
 * Android: Material 3 extended FAB at the bottom right. It shrinks to the icon while the
 * list scrolls down and grows back when scrolling up. Same API as `add-action.tsx` (iOS).
 */
export function AddAction({ label, onPress, expanded = true }: Props) {
  const theme = useTheme();

  return (
    <View style={styles.anchor} pointerEvents="box-none">
      <Animated.View layout={TRANSITION} style={[styles.fab, { backgroundColor: theme.backgroundSelected }]}>
        <Pressable
          onPress={onPress}
          accessibilityRole="button"
          accessibilityLabel={label}
          android_ripple={{ color: theme.tintSoft }}
          style={[styles.content, expanded && styles.contentExpanded]}>
          <SymbolView name={{ ios: 'plus', android: 'add' }} size={24} tintColor={theme.tint} />
          {expanded && (
            <Animated.View entering={FadeIn.duration(150)} exiting={FadeOut.duration(100)}>
              <ThemedText type="smallBold" numberOfLines={1} style={[styles.label, { color: theme.tint }]}>
                {label}
              </ThemedText>
            </Animated.View>
          )}
        </Pressable>
      </Animated.View>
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
    minWidth: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.three,
  },
  contentExpanded: {
    paddingLeft: Spacing.three,
    paddingRight: Spacing.four,
  },
  label: {
    fontSize: 15,
  },
});
