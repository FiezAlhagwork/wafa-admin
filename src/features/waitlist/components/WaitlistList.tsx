"use client";

import { Globe, SquaresFour } from "@phosphor-icons/react/ssr";
import {
  Avatar,
  Badge,
  CardItem,
  CardList,
  CardListSkeleton,
  DataTable,
  DataTableSkeleton,
  Latin,
  Skeleton,
  StatusBadge,
  TableCell,
  TableRow,
  type Column,
} from "@/components/ui";
import type { WaitlistEntry } from "@/lib/api/types";
import { formatDate, formatDateTime, formatRelativeDays } from "@/lib/format";
import { WaitlistEntryMenu, type WaitlistReview } from "./WaitlistReview";

type ListProps = { entries: WaitlistEntry[]; onReview: (review: WaitlistReview) => void };

const cell = "px-3";

/** Where the shop came from: the website's form, or added from the dashboard (and by whom). */
function Source({ entry }: { entry: WaitlistEntry }) {
  if (entry.source === "website") {
    return (
      <Badge tone="brand" icon={<Globe />}>
        الموقع
      </Badge>
    );
  }
  return (
    <span className="flex flex-col items-start gap-1">
      <Badge tone="neutral" icon={<SquaresFour />}>
        اللوحة
      </Badge>
      {entry.added_by && <span className="text-xs text-fg-muted">{entry.added_by.name}</span>}
    </span>
  );
}

const Added = ({ entry }: { entry: WaitlistEntry }) => (
  <span className="flex flex-col whitespace-nowrap">
    <span className="text-fg">{formatDate(entry.created_at)}</span>
    <span className="text-xs text-fg-muted">{formatRelativeDays(entry.created_at)}</span>
  </span>
);

/** The address, or a quiet note for the entries from before it was asked for. */
const Address = ({ entry, className }: { entry: WaitlistEntry; className?: string }) =>
  entry.address ? (
    <span className={className}>{entry.address}</span>
  ) : (
    <span className="text-fg-muted">لا يوجد عنوان (سُجّل قبل طلبه)</span>
  );

/** The status, and for a reviewed entry who did it and when; a rejected one also shows why. */
function Status({ entry }: { entry: WaitlistEntry }) {
  return (
    <span className="flex max-w-64 flex-col items-start gap-1">
      <StatusBadge status={entry.status} />
      {entry.status === "rejected" && entry.status_reason && (
        <span className="text-xs text-danger">{entry.status_reason}</span>
      )}
      {entry.reviewed_by && entry.reviewed_at && (
        <span className="text-xs text-fg-muted">
          {entry.reviewed_by.name} · {formatDateTime(entry.reviewed_at)}
        </span>
      )}
    </span>
  );
}

const columns: Column[] = [
  { label: "المحل" },
  { label: "الهاتف" },
  { label: "النشاط والعنوان" },
  { label: "الحالة" },
  { label: "المصدر" },
  { label: "أُضيف" },
  { label: "إجراءات", srOnly: true },
];

/** Large screens: one row each. There is no page for an entry: its actions are in the row's «⋮» menu. */
export function WaitlistTable({ entries, onReview }: ListProps) {
  return (
    <DataTable columns={columns} cellClassName={cell}>
      {entries.map((entry) => (
        <TableRow key={entry.id}>
          <TableCell className={cell}>
            <span className="flex min-w-0 max-w-72 items-center gap-3">
              <Avatar name={entry.business_name} seed={entry.id} size="sm" />
              <span className="flex min-w-0 flex-col">
                <span className="truncate font-bold text-fg">{entry.business_name}</span>
                <span className="truncate text-xs text-fg-muted">{entry.owner_name}</span>
              </span>
            </span>
          </TableCell>
          <TableCell className={cell}>
            <Latin className="whitespace-nowrap text-fg">{entry.phone}</Latin>
          </TableCell>
          <TableCell className={cell}>
            <span className="flex min-w-48 max-w-80 flex-col gap-0.5">
              <span className="text-fg">
                {entry.business_type.name} · {entry.governorate.name}
              </span>
              <span className="text-xs">
                <Address entry={entry} className="text-fg-muted" />
              </span>
            </span>
          </TableCell>
          <TableCell className={cell}>
            <Status entry={entry} />
          </TableCell>
          <TableCell className={cell}>
            <Source entry={entry} />
          </TableCell>
          <TableCell className={cell}>
            <Added entry={entry} />
          </TableCell>
          <TableCell className={cell}>
            <WaitlistEntryMenu entry={entry} onReview={onReview} />
          </TableCell>
        </TableRow>
      ))}
    </DataTable>
  );
}

export function WaitlistTableSkeleton() {
  return <DataTableSkeleton columns={columns} cellClassName={cell} />;
}

/** Small screens: a card each. */
export function WaitlistCards({ entries, onReview }: ListProps) {
  return (
    <CardList>
      {entries.map((entry) => (
        <CardItem key={entry.id} className="flex flex-col gap-3 p-4">
          <div className="flex items-center gap-3">
            <Avatar name={entry.business_name} seed={entry.id} size="sm" />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate font-bold text-fg">{entry.business_name}</span>
              <span className="truncate text-xs text-fg-muted">{entry.owner_name}</span>
            </span>
            <WaitlistEntryMenu entry={entry} onReview={onReview} />
          </div>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <Status entry={entry} />
            <Source entry={entry} />
          </div>
          <dl className="grid grid-cols-2 gap-x-3 gap-y-2 border-t border-divider pt-3 text-sm">
            <div className="flex flex-col">
              <dt className="text-xs text-fg-muted">الهاتف</dt>
              <dd>
                <Latin className="text-fg">{entry.phone}</Latin>
              </dd>
            </div>
            <div className="flex flex-col">
              <dt className="text-xs text-fg-muted">أُضيف</dt>
              <dd className="text-fg">{formatRelativeDays(entry.created_at)}</dd>
            </div>
            <div className="flex flex-col">
              <dt className="text-xs text-fg-muted">النشاط</dt>
              <dd className="text-fg">{entry.business_type.name}</dd>
            </div>
            <div className="flex flex-col">
              <dt className="text-xs text-fg-muted">المحافظة</dt>
              <dd className="text-fg">{entry.governorate.name}</dd>
            </div>
            <div className="col-span-2 flex flex-col">
              <dt className="text-xs text-fg-muted">العنوان</dt>
              <dd>
                <Address entry={entry} className="text-fg" />
              </dd>
            </div>
          </dl>
        </CardItem>
      ))}
    </CardList>
  );
}

export function WaitlistCardsSkeleton() {
  return (
    <CardListSkeleton count={4} className="flex flex-col gap-3 p-4">
      <div className="flex items-center gap-3">
        <Skeleton className="size-8 rounded-full" />
        <Skeleton className="h-4 w-36" />
      </div>
      <Skeleton className="h-5 w-20 rounded-full" />
      <div className="grid grid-cols-2 gap-3 border-t border-divider pt-3">
        <Skeleton className="h-8 w-28" />
        <Skeleton className="h-8 w-20" />
      </div>
    </CardListSkeleton>
  );
}
