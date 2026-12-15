import { Stack } from 'expo-router';

import { headerButtons } from '@/components/header-items';

type Props = {
  label: string;
  onPress: () => void;
  /** Android only (the FAB shrinks while scrolling); the header button is always the same. */
  expanded?: boolean;
};

/** Room to leave under a list for the add button: none on iOS (it lives in the header). */
export const ADD_ACTION_SPACE = 0;

/**
 * iOS: native "+" bar button in the large-title header (Liquid Glass capsule on iOS 26+).
 * Android: extended FAB, see `add-action.android.tsx`.
 */
export function AddAction({ label, onPress }: Props) {
  return (
    <Stack.Screen
      options={headerButtons({ right: [{ label, onPress, icon: { ios: 'plus', android: 'add' } }] })}
    />
  );
}
