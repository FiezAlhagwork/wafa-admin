"use client";

import { Users } from "@phosphor-icons/react/ssr";
import { Button, ByWidth, Card, CardHeader, EmptyState, ListView, SearchField, type OpenTarget } from "@/components/ui";
import type { AdminCustomer } from "@/lib/api/types";
import { formatNumber } from "@/lib/format";
import { useSearchText } from "@/lib/hooks/useSearchText";
import { useUrlParam } from "@/lib/hooks/useUrlState";
import { searchTerm } from "@/lib/search";
import { useCustomers } from "../hooks";
import { CustomerCards, CustomerCardsSkeleton, CustomersTable, CustomersTableSkeleton } from "./CustomersList";

/**
 * Every customer, newest first, for `browse-customers` (the super admin). The name search lives in the URL (`?q=`);
 * a phone number never does (it is searched above, in the screen's memory only).
 */
export function AllCustomers({ open }: { open: (customer: AdminCustomer) => OpenTarget }) {
  const [q, setQ] = useUrlParam("q");
  const search = useSearchText(q, setQ);

  const query = useCustomers(q, { enabled: true });
  const customers = query.data?.items ?? [];
  const total = query.data?.total;
  const searching = searchTerm(q) !== undefined;

  return (
    <section aria-labelledby="all-customers-title" className="flex flex-col gap-4">
      <Card className="overflow-hidden">
        <CardHeader
          icon={<Users />}
          title={<span id="all-customers-title">كل الزبائن</span>}
          description={
            total === undefined ? undefined : searching ? `${formatNumber(total)} نتيجة` : `${formatNumber(total)} زبون`
          }
        />
        <SearchField search={search} label="بحث بالاسم" placeholder="جزء من اسم الزبون" className="px-5 pb-5" />
      </Card>
      <ListView
        query={query}
        items={customers}
        skeleton={<ByWidth cards={<CustomerCardsSkeleton />} table={<CustomersTableSkeleton />} />}
        empty={
          searching ? (
            <EmptyState
              icon={<Users />}
              title="لا يوجد زبائن بهذا الاسم"
              description="جرّب جزءاً آخر من الاسم، أو ابحث بالرقم كاملاً."
              action={
                <Button variant="secondary" size="sm" onClick={search.clear}>
                  مسح البحث
                </Button>
              }
            />
          ) : (
            <EmptyState
              icon={<Users />}
              title="لا يوجد زبائن بعد"
              description="يظهر هنا كل زبون يسجّل من التطبيق أو يُختم له بالرقم."
            />
          )
        }
      >
        <ByWidth
          cards={<CustomerCards customers={customers} open={open} />}
          table={<CustomersTable customers={customers} open={open} />}
        />
      </ListView>
    </section>
  );
}
