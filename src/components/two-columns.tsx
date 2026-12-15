import type { ReactNode } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { Spacing, TWO_COLUMN_MIN_WIDTH } from '@/constants/theme';

/**
 * Two blocks side by side on a wide screen (tablet in landscape), one after the other
 * on a phone. Use inside `Screen` with `wide` content (`Screen wide`).
 */
export function TwoColumns({ left, right }: { left: ReactNode; right: ReactNode }) {
  const wide = useWindowDimensions().width >= TWO_COLUMN_MIN_WIDTH;
  if (!wide) {
    return (
      <>
        {left}
        {right}
      </>
    );
  }
  return (
    <View style={styles.row}>
      <View style={styles.column}>{left}</View>
      <View style={styles.column}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.four,
  },
  column: {
    flex: 1,
    gap: Spacing.three,
  },
});
