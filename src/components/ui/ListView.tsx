import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Card } from "./Card";
import { LoadMore } from "./LoadMore";
import { QueryError, type FailedQuery } from "./QueryError";

/** A list's query: `useQuery` fits, and `useInfiniteQuery` adds the "load more" fields. */
type ListQuery = FailedQuery & {
  isPending: boolean;
  isError: boolean;
  data: unknown;
  isPlaceholderData?: boolean;
  hasNextPage?: boolean;
  isFetchingNextPage?: boolean;
  isFetchNextPageError?: boolean;
  fetchNextPage?: () => unknown;
};

type ListViewProps = {
  query: ListQuery;
  /** The rows loaded so far: none shows `empty`. */
  items: readonly unknown[];
  /** Shown while the first page loads. */
  skeleton: ReactNode;
  /** Usually an EmptyState: "nothing yet", or "no match" with a "clear filters" button. Goes on a Card. */
  empty: ReactNode;
  /** The list itself (usually a ByWidth of cards and a table). */
  children: ReactNode;
};

/**
 * The four states every list screen has: loading, failed, empty, and the list with "load more" under it. While a new
 * filter loads, the previous list stays, dimmed and inert, so the page does not jump.
 */
export function ListView({ query, items, skeleton, empty, children }: ListViewProps) {
  if (query.isPending) return skeleton;
  if (query.isError && !query.data) return <QueryError query={query} />;
  if (items.length === 0) return <Card>{empty}</Card>;

  const { fetchNextPage } = query;
  return (
    <>
      <div className={cn("transition-opacity", query.isPlaceholderData && "pointer-events-none opacity-60")}>
        {children}
      </div>
      {fetchNextPage && (
        <LoadMore
          hasNextPage={query.hasNextPage ?? false}
          loading={query.isFetchingNextPage}
          onLoadMore={() => void fetchNextPage()}
          failed={query.isFetchNextPageError}
        />
      )}
    </>
  );
}
