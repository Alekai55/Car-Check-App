import { Alert } from 'react-native';

import { haptics } from '@/components/haptics';

export type DeleteRecordOptions<T> = {
  remove: (item: T) => Promise<void>;
  /** Puts a deleted record back (Android "Undo"). */
  restore: (item: T) => Promise<void>;
  /** Reloads the list after a change. */
  reload: () => void;
  /** iOS confirmation alert. */
  confirm: (item: T) => { title: string; message: string; action: string; cancel: string };
  /** Android snackbar text and action. */
  deleted: { message: string; undo: string };
};

/**
 * iOS: deleting asks first with a native alert. Android: `use-delete-record.android.tsx`
 * deletes at once and offers "Undo". Same API on both.
 */
export function useDeleteRecord<T>({ remove, reload, confirm }: DeleteRecordOptions<T>) {
  const request = (item: T) => {
    const { title, message, action, cancel } = confirm(item);
    haptics.warning();
    Alert.alert(title, message, [
      { text: cancel, style: 'cancel' },
      { text: action, style: 'destructive', onPress: () => remove(item).then(reload) },
    ]);
  };

  return { request, snackbar: null };
}
