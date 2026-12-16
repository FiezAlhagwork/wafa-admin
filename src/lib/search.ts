/** The server takes a text search of 2 to 100 characters and answers 422 to anything shorter. */
export const SEARCH_MIN = 2;
export const SEARCH_MAX = 100;

/** The text to send, or `undefined` when it is too short to send at all. */
export function searchTerm(q: string): string | undefined {
  const text = q.trim();
  return text.length >= SEARCH_MIN ? text.slice(0, SEARCH_MAX) : undefined;
}

/** One character typed: the box says "type two" instead of searching. */
export const isTooShort = (q: string) => {
  const length = q.trim().length;
  return length > 0 && length < SEARCH_MIN;
};
