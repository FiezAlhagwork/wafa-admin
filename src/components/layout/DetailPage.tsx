"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Button, QueryError, type FailedQuery } from "@/components/ui";
import { BackLink } from "./BackLink";

type DetailPageProps<T> = {
  /** The list the record came from. `onBack` replaces the link (the dev preview). */
  back: { href: string; label: string; onBack?: () => void };
  /** The way back under an error: "العودة إلى التجار". */
  returnLabel: string;
  /** Beside the back link (the record's audit history). */
  aside?: ReactNode;
  query: FailedQuery & { data: T | undefined; isError: boolean };
  skeleton: ReactNode;
  children: (data: T) => ReactNode;
};

/**
 * A record page: the way back, then the record. Skeleton until there is something to show; an error with a way back
 * when the first load fails. With data on screen, a failed background refetch keeps it instead of an error.
 */
export function DetailPage<T>({ back, returnLabel, aside, query, skeleton, children }: DetailPageProps<T>) {
  let body: ReactNode;
  if (query.data !== undefined) {
    body = children(query.data);
  } else if (!query.isError) {
    body = skeleton;
  } else {
    body = (
      <QueryError query={query}>
        <div className="flex justify-center border-t border-divider p-4">
          {back.onBack ? (
            <Button variant="ghost" size="sm" onClick={back.onBack}>
              {returnLabel}
            </Button>
          ) : (
            <Link href={back.href} className="text-sm text-brand hover:underline">
              {returnLabel}
            </Link>
          )}
        </div>
      </QueryError>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-3">
        <BackLink {...back} />
        {aside}
      </div>
      {body}
    </div>
  );
}
