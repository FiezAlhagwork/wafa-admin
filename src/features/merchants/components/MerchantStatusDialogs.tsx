"use client";

import { Latin, Notice, ReasonOnlyDialog } from "@/components/ui";
import type { MerchantCard, MerchantLink } from "@/lib/api/types";
import {
  useReactivateMerchant,
  useRemoveMerchantCover,
  useRemoveMerchantLink,
  useSuspendCard,
  useSuspendMerchant,
} from "../hooks";
import { merchantLinks } from "../links";
import { actionCallbacks, type DialogProps } from "./merchant-actions";

// The actions that take only a reason: suspend, reactivate, remove the cover or a link, pause a card.

export function SuspendMerchantDialog({ merchant, onClose }: DialogProps) {
  const suspend = useSuspendMerchant();

  return (
    <ReasonOnlyDialog
      title={`إيقاف ${merchant.business_name}؟`}
      description="للاحتيال أو مخالفة الشروط. يمكن إعادة تفعيله لاحقاً."
      confirmLabel="إيقاف التاجر"
      tone="danger"
      pending={suspend.isPending}
      onClose={onClose}
      onConfirm={(reason, setError) =>
        suspend.mutate(
          { id: merchant.id, reason },
          actionCallbacks({
            success: "تم إيقاف التاجر",
            description: "يظهر السبب في صفحته وفي سجل التدقيق.",
            setError,
            onClose,
          }),
        )
      }
    >
      <Notice tone="warning">
        لا أختام ولا زبائن جدد ولا حملات، ويختفي من دليل المحلات. <b>تسليم الهدايا الجاهزة يبقى شغّالاً.</b>
      </Notice>
    </ReasonOnlyDialog>
  );
}

export function ReactivateMerchantDialog({ merchant, onClose }: DialogProps) {
  const reactivate = useReactivateMerchant();

  return (
    <ReasonOnlyDialog
      title={`إعادة تفعيل ${merchant.business_name}؟`}
      confirmLabel="إعادة التفعيل"
      pending={reactivate.isPending}
      onClose={onClose}
      onConfirm={(reason, setError) =>
        reactivate.mutate(
          { id: merchant.id, reason },
          actionCallbacks({ success: "تمت إعادة تفعيل التاجر", setError, onClose }),
        )
      }
    >
      <Notice>تعود حالته حسب تواريخ اشتراكه الآن: إذا انتهى الاشتراك أثناء الإيقاف يصبح «منتهي» حتى يدفع.</Notice>
    </ReasonOnlyDialog>
  );
}

export function RemoveCoverDialog({ merchant, onClose }: DialogProps) {
  const remove = useRemoveMerchantCover();

  return (
    <ReasonOnlyDialog
      title="إزالة الغلاف؟"
      description="لغلاف غير لائق. يختفي من صفحة المحل، ويستطيع التاجر رفع غلاف آخر."
      confirmLabel="إزالة الغلاف"
      tone="danger"
      pending={remove.isPending}
      onClose={onClose}
      onConfirm={(reason, setError) =>
        remove.mutate({ id: merchant.id, reason }, actionCallbacks({ success: "تمت إزالة الغلاف", setError, onClose }))
      }
    />
  );
}

export function RemoveLinkDialog({ merchant, link, onClose }: DialogProps & { link: MerchantLink }) {
  const remove = useRemoveMerchantLink();
  const { field, label } = merchantLinks[link];
  const url = merchant.links[field];

  return (
    <ReasonOnlyDialog
      title={`إزالة رابط ${label}؟`}
      description="لرابط غير لائق أو لا يخص المحل. يختفي من صفحة المحل."
      confirmLabel="إزالة الرابط"
      tone="danger"
      pending={remove.isPending}
      onClose={onClose}
      onConfirm={(reason, setError) =>
        remove.mutate(
          { id: merchant.id, link, reason },
          actionCallbacks({ success: "تمت إزالة الرابط", setError, onClose }),
        )
      }
    >
      {/* The exact address, so the admin knows which one goes */}
      {url && (
        <Notice>
          <Latin className="block break-all">{url}</Latin>
        </Notice>
      )}
    </ReasonOnlyDialog>
  );
}

export function SuspendCardDialog({ merchant, card, onClose }: DialogProps & { card: MerchantCard }) {
  const suspend = useSuspendCard();

  return (
    <ReasonOnlyDialog
      title={`إيقاف بطاقة «${card.name}»؟`}
      description={`لمحتوى غير مناسب في بطاقة ${merchant.business_name}.`}
      confirmLabel="إيقاف البطاقة"
      tone="danger"
      pending={suspend.isPending}
      onClose={onClose}
      onConfirm={(reason, setError) =>
        suspend.mutate({ id: card.id, reason }, actionCallbacks({ success: "تم إيقاف البطاقة", setError, onClose }))
      }
    >
      <Notice>لا تقبل أختاماً جديدة، والهدايا المستحقة لزبائنها ({card.customers_count} زبون) تُسلَّم عادي.</Notice>
    </ReasonOnlyDialog>
  );
}
