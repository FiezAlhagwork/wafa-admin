"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { MagnifyingGlass, Users, X } from "@phosphor-icons/react";
import { Button, ByWidth, Card, CardHeader, EmptyState, ErrorState, IconButton, Input, LoadMore } from "@/components/ui";
import { getErrorMessage } from "@/lib/api/errors";
import type { AdminCustomer } from "@/lib/api/types";
import { cn } from "@/lib/cn";
import { formatNumber } from "@/lib/format";
import { useCustomers } from "../hooks";
import { CustomerCards, CustomerCardsSkeleton, CustomersTable, CustomersTableSkeleton } from "./CustomersList";

const SEARCH_DELAY_MS = 400;

/** The page's address with `q` set (or dropped when empty), keeping any other parameter. */
function withQ(pathname: string, searchParams: URLSearchParams, next: string) {
  const params = new URLSearchParams(searchParams);
  if (next) params.set("q", next);
  else params.delete("q");
  const search = params.toString();
  return search ? `${pathname}?${search}` : pathname;
}

/**
 * Every customer, newest first, for `browse-customers` (the super admin). The name search lives in the URL (`?q=`);
 * a phone number never does (it is searched above, in the screen's memory only).
 */
export function AllCustomers({ onOpen }: { onOpen: (customer: AdminCustomer) => void }) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const q = searchParams.get("q") ?? "";

  const query = useCustomers(q, { enabled: true });
  const customers = query.data?.pages.flatMap((page) => page.customers) ?? [];
  const total = query.data?.pages[0]?.total;
  const searching = q.trim().length >= 2;

  const setQ = (next: string) => router.replace(withQ(pathname, searchParams, next), { scroll: false });

  // The box: what is typed reaches the URL after a pause; the URL changing from outside (back button) refills it
  const [text, setText] = useState(q);
  const [seenQ, setSeenQ] = useState(q);
  if (q !== seenQ) {
    setSeenQ(q);
    setText(q);
  }
  const pending = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => {
    if (text === q) return;
    pending.current = setTimeout(
      () => router.replace(withQ(pathname, searchParams, text), { scroll: false }),
      SEARCH_DELAY_MS,
    );
    return () => clearTimeout(pending.current);
  }, [text, q, router, pathname, searchParams]);

  const clear = () => {
    clearTimeout(pending.current);
    setText("");
    setQ("");
  };

  let body;
  if (query.isPending) {
    body = <ByWidth cards={<CustomerCardsSkeleton />} table={<CustomersTableSkeleton />} />;
  } else if (query.isError && !query.data) {
    body = (
      <ErrorState description={getErrorMessage(query.error)} onRetry={() => void query.refetch()} retrying={query.isFetching} />
    );
  } else if (customers.length === 0) {
    body = searching ? (
      <EmptyState
        icon={<Users />}
        title="لا يوجد زبائن بهذا الاسم"
        description="جرّب جزءاً آخر من الاسم، أو ابحث بالرقم كاملاً."
        action={
          <Button variant="secondary" size="sm" onClick={clear}>
            مسح البحث
          </Button>
        }
      />
    ) : (
      <EmptyState icon={<Users />} title="لا يوجد زبائن بعد" description="يظهر هنا كل زبون يسجّل من التطبيق أو يُختم له بالرقم." />
    );
  } else {
    body = (
      <div className={cn("flex flex-col gap-4", query.isPlaceholderData && "opacity-60 transition-opacity")}>
        <ByWidth
          cards={<CustomerCards customers={customers} onOpen={onOpen} />}
          table={<CustomersTable customers={customers} onOpen={onOpen} />}
        />
        <LoadMore
          hasNextPage={query.hasNextPage}
          loading={query.isFetchingNextPage}
          onLoadMore={() => void query.fetchNextPage()}
          failed={query.isFetchNextPageError}
        />
      </div>
    );
  }

  return (
    <section aria-labelledby="all-customers-title" className="flex flex-col gap-4">
      <Card className="overflow-hidden">
        <CardHeader
          icon={<Users />}
          title={<span id="all-customers-title">كل الزبائن</span>}
          description={total === undefined ? undefined : searching ? `${formatNumber(total)} نتيجة` : `${formatNumber(total)} زبون`}
        />
        <div className="flex flex-col gap-1 px-5 pb-5">
          <div className="relative">
            <Input
              type="search"
              aria-label="بحث بالاسم"
              placeholder="جزء من اسم الزبون"
              startIcon={<MagnifyingGlass />}
              value={text}
              onChange={(event) => setText(event.target.value)}
              className={cn("border-neutral-200 bg-neutral-50 focus-visible:bg-surface", text && "pe-10")}
              autoComplete="off"
            />
            {text && (
              <IconButton
                label="مسح البحث"
                icon={<X className="size-4" />}
                size="sm"
                className="absolute end-1.5 top-1/2 -translate-y-1/2"
                onClick={clear}
              />
            )}
          </div>
          {text.trim().length === 1 && <p className="text-xs text-fg-muted">اكتب حرفين على الأقل للبحث.</p>}
        </div>
      </Card>
      {query.isPending || customers.length > 0 ? body : <Card>{body}</Card>}
    </section>
  );
}
