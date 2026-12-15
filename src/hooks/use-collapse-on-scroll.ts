import { useCallback, useRef, useState } from 'react';
import type { NativeScrollEvent, NativeSyntheticEvent } from 'react-native';

/** Scroll distance that counts as a change of direction (ignores small jitters). */
const THRESHOLD = 8;

/**
 * Whether a floating button should show its label: hidden while scrolling down, back
 * when scrolling up or at the top (Material 3 extended FAB). Pass `onScroll` to the list.
 */
export function useCollapseOnScroll() {
  const [expanded, setExpanded] = useState(true);
  const lastY = useRef(0);

  const onScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const y = event.nativeEvent.contentOffset.y;
    const dy = y - lastY.current;
    if (y <= 0) {
      setExpanded(true);
      lastY.current = y;
    } else if (Math.abs(dy) > THRESHOLD) {
      setExpanded(dy < 0);
      lastY.current = y;
    }
  }, []);

  return { expanded, onScroll };
}
