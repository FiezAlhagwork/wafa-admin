"use client";

import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import {
  Avatar,
  Latin,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  TableSkeletonRows,
} from "@/components/ui";
import type { AdminCustomer } from "@/lib/api/types";
import { formatDate, formatRelativeDays } from "@/lib/format";
import { customerName, RegisteredBadge } from "./CustomerParts";

type ListProps = { customers: AdminCustomer[]; onOpen: (customer: AdminCustomer) => void };

const COLUMNS = 5;
const cell = "px-3";

const LastActivity = ({ customer }: { customer: AdminCustomer }) =>
  customer.last_activity_at ? (
    <span className="flex flex-col whitespace-nowrap">
      <span className="text-fg">{formatDate(customer.last_activity_at)}</span>
      <span className="text-xs text-fg-muted">{formatRelativeDays(customer.last_activity_at)}</span>
    </span>
  ) : (
    <span className="text-fg-muted">لا نشاط بعد</span>
  );

function Head() {
  return (
    <TableHead>
      <tr>
        <TableHeaderCell className={cell}>الزبون</TableHeaderCell>
        <TableHeaderCell className={cell}>الحالة</TableHeaderCell>
        <TableHeaderCell className={cell}>آخر نشاط</TableHeaderCell>
        <TableHeaderCell className={cell}>انضمّ</TableHeaderCell>
        <TableHeaderCell className={cell}>
          <span className="sr-only">فتح</span>
        </TableHeaderCell>
      </tr>
    </TableHead>
  );
}

/** Large screens: one row each, the whole row opens the customer. The number is always the masked one. */
export function CustomersTable({ customers, onOpen }: ListProps) {
  return (
    <Table>
      <Head />
      <TableBody>
        {customers.map((customer) => (
          <TableRow
            key={customer.id}
            className="relative cursor-pointer has-focus-visible:bg-neutral-50 has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-focus"
          >
            <TableCell className={cell}>
              <span className="flex min-w-0 max-w-64 items-center gap-3">
                <Avatar name={customer.name ?? ""} seed={customer.id} size="sm" />
                <span className="flex min-w-0 flex-col">
                  {/* Stretched over the row (the row is `relative`): the whole row opens the customer */}
                  <button
                    type="button"
                    onClick={() => onOpen(customer)}
                    className="cursor-pointer truncate text-start font-bold text-fg outline-none after:absolute after:inset-0 after:content-['']"
                  >
                    {customerName(customer)}
                  </button>
                  {customer.phone_masked && <Latin className="text-xs text-fg-muted">{customer.phone_masked}</Latin>}
                </span>
              </span>
            </TableCell>
            <TableCell className={cell}>
              <RegisteredBadge customer={customer} />
            </TableCell>
            <TableCell className={cell}>
              <LastActivity customer={customer} />
            </TableCell>
            <TableCell className={`${cell} whitespace-nowrap text-fg`}>{formatDate(customer.created_at)}</TableCell>
            <TableCell className={`${cell} w-10 text-end text-fg-subtle`}>
              <CaretLeft aria-hidden className="size-4.5" />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export function CustomersTableSkeleton() {
  return (
    <Table>
      <Head />
      <TableBody>
        <TableSkeletonRows rows={6} columns={COLUMNS} />
      </TableBody>
    </Table>
  );
}

/** Small screens: a card each, the whole card opens the customer. */
export function CustomerCards({ customers, onOpen }: ListProps) {
  return (
    <ul className="flex flex-col gap-3">
      {customers.map((customer) => (
        <li
          key={customer.id}
          className="relative rounded-2xl border border-ink/6 bg-surface shadow-card transition-colors active:bg-neutral-100 has-focus-visible:ring-2 has-focus-visible:ring-focus has-focus-visible:ring-offset-2 has-focus-visible:ring-offset-bg"
        >
          <button
            type="button"
            onClick={() => onOpen(customer)}
            aria-label={`فتح ${customerName(customer)}`}
            className="absolute inset-0 rounded-2xl outline-none"
          />
          <div className="pointer-events-none flex flex-col gap-3 p-4">
            <div className="flex items-center gap-3">
              <Avatar name={customer.name ?? ""} seed={customer.id} size="sm" />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate font-bold text-fg">{customerName(customer)}</span>
                {customer.phone_masked && <Latin className="text-xs text-fg-muted">{customer.phone_masked}</Latin>}
              </span>
              <RegisteredBadge customer={customer} />
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-divider pt-3 text-sm">
              <span className="text-fg-muted">
                {customer.last_activity_at ? `آخر نشاط ${formatRelativeDays(customer.last_activity_at)}` : "لا نشاط بعد"}
              </span>
              <span className="flex shrink-0 items-center gap-1 font-medium text-brand">
                الصفحة
                <CaretRight aria-hidden className="size-4 rtl:-scale-x-100" />
              </span>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function CustomerCardsSkeleton() {
  return (
    <ul aria-hidden className="flex flex-col gap-3">
      {Array.from({ length: 4 }, (_, index) => (
        <li key={index} className="flex flex-col gap-3 rounded-2xl border border-ink/6 bg-surface p-4 shadow-card">
          <div className="flex items-center gap-3">
            <Skeleton className="size-8 rounded-full" />
            <Skeleton className="h-4 w-36" />
          </div>
          <div className="flex justify-between border-t border-divider pt-3">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-4 w-14" />
          </div>
        </li>
      ))}
    </ul>
  );
}
