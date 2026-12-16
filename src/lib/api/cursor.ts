import { api } from "./client";
import type { paths } from "./schema";

/** Every list asks for this many per page; `meta.next_cursor: null` means the end. */
export const PAGE_SIZE = 20;

/** One page of a list, the same shape for every feature. `total` is there only where the server sends it. */
export type CursorPage<T> = { items: T[]; nextCursor: string | null; total?: number };

type GetOf<P extends keyof paths> = paths[P] extends { get: infer Op } ? Op : never;
type BodyOf<P extends keyof paths> =
  GetOf<P> extends { responses: { 200: { content: { "application/json": infer Body } } } } ? Body : never;
type QueryOf<P extends keyof paths> = GetOf<P> extends { parameters: { query?: infer Query } } ? NonNullable<Query> : never;

/** The paths whose GET answers `{ data: [...], meta: { next_cursor } }`. */
export type ListPath = {
  [P in keyof paths]: BodyOf<P> extends { data: unknown[]; meta?: { next_cursor: string | null } } ? P : never;
}[keyof paths];

export type ItemOf<P extends ListPath> = BodyOf<P> extends { data: (infer Item)[] } ? Item : never;

/** The query a list takes, without the cursor and the page size (added here). */
export type ListQuery<P extends ListPath> = Omit<QueryOf<P>, "cursor" | "limit">;

/**
 * GET one page of a cursor list. The item and the query are typed from the path in `openapi.yaml`, so a renamed
 * filter or field fails the typecheck instead of the request.
 */
export async function getCursorPage<P extends ListPath>(
  path: P,
  { cursor, limit = PAGE_SIZE, ...query }: ListQuery<P> & { cursor?: string; limit?: number },
): Promise<CursorPage<ItemOf<P>>> {
  type Envelope = { data: ItemOf<P>[]; meta?: { next_cursor: string | null; total?: number } };
  const { data } = await api.get<Envelope>(path, { params: { ...query, cursor, limit } });
  return { items: data.data, nextCursor: data.meta?.next_cursor ?? null, total: data.meta?.total };
}
