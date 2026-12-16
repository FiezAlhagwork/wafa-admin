/**
 * Edits send only what changed. With nothing changed there is no request: `onEmpty` runs instead (usually closing the
 * form, as if it had saved).
 */
export function submitChanges<T extends object>(
  body: T,
  { onEmpty, send }: { onEmpty: () => void; send: (body: T) => void },
) {
  if (Object.keys(body).length === 0) onEmpty();
  else send(body);
}
