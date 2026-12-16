import { useState } from "react";

/**
 * Which confirmation is open, out of a few on the same screen (e.g. deactivate / reactivate). `bind(key)` gives a
 * ConfirmDialog its `open` and `onOpenChange`; close it from the mutation's callbacks.
 */
export function useConfirmAction<K extends string>() {
  const [confirming, setConfirming] = useState<K | null>(null);
  const close = () => setConfirming(null);

  return {
    confirming,
    ask: (key: K) => setConfirming(key),
    close,
    bind: (key: K) => ({
      open: confirming === key,
      onOpenChange: (open: boolean) => (open ? setConfirming(key) : close()),
    }),
  };
}

export type ConfirmAction<K extends string> = ReturnType<typeof useConfirmAction<K>>;
