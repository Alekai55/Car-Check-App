import type { NativeStackHeaderItem, NativeStackNavigationOptions } from 'expo-router';
import { SymbolView, type AndroidSymbol, type SFSymbol } from 'expo-symbols';
import { Platform, Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type HeaderButton = {
  label: string;
  onPress: () => void;
  /** Icon-only button: SF Symbol on iOS, Material Symbol on Android. */
  icon?: { ios: SFSymbol; android: AndroidSymbol };
  prominent?: boolean;
  disabled?: boolean;
  /** Hide on Android, where the header back arrow and system back already do this (e.g. "Cancelar"). */
  iosOnly?: boolean;
};

type Buttons = { left?: HeaderButton[]; right?: HeaderButton[] };

/**
 * Header buttons for a stack screen.
 * - iOS: native bar button items (UIBarButtonItem). Unlike custom React views in
 *   `headerRight`, these always receive taps and get the Liquid Glass capsule on iOS 26+.
 * - Android: `unstable_header*Items` is iOS-only, so render small pressables instead.
 */
export function headerButtons({ left, right }: Buttons): NativeStackNavigationOptions {
  if (Platform.OS === 'ios') {
    return {
      ...(left && { unstable_headerLeftItems: () => left.map(toNativeItem) }),
      ...(right && { unstable_headerRightItems: () => right.map(toNativeItem) }),
    };
  }

  const leftButtons = left?.filter((button) => !button.iosOnly) ?? [];
  const rightButtons = right?.filter((button) => !button.iosOnly) ?? [];
  return {
    ...(leftButtons.length > 0 && { headerLeft: () => <HeaderButtonRow buttons={leftButtons} /> }),
    ...(rightButtons.length > 0 && { headerRight: () => <HeaderButtonRow buttons={rightButtons} /> }),
  };
}

function toNativeItem({ label, onPress, icon, prominent, disabled }: HeaderButton): NativeStackHeaderItem {
  return {
    type: 'button',
    label,
    onPress,
    disabled,
    variant: prominent ? 'prominent' : 'plain',
    ...(icon && { icon: { type: 'sfSymbol', name: icon.ios } }),
  };
}

function HeaderButtonRow({ buttons }: { buttons: HeaderButton[] }) {
  const theme = useTheme();

  return (
    <View style={styles.row}>
      {buttons.map(({ label, onPress, icon, prominent, disabled }) => (
        <Pressable
          key={label}
          onPress={onPress}
          disabled={disabled}
          accessibilityRole="button"
          accessibilityLabel={label}
          hitSlop={8}
          android_ripple={{ color: theme.tintSoft, borderless: true }}
          style={[styles.button, disabled && styles.disabled]}>
          {icon ? (
            <SymbolView name={{ ios: icon.ios, android: icon.android }} size={26} tintColor={theme.tint} />
          ) : (
            <ThemedText type="smallBold" style={[styles.label, { color: theme.tint }, prominent && styles.prominent]}>
              {label}
            </ThemedText>
          )}
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  button: {
    padding: Spacing.two,
  },
  disabled: {
    opacity: 0.4,
  },
  // Material 3 buttons use sentence case, not the capitals of Material 2.
  label: {
    fontSize: 15,
  },
  prominent: {
    fontWeight: '700',
  },
});
