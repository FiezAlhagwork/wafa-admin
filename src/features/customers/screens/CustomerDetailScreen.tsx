"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { Cake, Trash } from "@phosphor-icons/react/ssr";
import { DetailPage } from "@/components/layout/DetailPage";
import { Button, Skeleton } from "@/components/ui";
import { AuditHistoryLink } from "@/features/audit-logs/components/AuditHistoryLink";
import type { CustomerCycle } from "@/lib/api/types";
import { Can } from "@/lib/auth/can";
import { CustomerHero, CyclesList } from "../components/CustomerDetailSections";
import { useCustomer } from "../hooks";

const DeleteCustomerDialog = dynamic(() => import("@/features/deletion-requests/components/DeletionDialogs").then((m) => m.DeleteCustomerDialog));
const BirthdateDialog = dynamic(() => import("../components/BirthdateDialog").then((m) => m.BirthdateDialog));
const CycleDialog = dynamic(() => import("../components/CycleDialog").then((m) => m.CycleDialog));

type CustomerDetailScreenProps = {
  id: number;
  /** Back to the search. By default a link to `/admin/customers`; the dev preview passes its own. */
  onBack?: () => void;
};

const detailSkeleton = (
  <div aria-hidden className="flex flex-col gap-5">
    <Skeleton className="h-44 w-full rounded-2xl" />
    <Skeleton className="h-72 w-full rounded-2xl" />
  </div>
);

/** One customer: who they are, the phone behind a logged reveal, the birthdate fix, and their cycles. */
export function CustomerDetailScreen({ id, onBack }: CustomerDetailScreenProps) {
  const query = useCustomer(id);
  const [openCycle, setOpenCycle] = useState<CustomerCycle | null>(null);
  const [editingBirthdate, setEditingBirthdate] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const router = useRouter();
  // The age is counted on the day the page opened: read once, so a re-render never changes it
  const [now] = useState(() => new Date());

  return (
    <DetailPage
      back={{ href: "/admin/customers", label: "الزبائن", onBack }}
      returnLabel="العودة إلى البحث"
      aside={<AuditHistoryLink subjectType="customer" subjectId={id} />}
      query={query}
      skeleton={detailSkeleton}
    >
      {(customer) => (
        <>
          <CustomerHero
            customer={customer}
            now={now}
            actions={
              <>
                <Can permission="edit-customer-birthdate">
                  <Button
                    variant="secondary"
                    icon={<Cake className="size-4.5" />}
                    onClick={() => setEditingBirthdate(true)}
                  >
                    تعديل تاريخ الميلاد
                  </Button>
                </Can>
                <Can permission="execute-deletion-requests">
                  <Button
                    variant="secondary"
                    icon={<Trash className="size-4.5" />}
                    className="text-danger"
                    onClick={() => setDeleting(true)}
                  >
                    حذف الحساب
                  </Button>
                </Can>
              </>
            }
          />
          <CyclesList customer={customer} onOpen={setOpenCycle} />
          {openCycle && (
            <CycleDialog
              cycleId={openCycle.id}
              title={`${openCycle.card.name} · ${openCycle.merchant.business_name}`}
              onClose={() => setOpenCycle(null)}
            />
          )}
          {editingBirthdate && <BirthdateDialog customer={customer} onClose={() => setEditingBirthdate(false)} />}
          {deleting && (
            <DeleteCustomerDialog
              customer={customer}
              onClose={() => setDeleting(false)}
              // Nothing left to show here: back to the search
              onDeleted={() => (onBack ? onBack() : router.replace("/admin/customers"))}
            />
          )}
        </>
      )}
    </DetailPage>
  );
}
