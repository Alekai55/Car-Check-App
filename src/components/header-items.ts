import type { NativeStackHeaderItem } from 'expo-router';
import type { SFSymbol } from 'expo-symbols';

/**
 * Native iOS bar button items (UIBarButtonItem). Unlike custom React views in
 * `headerRight`, these always receive taps and get the Liquid Glass capsule on iOS 26+.
 */
export function iconItem(label: string, sfSymbol: SFSymbol, onPress: () => void): NativeStackHeaderItem {
  return { type: 'button', label, icon: { type: 'sfSymbol', name: sfSymbol }, onPress };
}

export function textItem(
  label: string,
  onPress: () => void,
  options: { prominent?: boolean; disabled?: boolean } = {},
): NativeStackHeaderItem {
  return { type: 'button', label, onPress, variant: options.prominent ? 'prominent' : 'plain', disabled: options.disabled };
}
