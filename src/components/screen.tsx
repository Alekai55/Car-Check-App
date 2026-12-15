import type { Ref } from 'react';
import { ScrollView, StyleSheet, type ScrollViewInstance, type ScrollViewProps } from 'react-native';

import { MAX_CONTENT_WIDTH, MAX_TWO_COLUMN_WIDTH, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/**
 * Scrollable screen body. `automatic` insets let the large title collapse
 * and keep content clear of the glass header and tab bar.
 */
export function Screen({
  contentContainerStyle,
  ref,
  wide,
  ...rest
}: ScrollViewProps & { ref?: Ref<ScrollViewInstance>; /** Room for `TwoColumns` on a tablet. */ wide?: boolean }) {
  const theme = useTheme();

  return (
    <ScrollView
      ref={ref}
      contentInsetAdjustmentBehavior="automatic"
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={[styles.content, wide && styles.wide, contentContainerStyle]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  content: {
    padding: Spacing.three,
    gap: Spacing.three,
    // On a tablet the cards keep a readable width, centred.
    width: '100%',
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: 'center',
  },
  wide: {
    maxWidth: MAX_TWO_COLUMN_WIDTH,
  },
});
