"use client";

import { keepPreviousData, useInfiniteQuery, type InfiniteData, type QueryKey } from "@tanstack/react-query";
import type { CursorPage } from "@/lib/api/cursor";

/** The pages joined into one list. `total` is the first page's (the server sends the same one on every page). */
export type ListData<T> = { items: T[]; total: number | undefined };

function joinPages<T>(data: InfiniteData<CursorPage<T>, string | undefined>): ListData<T> {
  return { items: data.pages.flatMap((page) => page.items), total: data.pages[0]?.total };
}

type InfiniteListOptions<T> = {
  /** The filters belong in the key: each combination keeps its own pages. */
  queryKey: QueryKey;
  queryFn: (cursor: string | undefined) => Promise<CursorPage<T>>;
  enabled?: boolean;
  staleTime?: number;
};

/**
 * A cursor list (`?cursor=&limit=`) as one array in `data.items`. While a new filter or search loads, the previous list
 * stays (`isPlaceholderData`, dimmed by the screen) instead of flashing skeletons.
 */
export function useInfiniteList<T>({ queryKey, queryFn, enabled, staleTime }: InfiniteListOptions<T>) {
  return useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam }) => queryFn(pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    select: joinPages<T>,
    placeholderData: keepPreviousData,
    enabled,
    staleTime,
  });
}
