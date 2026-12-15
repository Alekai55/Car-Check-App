import { SymbolView } from 'expo-symbols';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import ReanimatedSwipeable, { type SwipeableMethods } from 'react-native-gesture-handler/ReanimatedSwipeable';
import Animated, { interpolate, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useI18n } from '@/i18n';

/** Swipe left to reveal a red "Delete" button (shared by iOS and Android rows). */
export function SwipeDelete({ onDelete, children }: { onDelete: () => void; children: ReactNode }) {
  return (
    <ReanimatedSwipeable
      friction={2}
      rightThreshold={40}
      overshootRight={false}
      renderRightActions={(_progress, translation, swipeable) => (
        <DeleteAction translation={translation} swipeable={swipeable} onDelete={onDelete} />
      )}>
      {children}
    </ReanimatedSwipeable>
  );
}

/**
 * The red button sits behind the row. It stays hidden until the row moves, so it never
 * shows through the glass (iOS) or past the rounded corners (Android).
 */
function DeleteAction({
  translation,
  swipeable,
  onDelete,
}: {
  translation: SharedValue<number>;
  swipeable: SwipeableMethods;
  onDelete: () => void;
}) {
  const theme = useTheme();
  const { t } = useI18n();
  const style = useAnimatedStyle(() => ({
    opacity: interpolate(-translation.value, [0, 24, 64], [0, 0, 1], 'clamp'),
  }));

  return (
    <Animated.View style={[styles.wrapper, style]}>
      <Pressable
        onPress={() => {
          swipeable.close();
          onDelete();
        }}
        accessibilityRole="button"
        accessibilityLabel={t('common.delete')}
        style={[styles.action, { backgroundColor: theme.danger }]}>
        <SymbolView name={{ ios: 'trash.fill', android: 'delete' }} size={22} tintColor="#FFFFFF" />
        <ThemedText type="smallBold" style={styles.label}>
          {t('common.delete')}
        </ThemedText>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: 96 + Spacing.two,
    paddingLeft: Spacing.two,
  },
  action: {
    flex: 1,
    borderRadius: Radius.card,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.one,
  },
  label: {
    color: '#FFFFFF',
  },
});
