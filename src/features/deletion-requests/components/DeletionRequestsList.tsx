"use client";

import { CaretRight, NotePencil } from "@phosphor-icons/react/ssr";
import {
  CardList,
  CardListSkeleton,
  ClickableRow,
  DataTable,
  DataTableSkeleton,
  LinkCard,
  RowOpenButton,
  Skeleton,
  TableCell,
  type Column,
  type OpenTarget,
} from "@/components/ui";
import type { DeletionRequest } from "@/lib/api/types";
import { cn } from "@/lib/cn";
import { formatDate, formatTime } from "@/lib/format";
import { canOpenSubject, subjectName } from "../labels";
import { CancelDeletionButton, DeletionOrigin, DeletionState, DeletionSubject } from "./DeletionRequestParts";

type ListProps = {
  requests: DeletionRequest[];
  /** The merchant or customer page (not for a deleted customer: there is no page left). */
  open: (request: DeletionRequest) => OpenTarget;
  /** Missing for a role that can't cancel. */
  onCancel?: (request: DeletionRequest) => void;
};

const cell = "px-3";
const columns: Column[] = [
  { label: "الحساب" },
  { label: "الحالة" },
  { label: "المصدر" },
  { label: "تاريخ الطلب" },
  { label: "ملاحظة" },
  { label: "إجراءات", srOnly: true },
];

const Requested = ({ request }: { request: DeletionRequest }) => (
  <span className="flex flex-col">
    <span>{formatDate(request.requested_at)}</span>
    <span className="text-xs text-fg-muted">{formatTime(request.requested_at)}</span>
  </span>
);

export function DeletionRequestsTable({ requests, open, onCancel }: ListProps) {
  return (
    <DataTable columns={columns} cellClassName={cell}>
      {requests.map((request) => {
        const openable = canOpenSubject(request);
        return (
          <ClickableRow key={request.id} clickable={openable}>
            <TableCell className={cell}>
              <DeletionSubject request={request} className="max-w-56" />
            </TableCell>
            <TableCell className={cell}>
              <DeletionState request={request} />
            </TableCell>
            <TableCell className={cell}>
              <DeletionOrigin request={request} />
            </TableCell>
            <TableCell className={cell}>
              <Requested request={request} />
            </TableCell>
            <TableCell className={cn(cell, "max-w-56")}>
              {request.note ? (
                <span className="line-clamp-2 text-sm text-fg-muted" title={request.note}>
                  {request.note}
                </span>
              ) : (
                <span className="text-fg-muted">—</span>
              )}
            </TableCell>
            <TableCell className={cn(cell, "text-end whitespace-nowrap")}>
              <span className="inline-flex items-center gap-2">
                <CancelDeletionButton request={request} onCancel={onCancel} />
                {openable && <RowOpenButton label={`فتح ${subjectName(request)}`} {...open(request)} />}
              </span>
            </TableCell>
          </ClickableRow>
        );
      })}
    </DataTable>
  );
}

export function DeletionRequestsTableSkeleton() {
  return <DataTableSkeleton columns={columns} cellClassName={cell} />;
}

/** The small-screen layout of the same list: who and what state, where from, when, the note. */
export function DeletionRequestCards({ requests, open, onCancel }: ListProps) {
  return (
    <CardList>
      {requests.map((request) => {
        const openable = canOpenSubject(request);
        return (
          <LinkCard
            key={request.id}
            label={`فتح ${subjectName(request)}`}
            {...(openable && open(request))}
            contentClassName="flex flex-col gap-3 p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <DeletionSubject request={request} />
              <DeletionState request={request} className="shrink-0 items-end" />
            </div>
            <DeletionOrigin request={request} className="text-sm" />
            {request.note && (
              <p className="flex items-start gap-1.5 rounded-md bg-neutral-50 px-2.5 py-1.5 text-sm text-fg">
                <NotePencil aria-hidden className="mt-0.5 size-4 shrink-0 text-fg-muted" />
                {request.note}
              </p>
            )}
            <div className="flex items-center justify-between gap-3 border-t border-divider pt-3 text-sm">
              <span className="text-fg-muted">
                طُلب {formatDate(request.requested_at)} · {formatTime(request.requested_at)}
              </span>
              <span className="pointer-events-auto flex items-center gap-2">
                <CancelDeletionButton request={request} onCancel={onCancel} />
                {openable && <CaretRight aria-hidden className="size-4 text-fg-subtle rtl:-scale-x-100" />}
              </span>
            </div>
          </LinkCard>
        );
      })}
    </CardList>
  );
}

export function DeletionRequestCardsSkeleton() {
  return (
    <CardListSkeleton className="flex flex-col gap-3 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <Skeleton className="size-9 rounded-xl" />
          <div className="flex flex-col gap-1.5">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-3 w-12" />
          </div>
        </div>
        <Skeleton className="h-6 w-20 rounded-full" />
      </div>
      <Skeleton className="h-4 w-40" />
      <div className="flex items-center justify-between border-t border-divider pt-3">
        <Skeleton className="h-4 w-36" />
      </div>
    </CardListSkeleton>
  );
}
