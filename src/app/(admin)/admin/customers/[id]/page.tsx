import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PermissionGate } from "@/components/layout/PermissionGate";
import { CustomerDetailScreen } from "@/features/customers/screens/CustomerDetailScreen";
import { positiveId } from "@/lib/url";

export const metadata: Metadata = { title: "زبون" };

export default async function CustomerPage({ params }: PageProps<"/admin/customers/[id]">) {
  const customerId = positiveId((await params).id) ?? notFound();

  return (
    <PermissionGate permission="view-merchants-and-customers">
      <CustomerDetailScreen id={customerId} />
    </PermissionGate>
  );
}
