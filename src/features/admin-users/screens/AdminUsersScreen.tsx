"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { Plus, ShieldCheck } from "@phosphor-icons/react/ssr";
import { Button, ByWidth, EmptyState, ListView } from "@/components/ui";
import { PageHeader } from "@/components/layout/PageHeader";
import type { AdminUser } from "@/lib/api/types";
import { useAdmin } from "@/lib/auth/admin-provider";
import { AdminUserCards, AdminUserCardsSkeleton } from "../components/AdminUserCards";
import { AdminUsersTable, AdminUsersTableSkeleton } from "../components/AdminUsersTable";
import { useAdminUsers } from "../hooks";

const AdminUserFormDialog = dynamic(() => import("../components/AdminUserFormDialog").then((m) => m.AdminUserFormDialog));

/** The accounts that can sign in to the dashboard, and the role of each. No pagination: the list is a small team. */
export function AdminUsersScreen() {
  const selfId = useAdmin().user.id;
  const [editing, setEditing] = useState<"new" | AdminUser | null>(null);
  const query = useAdminUsers();

  const users = query.data ?? [];

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="حسابات الإدارة"
        description="الدور يحدد ما يظهر لكل شخص في اللوحة. يرتبط الحساب عند أول دخول بنفس البريد."
        actions={
          <Button variant="accent" icon={<Plus className="size-4" weight="bold" />} onClick={() => setEditing("new")}>
            إضافة حساب
          </Button>
        }
      />
      <ListView
        query={query}
        items={users}
        skeleton={<ByWidth cards={<AdminUserCardsSkeleton />} table={<AdminUsersTableSkeleton />} />}
        empty={
          <EmptyState
            icon={<ShieldCheck />}
            title="لا توجد حسابات"
            description="أضف أول حساب إدارة ليتمكن صاحبه من الدخول إلى اللوحة."
          />
        }
      >
        <ByWidth
          cards={<AdminUserCards users={users} selfId={selfId} onOpen={setEditing} />}
          table={<AdminUsersTable users={users} selfId={selfId} onOpen={setEditing} />}
        />
      </ListView>
      {editing !== null && (
        // Keyed by account so opening another one starts from its own values
        <AdminUserFormDialog
          key={editing === "new" ? "new" : editing.id}
          target={editing}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}
