import type { Metadata } from "next";
import { PermissionGate } from "@/components/layout/PermissionGate";
import { WaitlistScreen } from "@/features/waitlist/screens/WaitlistScreen";

export const metadata: Metadata = { title: "قائمة الانتظار" };

export default function WaitlistPage() {
  return (
    <PermissionGate permission="view-merchants-and-customers">
      <WaitlistScreen />
    </PermissionGate>
  );
}
