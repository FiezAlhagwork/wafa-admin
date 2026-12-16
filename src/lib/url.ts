/** A value the URL leaves out: empty, false, null or undefined. */
type Param = string | number | boolean | null | undefined;

/**
 * `"?a=1&b=x"` from the values that are set, or `""` when none is. `true` is written as `1`. The defaults are left out
 * by the caller (pass `undefined`), so a link to the default view stays clean.
 */
export function toSearch(values: Record<string, Param>): string {
  const params = new URLSearchParams();
  for (const [name, value] of Object.entries(values)) {
    if (value === null || value === undefined || value === false || value === "") continue;
    params.set(name, value === true ? "1" : String(value));
  }
  const search = params.toString();
  return search ? `?${search}` : "";
}

/** A record id from the URL: a whole number above zero, otherwise `null`. */
export function positiveId(value: string | null): number | null {
  const number = Number(value);
  return Number.isInteger(number) && number > 0 ? number : null;
}

/** `value` when it is one of `values`, otherwise `fallback`: anything unknown in the URL falls back to the default. */
export function oneOf<T extends string, F extends string = "">(
  values: readonly T[],
  value: string | null,
  fallback: F = "" as F,
): T | F {
  return (values as readonly string[]).includes(value ?? "") ? (value as T) : fallback;
}
