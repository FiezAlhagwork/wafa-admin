import type { Metadata } from "next";
import { PermissionGate } from "@/components/layout/PermissionGate";
import { MerchantsScreen } from "@/features/merchants/screens/MerchantsScreen";

export const metadata: Metadata = { title: "التجار" };

export default function MerchantsPage() {
  return (
    <PermissionGate permission="view-merchants-and-customers">
      <MerchantsScreen />
    </PermissionGate>
  );
}
