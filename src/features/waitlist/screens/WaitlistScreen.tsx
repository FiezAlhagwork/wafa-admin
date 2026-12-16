"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { Hourglass, MagnifyingGlass, Plus } from "@phosphor-icons/react/ssr";
import { Badge, Button, ByWidth, Card, EmptyState, ListView, SearchField } from "@/components/ui";
import { PageHeader } from "@/components/layout/PageHeader";
import { formatNumber } from "@/lib/format";
import { useSearchText } from "@/lib/hooks/useSearchText";
import { useUrlParam } from "@/lib/hooks/useUrlState";
import { searchTerm } from "@/lib/search";
import { WaitlistCards, WaitlistCardsSkeleton, WaitlistTable, WaitlistTableSkeleton } from "../components/WaitlistList";
import { useWaitlist } from "../hooks";

const AddWaitlistDialog = dynamic(() => import("../components/AddWaitlistDialog").then((m) => m.AddWaitlistDialog));

/**
 * The shops waiting for the launch: signed up on the website, or added here after a call or a visit. The search lives
 * in the URL (`?q=`): a number or a part of the shop's or the owner's name.
 */
export function WaitlistScreen() {
  const [q, setQ] = useUrlParam("q");
  const search = useSearchText(q, setQ);
  const [adding, setAdding] = useState(false);

  const query = useWaitlist(q);
  const entries = query.data?.items ?? [];
  const total = query.data?.total;
  const searching = searchTerm(q) !== undefined;

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="قائمة الانتظار"
        description="المحلات التي تنتظر الإطلاق: من نموذج الموقع، أو أضفتموها بعد اتصال أو زيارة."
        // `meta.total` is the whole list, searching or not
        meta={total === undefined ? undefined : <Badge tone="amber">{formatNumber(total)} محل</Badge>}
        actions={
          <Button variant="accent" icon={<Plus className="size-4" weight="bold" />} onClick={() => setAdding(true)}>
            إضافة محل
          </Button>
        }
      />

      <Card className="p-4">
        <SearchField search={search} label="بحث في قائمة الانتظار" placeholder="رقم الهاتف، أو اسم المحل أو صاحبه" />
      </Card>

      <ListView
        query={query}
        items={entries}
        skeleton={<ByWidth cards={<WaitlistCardsSkeleton />} table={<WaitlistTableSkeleton />} />}
        empty={
          searching ? (
            <EmptyState
              icon={<MagnifyingGlass />}
              title="لا نتائج لهذا البحث"
              description="جرّب الرقم كاملاً، أو جزءاً آخر من اسم المحل أو صاحبه."
              action={
                <Button variant="secondary" size="sm" onClick={search.clear}>
                  مسح البحث
                </Button>
              }
            />
          ) : (
            <EmptyState
              icon={<Hourglass />}
              title="لا يوجد محلات في قائمة الانتظار بعد"
              description="يظهر هنا كل محل يسجّل من الموقع، أو تضيفه بعد اتصال أو زيارة."
              action={
                <Button variant="secondary" size="sm" icon={<Plus className="size-4" />} onClick={() => setAdding(true)}>
                  إضافة محل
                </Button>
              }
            />
          )
        }
      >
        <ByWidth cards={<WaitlistCards entries={entries} />} table={<WaitlistTable entries={entries} />} />
      </ListView>
      {adding && <AddWaitlistDialog onClose={() => setAdding(false)} />}
    </div>
  );
}
