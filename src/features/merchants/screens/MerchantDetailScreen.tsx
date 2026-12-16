"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { DetailPage } from "@/components/layout/DetailPage";
import { Skeleton } from "@/components/ui";
import { AuditHistoryLink } from "@/features/audit-logs/components/AuditHistoryLink";
import { usePermission } from "@/lib/auth/can";
import { CardsList } from "../components/CardsList";
import { IdentityCard } from "../components/IdentityCard";
import { type MerchantAction } from "../components/MerchantActionDialogs";
import { MerchantActions } from "../components/MerchantActions";
import { MerchantAlerts, MerchantHero } from "../components/MerchantHero";
import { RecentPayments } from "../components/RecentPayments";
import { SubscriptionCard } from "../components/SubscriptionCard";
import { useMerchant } from "../hooks";

const MerchantActionDialog = dynamic(() => import("../components/MerchantActionDialogs").then((m) => m.MerchantActionDialog));

type MerchantDetailScreenProps = {
  id: number;
  /** Back to the list. By default a link to `/admin/merchants`; the dev preview passes its own. */
  onBack?: () => void;
};

const detailSkeleton = (
  <div aria-hidden className="flex flex-col gap-5">
    <Skeleton className="h-80 w-full rounded-2xl" />
    <div className="grid gap-5 lg:grid-cols-3">
      <div className="flex flex-col gap-5 lg:col-span-2">
        <Skeleton className="h-64 w-full rounded-2xl" />
        <Skeleton className="h-40 w-full rounded-2xl" />
      </div>
      <Skeleton className="h-96 w-full rounded-2xl" />
    </div>
  </div>
);

/** One merchant: who they are, their subscription, cards, stats and latest payments, and the actions the role allows. */
export function MerchantDetailScreen({ id, onBack }: MerchantDetailScreenProps) {
  const query = useMerchant(id);
  const [action, setAction] = useState<MerchantAction | null>(null);
  const canEditIdentity = usePermission("edit-business-identity");
  const canDelete = usePermission("execute-deletion-requests");
  const canSuspend = usePermission("suspend-merchants");

  return (
    <DetailPage
      back={{ href: "/admin/merchants", label: "التجار", onBack }}
      returnLabel="العودة إلى التجار"
      aside={<AuditHistoryLink subjectType="merchant" subjectId={id} />}
      query={query}
      skeleton={detailSkeleton}
    >
      {(merchant) => {
        const deleted = merchant.status === "DELETED";
        return (
          <>
            <MerchantHero merchant={merchant} actions={<MerchantActions merchant={merchant} onAction={setAction} />} />
            <MerchantAlerts
              merchant={merchant}
              onCancelDeletion={canDelete ? () => setAction({ type: "cancel-deletion" }) : undefined}
            />
            <div className="grid items-start gap-5 lg:grid-cols-3">
              <div className="flex min-w-0 flex-col gap-5 lg:col-span-2">
                <SubscriptionCard merchant={merchant} />
                <CardsList
                  merchant={merchant}
                  onSuspendCard={
                    canSuspend && !deleted ? (card) => setAction({ type: "suspend-card", card }) : undefined
                  }
                />
                <RecentPayments merchant={merchant} />
              </div>
              <div className="flex min-w-0 flex-col gap-5">
                <IdentityCard
                  merchant={merchant}
                  onRemoveCover={canEditIdentity ? () => setAction({ type: "remove-cover" }) : undefined}
                  onRemoveLink={canEditIdentity ? (link) => setAction({ type: "remove-link", link }) : undefined}
                />
              </div>
            </div>
            {action && <MerchantActionDialog merchant={merchant} action={action} onClose={() => setAction(null)} />}
          </>
        );
      }}
    </DetailPage>
  );
}
