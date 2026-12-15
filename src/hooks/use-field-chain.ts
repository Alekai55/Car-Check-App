import { useRef, useState } from 'react';
import { Keyboard, type TextInputInstance } from 'react-native';

/**
 * Keyboard order for a form's text fields: refs, which one is focused, and "go to the next".
 * Used by the keyboard "Next" key on Android and the bar above the keyboard on iOS.
 */
/** `enabled` skips fields that cannot take input right now (e.g. a computed total). */
export function useFieldChain(count: number, enabled: (index: number) => boolean = () => true) {
  const refs = useRef<(TextInputInstance | null)[]>([]);
  const [focused, setFocused] = useState<number | null>(null);

  const nextIndex = (from: number) => {
    for (let i = from + 1; i < count; i++) if (enabled(i)) return i;
    return null;
  };

  const focusAfter = (index: number) => {
    const next = nextIndex(index);
    if (next === null) Keyboard.dismiss();
    else refs.current[next]?.focus();
  };

  return {
    /** Props for field `index`: ref, focus tracking and the keyboard's return key. */
    field: (index: number) => ({
      ref: (input: TextInputInstance | null) => {
        refs.current[index] = input;
      },
      onFocus: () => setFocused(index),
      onBlur: () => setFocused((current) => (current === index ? null : current)),
      returnKeyType: nextIndex(index) !== null ? ('next' as const) : ('done' as const),
      submitBehavior: nextIndex(index) !== null ? ('submit' as const) : ('blurAndSubmit' as const),
      onSubmitEditing: () => focusAfter(index),
    }),
    hasNext: focused !== null && nextIndex(focused) !== null,
    next: () => focused !== null && focusAfter(focused),
  };
}
