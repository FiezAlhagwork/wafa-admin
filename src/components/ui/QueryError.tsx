import type { ReactNode } from "react";
import { getErrorMessage } from "@/lib/api/errors";
import { cn } from "@/lib/cn";
import { Card } from "./Card";
import { ErrorState } from "./ErrorState";

/** The part of a query result the error needs: TanStack's `useQuery` / `useInfiniteQuery` results both fit. */
export type FailedQuery = {
  error: unknown;
  isFetching: boolean;
  refetch: () => unknown;
};

type QueryErrorProps = {
  query: FailedQuery;
  title?: string;
  className?: string;
  /** Under the error, inside the same card (e.g. a way back). */
  children?: ReactNode;
};

/** A query that failed with nothing to show: the error's Arabic text and a "retry" button, on a Card. */
export function QueryError({ query, title, className, children }: QueryErrorProps) {
  return (
    <Card className={cn(className)}>
      <ErrorState
        title={title}
        description={getErrorMessage(query.error)}
        onRetry={() => void query.refetch()}
        retrying={query.isFetching}
      />
      {children}
    </Card>
  );
}
