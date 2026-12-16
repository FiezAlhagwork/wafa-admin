/** A Select option. The Select works with strings; ids become numbers again when sent. */
export type Option = { value: string; label: string };

/** A record a Select picks from: a lookup item, an admin account. */
type Pickable = { id: number; name: string; is_active: boolean };

/**
 * For a form: the active items only. `keep` is the record's current one, kept even if it was deactivated since (or
 * the list has not loaded), so the field never shows blank.
 */
export function activeOptions(items: Pickable[] | undefined, keep?: { id: number; name: string }): Option[] {
  const options = (items ?? [])
    .filter((item) => item.is_active || item.id === keep?.id)
    .map((item) => ({ value: String(item.id), label: item.name }));
  if (keep && !options.some((option) => option.value === String(keep.id))) {
    options.unshift({ value: String(keep.id), label: keep.name });
  }
  return options;
}

/**
 * For a filter: "all" first, then every item, the inactive ones marked (records may still be on them, so the filter
 * must find them).
 */
export function filterOptions(all: string, items: Pickable[], inactive = "غير فعّال"): Option[] {
  return [
    { value: "", label: all },
    ...items.map((item) => ({ value: String(item.id), label: item.is_active ? item.name : `${item.name} (${inactive})` })),
  ];
}

/** An id as the Select's value (`""` = none or all) and back. */
export const toOptionValue = (id: number | null) => (id ? String(id) : "");
export const toId = (value: string) => (value ? Number(value) : null);
