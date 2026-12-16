import type { Metadata } from "next";
import { PermissionGate } from "@/components/layout/PermissionGate";
import { AdminUsersScreen } from "@/features/admin-users/screens/AdminUsersScreen";

export const metadata: Metadata = { title: "حسابات الإدارة" };

export default function AdminUsersPage() {
  return (
    <PermissionGate permission="manage-admin-accounts">
      <AdminUsersScreen />
    </PermissionGate>
  );
}
