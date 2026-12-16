"use client";

import { CaretLeft, CaretRight } from "@phosphor-icons/react/ssr";
import {
  Avatar,
  CardList,
  CardListSkeleton,
  ClickableRow,
  DataTable,
  DataTableSkeleton,
  Latin,
  LinkCard,
  RowOpenName,
  type OpenTarget,
  Skeleton,
  TableCell,
  type Column,
} from "@/components/ui";
import type { AdminCustomer } from "@/lib/api/types";
import { formatDate, formatRelativeDays } from "@/lib/format";
import { customerName, RegisteredBadge } from "./CustomerParts";

type ListProps = { customers: AdminCustomer[]; open: (customer: AdminCustomer) => OpenTarget };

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

const columns: Column[] = [
  { label: "الزبون" },
  { label: "الحالة" },
  { label: "آخر نشاط" },
  { label: "انضمّ" },
  { label: "فتح", srOnly: true },
];

/** Large screens: one row each, the whole row opens the customer. The number is always the masked one. */
export function CustomersTable({ customers, open }: ListProps) {
  return (
    <DataTable columns={columns} cellClassName={cell}>
      {customers.map((customer) => (
        <ClickableRow key={customer.id}>
          <TableCell className={cell}>
            <span className="flex min-w-0 max-w-64 items-center gap-3">
              <Avatar name={customer.name ?? ""} seed={customer.id} size="sm" />
              <span className="flex min-w-0 flex-col">
                <RowOpenName {...open(customer)}>{customerName(customer)}</RowOpenName>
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
        </ClickableRow>
      ))}
    </DataTable>
  );
}

export function CustomersTableSkeleton() {
  return <DataTableSkeleton columns={columns} cellClassName={cell} />;
}

/** Small screens: a card each, the whole card opens the customer. */
export function CustomerCards({ customers, open }: ListProps) {
  return (
    <CardList>
      {customers.map((customer) => (
        <LinkCard
          key={customer.id}
          label={`فتح ${customerName(customer)}`}
          {...open(customer)}
          contentClassName="flex flex-col gap-3 p-4"
        >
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
        </LinkCard>
      ))}
    </CardList>
  );
}

export function CustomerCardsSkeleton() {
  return (
    <CardListSkeleton count={4} className="flex flex-col gap-3 p-4">
      <div className="flex items-center gap-3">
        <Skeleton className="size-8 rounded-full" />
        <Skeleton className="h-4 w-36" />
      </div>
      <div className="flex justify-between border-t border-divider pt-3">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-4 w-14" />
      </div>
    </CardListSkeleton>
  );
}
