import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PermissionGate } from "@/components/layout/PermissionGate";
import { MerchantDetailScreen } from "@/features/merchants/screens/MerchantDetailScreen";
import { positiveId } from "@/lib/url";

export const metadata: Metadata = { title: "تاجر" };

export default async function MerchantPage({ params }: PageProps<"/admin/merchants/[id]">) {
  const merchantId = positiveId((await params).id) ?? notFound();

  return (
    <PermissionGate permission="view-merchants-and-customers">
      <MerchantDetailScreen id={merchantId} />
    </PermissionGate>
  );
}
