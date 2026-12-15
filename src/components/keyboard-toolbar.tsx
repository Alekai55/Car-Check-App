import { Button, InputAccessoryView, StyleSheet, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import { useI18n } from '@/i18n';

type Props = {
  /** Pass the same id as `inputAccessoryViewID` to the fields. */
  nativeID: string;
  /** Moves to the next field; hidden on the last one. */
  onNext?: () => void;
  onDone: () => void;
};

/**
 * iOS: bar above the keyboard with "Next" and "Done". The number pads have no return key,
 * so without it there is no way to move on or close the keyboard.
 * Android: the keyboard has its own next/done key (`returnKeyType`), see `.android.tsx`.
 */
export function KeyboardToolbar({ nativeID, onNext, onDone }: Props) {
  const theme = useTheme();
  const { t } = useI18n();

  return (
    <InputAccessoryView nativeID={nativeID} backgroundColor={theme.backgroundElement}>
      <View style={[styles.bar, { borderTopColor: theme.backgroundSelected }]}>
        <View style={styles.side}>{onNext && <Button title={t('common.next')} onPress={onNext} color={theme.tint} />}</View>
        <Button title={t('common.done')} onPress={onDone} color={theme.tint} />
      </View>
    </InputAccessoryView>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 8,
    minHeight: 44,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  side: {
    minWidth: 1,
  },
});
