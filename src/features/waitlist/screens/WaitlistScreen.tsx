"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { Hourglass, MagnifyingGlass, Plus } from "@phosphor-icons/react/ssr";
import { Badge, Button, ByWidth, Card, EmptyState, ListView, SearchField, Tabs } from "@/components/ui";
import { PageHeader } from "@/components/layout/PageHeader";
import type { WaitlistStatus } from "@/lib/api/types";
import { formatNumber } from "@/lib/format";
import { useSearchText } from "@/lib/hooks/useSearchText";
import { useUrlFilters } from "@/lib/hooks/useUrlState";
import { searchTerm } from "@/lib/search";
import { toSearch } from "@/lib/url";
import { WaitlistCards, WaitlistCardsSkeleton, WaitlistTable, WaitlistTableSkeleton } from "../components/WaitlistList";
import type { WaitlistReview } from "../components/WaitlistReview";
import { useWaitlist } from "../hooks";

const AddWaitlistDialog = dynamic(() => import("../components/AddWaitlistDialog").then((m) => m.AddWaitlistDialog));
const WaitlistReviewDialog = dynamic(() =>
  import("../components/WaitlistReview").then((m) => m.WaitlistReviewDialog),
);

/** `all` is no `status` at all: the server then returns every entry but the rejected ones. */
type Tab = "all" | WaitlistStatus;

const tabs: { value: Tab; label: string }[] = [
  { value: "all", label: "الكل" },
  { value: "new", label: "جديد" },
  { value: "verified", label: "تم التحقق" },
  { value: "rejected", label: "مستبعد" },
];

type Filters = { tab: Tab; q: string };

/** `?status=verified&q=…`. «الكل» is the default, so its URL stays clean; an unknown status falls back to it. */
const parseFilters = (params: URLSearchParams): Filters => ({
  tab: tabs.find((item) => item.value === params.get("status"))?.value ?? "all",
  q: params.get("q") ?? "",
});
const filtersToSearch = ({ tab, q }: Filters) => toSearch({ status: tab === "all" ? null : tab, q });

const emptyByTab: Record<Tab, { title: string; description: string }> = {
  all: {
    title: "لا يوجد محلات في قائمة الانتظار بعد",
    description: "يظهر هنا كل محل يسجّل من الموقع، أو تضيفه بعد اتصال أو زيارة.",
  },
  new: { title: "لا يوجد تسجيلات جديدة", description: "كل التسجيلات راجعتموها: تحققتم منها أو استبعدتموها." },
  verified: { title: "لم تتحققوا من أي محل بعد", description: "اختر «تم التحقق» من قائمة ⋮ بعد التواصل مع صاحب المحل." },
  rejected: { title: "لا يوجد محلات مستبعدة", description: "المستبعَد لا يظهر في «الكل» ولا يُحسب في العدد." },
};

/**
 * The shops waiting for the launch: signed up on the website, or added here after a call or a visit. Each is new,
 * verified or rejected. The status tab and the search live in the URL (`?status=`, `?q=`): a number, or a part of the
 * shop's or the owner's name or of the address.
 */
export function WaitlistScreen() {
  const [filters, setFilters] = useUrlFilters(parseFilters, filtersToSearch);
  const { tab, q } = filters;
  const search = useSearchText(q, (next) => setFilters({ ...filters, q: next }));
  const [adding, setAdding] = useState(false);
  const [review, setReview] = useState<WaitlistReview | null>(null);

  const status = tab === "all" ? undefined : tab;

  const query = useWaitlist(q, status);
  const entries = query.data?.items ?? [];
  const total = query.data?.total;
  const searching = searchTerm(q) !== undefined;

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="قائمة الانتظار"
        description="المحلات التي تنتظر الإطلاق: من نموذج الموقع، أو أضفتموها بعد اتصال أو زيارة."
        // `meta.total` counts every entry but the rejected ones, whatever the tab or the search
        meta={total === undefined ? undefined : <Badge tone="amber">{formatNumber(total)} محل</Badge>}
        actions={
          <Button variant="accent" icon={<Plus className="size-4" weight="bold" />} onClick={() => setAdding(true)}>
            إضافة محل
          </Button>
        }
      />

      <Card className="overflow-hidden">
        <Tabs
          label="حالة التسجيل"
          value={tab}
          // Sends what is typed with it and drops the pending search, so an older timer never undoes the tab
          onValueChange={(next) => setFilters({ tab: next, q: search.flush() })}
          items={tabs}
          className="px-3"
        />
        <div className="p-4">
          <SearchField
            search={search}
            label="بحث في قائمة الانتظار"
            placeholder="رقم الهاتف، أو اسم المحل أو صاحبه، أو العنوان"
          />
        </div>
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
              description="جرّب الرقم كاملاً، أو جزءاً آخر من اسم المحل أو صاحبه أو العنوان."
              action={
                <Button variant="secondary" size="sm" onClick={search.clear}>
                  مسح البحث
                </Button>
              }
            />
          ) : (
            <EmptyState
              icon={<Hourglass />}
              title={emptyByTab[tab].title}
              description={emptyByTab[tab].description}
              action={
                tab === "all" ? (
                  <Button variant="secondary" size="sm" icon={<Plus className="size-4" />} onClick={() => setAdding(true)}>
                    إضافة محل
                  </Button>
                ) : undefined
              }
            />
          )
        }
      >
        <ByWidth
          cards={<WaitlistCards entries={entries} onReview={setReview} />}
          table={<WaitlistTable entries={entries} onReview={setReview} />}
        />
      </ListView>
      {adding && <AddWaitlistDialog onClose={() => setAdding(false)} />}
      {review && <WaitlistReviewDialog review={review} onClose={() => setReview(null)} />}
    </div>
  );
}
