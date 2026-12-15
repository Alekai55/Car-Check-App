import { Link, router, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable } from 'react-native';

import { SwipeDelete } from '@/components/swipe-delete';
import { useI18n } from '@/i18n';

type Props = {
  /** The edit form for this record. */
  href: Href;
  onDelete: () => void;
  /** What a tap does instead of opening `href` (e.g. open a document). */
  onPress?: () => void;
  /** Screen-reader hint; by default "tap to edit, swipe to delete". */
  hint?: string;
  /** A new record filled in from this one; adds "Duplicate" to the context menu. */
  duplicateHref?: Href;
  children: ReactNode;
};

/**
 * iOS list row: tap to edit, swipe left to delete, touch and hold for the native context
 * menu (Edit, Duplicate, Delete) with a preview of the record above it.
 * Android: `record-row.android.tsx`.
 */
export function RecordRow({ href, onDelete, onPress, hint, duplicateHref, children }: Props) {
  const { t } = useI18n();

  return (
    <SwipeDelete onDelete={onDelete}>
      <Link
        href={href}
        asChild
        onPress={
          onPress &&
          ((event) => {
            event.preventDefault();
            onPress();
          })
        }>
        <Link.Trigger>
          <Pressable
            accessibilityRole="button"
            accessibilityHint={hint ?? t('row.hint')}
            style={({ pressed }) => pressed && { opacity: 0.7 }}>
            {children}
          </Pressable>
        </Link.Trigger>
        {/* Preview of the record's screen; not when a tap opens something else (a document). */}
        {!onPress && <Link.Preview />}
        <Link.Menu>
          <Link.MenuAction icon="pencil" onPress={() => router.push(href)}>
            {t('common.edit')}
          </Link.MenuAction>
          {duplicateHref && (
            <Link.MenuAction icon="plus.square.on.square" onPress={() => router.push(duplicateHref)}>
              {t('common.duplicate')}
            </Link.MenuAction>
          )}
          <Link.MenuAction icon="trash" destructive onPress={onDelete}>
            {t('common.delete')}
          </Link.MenuAction>
        </Link.Menu>
      </Link>
    </SwipeDelete>
  );
}
