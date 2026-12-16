"use client";

import { CaretLeft } from "@phosphor-icons/react/ssr";
import { ClickableRow, DataTable, DataTableSkeleton, TableCell, type Column, type OpenTarget } from "@/components/ui";
import type { AdminMerchant } from "@/lib/api/types";
import { MerchantContact, MerchantIdentity, MerchantPackage, MerchantStatus, RegisteredAt } from "./MerchantParts";

// The table is for large screens only (below `lg` the screen shows cards).
const cell = "px-3";
const columns: Column[] = [
  { label: "النشاط" },
  { label: "التواصل" },
  { label: "الباقة" },
  { label: "الحالة" },
  { label: "التسجيل" },
  { label: "فتح", srOnly: true },
];

export function MerchantsTableSkeleton() {
  return <DataTableSkeleton columns={columns} cellClassName={cell} />;
}

type MerchantsTableProps = {
  merchants: AdminMerchant[];
  open: (merchant: AdminMerchant) => OpenTarget;
};

export function MerchantsTable({ merchants, open }: MerchantsTableProps) {
  return (
    <DataTable columns={columns} cellClassName={cell}>
      {merchants.map((merchant) => (
        <ClickableRow key={merchant.id}>
          <TableCell className={cell}>
            {/* The name is the row's link */}
            <MerchantIdentity merchant={merchant} open={open(merchant)} className="max-w-60" />
          </TableCell>
          <TableCell className={cell}>
            <MerchantContact merchant={merchant} className="max-w-52" />
          </TableCell>
          <TableCell className={cell}>
            <MerchantPackage merchant={merchant} />
          </TableCell>
          <TableCell className={cell}>
            <MerchantStatus merchant={merchant} />
          </TableCell>
          <TableCell className={cell}>
            <RegisteredAt merchant={merchant} />
          </TableCell>
          <TableCell className={`${cell} w-10 text-end text-fg-subtle`}>
            <CaretLeft aria-hidden className="size-4.5" />
          </TableCell>
        </ClickableRow>
      ))}
    </DataTable>
  );
}
