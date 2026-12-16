import type { Metadata } from "next";
import { PermissionGate } from "@/components/layout/PermissionGate";
import { CustomersScreen } from "@/features/customers/screens/CustomersScreen";

export const metadata: Metadata = { title: "الزبائن" };

export default function CustomersPage() {
  return (
    <PermissionGate permission="view-merchants-and-customers">
      <CustomersScreen />
    </PermissionGate>
  );
}
