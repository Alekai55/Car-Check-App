type Props = { nativeID: string; onNext?: () => void; onDone: () => void };

/** Android keyboards already have a next/done key (`returnKeyType`); nothing to add. */
export function KeyboardToolbar(_props: Props) {
  return null;
}
