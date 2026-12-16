import type { Metadata } from "next";
import { PermissionGate } from "@/components/layout/PermissionGate";
import { PaymentsScreen } from "@/features/payments/screens/PaymentsScreen";

export const metadata: Metadata = { title: "الدفعات" };

export default function PaymentsPage() {
  return (
    <PermissionGate permission="review-payments">
      <PaymentsScreen />
    </PermissionGate>
  );
}
