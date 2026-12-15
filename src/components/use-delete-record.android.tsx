import { useEffect, useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';

import { haptics } from '@/components/haptics';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { DeleteRecordOptions } from '@/components/use-delete-record';

const UNDO_MS = 5000;

/**
 * Android: delete at once and show a Material snackbar with "Undo" for a few seconds,
 * instead of asking first. Same API as `use-delete-record.tsx` (iOS).
 */
export function useDeleteRecord<T>({ remove, restore, reload, deleted }: DeleteRecordOptions<T>) {
  const [last, setLast] = useState<{ item: T; key: number } | null>(null);

  useEffect(() => {
    if (!last) return;
    const timer = setTimeout(() => setLast(null), UNDO_MS);
    return () => clearTimeout(timer);
  }, [last]);

  const request = (item: T) => {
    haptics.impact();
    remove(item).then(() => {
      reload();
      setLast({ item, key: Date.now() });
    });
  };

  const undo = () => {
    if (!last) return;
    const { item } = last;
    setLast(null);
    restore(item).then(reload);
  };

  const snackbar = last ? (
    <Snackbar key={last.key} message={deleted.message} action={deleted.undo} onAction={undo} />
  ) : null;

  return { request, snackbar };
}

function Snackbar({ message, action, onAction }: { message: string; action: string; onAction: () => void }) {
  const dark = useColorScheme() === 'dark';
  // Material 3 inverse surface: dark bar on a light app, light bar on a dark one.
  const colors = dark
    ? { background: '#E1EEE5', text: '#0B1F14', action: '#1F8A4C' }
    : { background: '#2A3A30', text: '#EEF6F0', action: '#7BE3A0' };

  return (
    <Animated.View
      entering={FadeInDown.duration(200)}
      exiting={FadeOutDown.duration(150)}
      accessibilityLiveRegion="polite"
      style={[styles.bar, { backgroundColor: colors.background }]}>
      <ThemedText style={[styles.message, { color: colors.text }]}>{message}</ThemedText>
      <Pressable onPress={onAction} hitSlop={8} accessibilityRole="button" style={styles.action}>
        <ThemedText type="smallBold" style={{ color: colors.action }}>
          {action}
        </ThemedText>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: Spacing.three,
    right: Spacing.three,
    // Above the "Add" button.
    bottom: 88,
    minHeight: 48,
    borderRadius: 4,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: Spacing.three,
    paddingRight: Spacing.two,
    elevation: 6,
  },
  message: {
    flex: 1,
    fontSize: 14,
  },
  action: {
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.two,
  },
});
