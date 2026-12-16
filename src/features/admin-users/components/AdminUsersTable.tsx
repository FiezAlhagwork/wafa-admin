"use client";

import { ClickableRow, DataTable, DataTableSkeleton, RowOpenButton, TableCell, type Column } from "@/components/ui";
import type { AdminUser } from "@/lib/api/types";
import { AdminUserIdentity, AdminUserStatus, LastLogin, RoleBadge } from "./AdminUserParts";

// The table is for large screens only (below `lg` the screen shows cards).
const cell = "px-3";
const columns: Column[] = [
  { label: "الحساب" },
  { label: "الدور" },
  { label: "الحالة" },
  { label: "آخر دخول" },
  { label: "فتح", srOnly: true },
];

export function AdminUsersTableSkeleton() {
  return <DataTableSkeleton columns={columns} cellClassName={cell} rows={4} />;
}

type AdminUsersTableProps = {
  users: AdminUser[];
  /** The signed-in account. */
  selfId: number;
  onOpen: (user: AdminUser) => void;
};

export function AdminUsersTable({ users, selfId, onOpen }: AdminUsersTableProps) {
  return (
    <DataTable columns={columns} cellClassName={cell}>
      {users.map((user) => (
        <ClickableRow key={user.id}>
          <TableCell className={cell}>
            <AdminUserIdentity user={user} isSelf={user.id === selfId} className="max-w-80" />
          </TableCell>
          <TableCell className={cell}>
            <RoleBadge user={user} />
          </TableCell>
          <TableCell className={cell}>
            <AdminUserStatus user={user} />
          </TableCell>
          <TableCell className={cell}>
            <LastLogin user={user} />
          </TableCell>
          <TableCell className={`${cell} w-10 text-end`}>
            <RowOpenButton label={`تعديل حساب ${user.name}`} onClick={() => onOpen(user)} />
          </TableCell>
        </ClickableRow>
      ))}
    </DataTable>
  );
}
