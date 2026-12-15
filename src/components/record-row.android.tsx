import { router, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { SwipeDelete } from '@/components/swipe-delete';
import { Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useI18n } from '@/i18n';

type Props = {
  href: Href;
  onDelete: () => void;
  onPress?: () => void;
  hint?: string;
  /** On Android, "Duplicate" is a screen-reader action (no context menus in Material lists). */
  duplicateHref?: Href;
  children: ReactNode;
};

/**
 * Android list row: tap to edit (with the Material ripple), swipe left to delete; the
 * screen then offers "Undo" in a snackbar. Same API as `record-row.tsx` (iOS).
 */
export function RecordRow({ href, onDelete, onPress, hint, duplicateHref, children }: Props) {
  const theme = useTheme();
  const { t } = useI18n();

  return (
    <SwipeDelete onDelete={onDelete}>
      <View style={styles.clip}>
        <Pressable
          onPress={onPress ?? (() => router.push(href))}
          // When a tap does something else, touch and hold edits.
          onLongPress={onPress && (() => router.push(href))}
          accessibilityRole="button"
          accessibilityHint={hint ?? t('row.hint')}
          accessibilityActions={[
            { name: 'delete', label: t('common.delete') },
            ...(duplicateHref ? [{ name: 'duplicate', label: t('common.duplicate') }] : []),
          ]}
          onAccessibilityAction={(event) => {
            if (event.nativeEvent.actionName === 'delete') onDelete();
            else if (event.nativeEvent.actionName === 'duplicate' && duplicateHref) router.push(duplicateHref);
          }}
          android_ripple={{ color: theme.tintSoft, foreground: true }}>
          {children}
        </Pressable>
      </View>
    </SwipeDelete>
  );
}

const styles = StyleSheet.create({
  // Keeps the ripple inside the card's rounded corners.
  clip: {
    borderRadius: Radius.card,
    overflow: 'hidden',
  },
});
