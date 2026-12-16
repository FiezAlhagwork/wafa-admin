"use client";

import { useState } from "react";
import { Hourglass, MagnifyingGlass, Sparkle, Storefront } from "@phosphor-icons/react/ssr";
import {
  Avatar,
  Button,
  ByWidth,
  CardList,
  CardListSkeleton,
  ChipGroup,
  ClickableRow,
  DataTable,
  DataTableSkeleton,
  EmptyState,
  FilterChip,
  FilterFlag,
  FilterPill,
  LinkCard,
  ListView,
  QueryError,
  RowOpenButton,
  RowOpenName,
  SearchField,
  Skeleton,
  StatusBadge,
  TableCell,
  Tabs,
  toast,
  type Column,
  type OpenTarget,
  type Status,
} from "@/components/ui";
import { useSearchText } from "@/lib/hooks/useSearchText";
import { PreviewRow, PreviewSection } from "./PreviewLayout";

const rows: { id: number; name: string; owner: string; status: Status }[] = [
  { id: 1, name: "مقهى الياسمين", owner: "سامر الحلبي", status: "ACTIVE" },
  { id: 2, name: "مخبز الشام", owner: "ريم الخطيب", status: "TRIAL" },
  { id: 3, name: "صالون لمسة", owner: "هدى منصور", status: "SUSPENDED" },
];

const columns: Column[] = [{ label: "النشاط" }, { label: "الحالة" }, { label: "فتح", srOnly: true }];

type PreviewState = "loading" | "error" | "empty" | "list" | "dimmed" | "more-failed";
const states: { value: PreviewState; label: string }[] = [
  { value: "list", label: "القائمة" },
  { value: "loading", label: "تحميل" },
  { value: "error", label: "خطأ" },
  { value: "empty", label: "فارغ" },
  { value: "dimmed", label: "فلتر يُحمَّل" },
  { value: "more-failed", label: "فشل تحميل المزيد" },
];

/** A fake query in the given state, shaped like TanStack's result. */
function fakeQuery(state: PreviewState) {
  return {
    isPending: state === "loading",
    isError: state === "error",
    data: state === "loading" || state === "error" ? undefined : {},
    error: new Error("preview"),
    isFetching: false,
    refetch: () => toast.info("إعادة المحاولة"),
    isPlaceholderData: state === "dimmed",
    hasNextPage: true,
    isFetchingNextPage: false,
    isFetchNextPageError: state === "more-failed",
    fetchNextPage: () => toast.info("تحميل المزيد"),
  };
}

const open = (name: string) => toast.info(`فتح ${name}`);
// The first record goes to a page (a real link; the preview only toasts), the others open something on the page
const opener = (name: string, index: number): OpenTarget =>
  index === 0
    ? { href: "/admin/merchants/1", onNavigate: () => open(`${name} (رابط)`) }
    : { onClick: () => open(name) };

function PreviewTable() {
  return (
    <DataTable columns={columns}>
      {rows.map((row, index) => (
        <ClickableRow key={row.id}>
          <TableCell>
            <span className="flex items-center gap-3">
              <Avatar name={row.name} seed={row.id} size="sm" />
              <RowOpenName {...opener(row.name, index)}>{row.name}</RowOpenName>
            </span>
          </TableCell>
          <TableCell>
            <StatusBadge status={row.status} />
          </TableCell>
          <TableCell className="w-10 text-end">
            <RowOpenButton label={`فتح ${row.name}`} {...opener(row.name, index)} />
          </TableCell>
        </ClickableRow>
      ))}
    </DataTable>
  );
}

function PreviewCards() {
  return (
    <CardList>
      {rows.map((row, index) => (
        <LinkCard
          key={row.id}
          label={`فتح ${row.name}`}
          // The last one opens nothing: a plain card
          {...(index < 2 && opener(row.name, index))}
          contentClassName="flex items-center justify-between gap-3 p-4"
        >
          <span className="flex items-center gap-3">
            <Avatar name={row.name} seed={row.id} size="sm" />
            <span className="flex flex-col">
              <span className="font-bold text-fg">{row.name}</span>
              <span className="text-xs text-fg-muted">{row.owner}</span>
            </span>
          </span>
          <StatusBadge status={row.status} />
        </LinkCard>
      ))}
    </CardList>
  );
}

export function ListPartsPreview() {
  const [state, setState] = useState<PreviewState>("list");
  const [q, setQ] = useState("");
  const search = useSearchText(q, setQ);
  const [chip, setChip] = useState("");
  const [flag, setFlag] = useState(false);
  const [pill, setPill] = useState(true);

  return (
    <>
      <PreviewSection title="ListView · DataTable · CardList (الحالات الأربع)">
        <Tabs label="حالة القائمة" value={state} onValueChange={setState} items={states} />
        <ListView
          query={fakeQuery(state)}
          items={state === "empty" ? [] : rows}
          skeleton={
            <ByWidth
              cards={
                <CardListSkeleton className="flex items-center gap-3 p-4">
                  <Skeleton className="size-8 rounded-full" />
                  <Skeleton className="h-4 w-36" />
                </CardListSkeleton>
              }
              table={<DataTableSkeleton columns={columns} rows={3} />}
            />
          }
          empty={
            <EmptyState
              icon={<Storefront />}
              title="لا يوجد تجار مطابقون"
              description="جرّب بحثاً آخر أو أزل بعض الفلاتر."
              action={<Button variant="secondary">مسح الفلاتر</Button>}
            />
          }
        >
          <ByWidth cards={<PreviewCards />} table={<PreviewTable />} />
        </ListView>
      </PreviewSection>

      <PreviewSection title="QueryError">
        <QueryError query={fakeQuery("error")} />
      </PreviewSection>

      <PreviewSection title="SearchField">
        <SearchField
          search={search}
          label="بحث تجريبي"
          placeholder="اكتب حرفاً واحداً لترى التنبيه"
          className="max-w-md"
        />
        <p className="text-sm text-fg-muted">
          ما وصل بعد التوقف عن الكتابة: <span className="font-bold text-fg">{q || "—"}</span>
        </p>
      </PreviewSection>

      <PreviewSection title="ChipGroup · FilterChip · FilterFlag · FilterPill">
        <PreviewRow label="Chips">
          <ChipGroup label="نوع الحساب">
            {["", "merchant", "customer"].map((value) => (
              <FilterChip key={value || "all"} active={chip === value} onClick={() => setChip(value)}>
                {value === "" ? "الكل" : value === "merchant" ? "التجار" : "الزبائن"}
              </FilterChip>
            ))}
          </ChipGroup>
        </PreviewRow>
        <PreviewRow label="Flag">
          <FilterFlag active={flag} icon={<Hourglass className="size-4.5" />} onClick={() => setFlag(!flag)}>
            تنتهي تجربته هذا الأسبوع
          </FilterFlag>
          <FilterFlag
            size="sm"
            active={flag}
            icon={<Sparkle className="size-4" />}
            className="rounded-full"
            onClick={() => setFlag(!flag)}
          >
            جديدة · آخر 7 أيام
          </FilterFlag>
        </PreviewRow>
        <PreviewRow label="Pill">
          {pill ? (
            <>
              <FilterPill removeLabel="إزالة فلتر التاجر" onRemove={() => setPill(false)}>
                دفعات مقهى الياسمين
              </FilterPill>
              <FilterPill size="md" removeLabel="إزالة فلتر السجل" onRemove={() => setPill(false)}>
                سجل مقهى الياسمين
              </FilterPill>
            </>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              icon={<MagnifyingGlass className="size-4" />}
              onClick={() => setPill(true)}
            >
              أعد الفلتر
            </Button>
          )}
        </PreviewRow>
      </PreviewSection>
    </>
  );
}
