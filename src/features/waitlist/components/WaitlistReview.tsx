"use client";

import { ArrowCounterClockwise, CheckCircle, DotsThreeVertical, Prohibit } from "@phosphor-icons/react/ssr";
import type { ReactNode } from "react";
import { ConfirmDialog, IconButton, Menu, MenuItem, ReasonOnlyDialog, toast } from "@/components/ui";
import { closeIfGone, handleActionError, toastActionError } from "@/lib/api/action-errors";
import type { WaitlistEntry, WaitlistStatus } from "@/lib/api/types";
import { usePermission } from "@/lib/auth/can";
import { useReviewWaitlistEntry } from "../hooks";

/** A review about to happen: which entry, and the status it moves to. */
export type WaitlistReview = { entry: WaitlistEntry; to: WaitlistStatus };

type Move = { to: WaitlistStatus; label: string; icon: ReactNode; danger?: boolean };

const verify: Move = { to: "verified", label: "تم التحقق", icon: <CheckCircle /> };
const reject: Move = { to: "rejected", label: "استبعاد", icon: <Prohibit />, danger: true };
const reopen: Move = { to: "new", label: "إرجاع إلى «جديد»", icon: <ArrowCounterClockwise /> };

/** Every move is allowed by the server; the menu offers the ones that change something. */
const moves: Record<WaitlistStatus, Move[]> = {
  new: [verify, reject],
  verified: [reject, reopen],
  rejected: [verify, reopen],
};

/**
 * The «⋮» menu of an entry: verify, reject or take it back to new. Nothing for a role without the permission
 * (display only: the server checks).
 */
export function WaitlistEntryMenu({ entry, onReview }: { entry: WaitlistEntry; onReview: (review: WaitlistReview) => void }) {
  const allowed = usePermission("view-merchants-and-customers");
  if (!allowed) return null;

  return (
    <Menu
      trigger={
        <IconButton
          variant="ghost"
          size="sm"
          label={`إجراءات ${entry.business_name}`}
          icon={<DotsThreeVertical className="size-4.5" weight="bold" />}
        />
      }
    >
      {moves[entry.status].map((move) => (
        <MenuItem
          key={move.to}
          icon={move.icon}
          tone={move.danger ? "danger" : "default"}
          onClick={() => onReview({ entry, to: move.to })}
        >
          {move.label}
        </MenuItem>
      ))}
    </Menu>
  );
}

const done: Record<WaitlistStatus, { title: string; description: string }> = {
  verified: { title: "تم التحقق من المحل", description: "يبقى في القائمة بحالة «تم التحقق»." },
  rejected: { title: "استُبعد المحل", description: "لم يعد يظهر في القائمة ولا يُحسب في العدد، إلا في تبويب «مستبعد»." },
  new: { title: "أُعيد المحل إلى «جديد»", description: "حُذف سبب الاستبعاد ومن راجعه." },
};

/**
 * The confirmation for a review. Rejecting takes a reason (written to the audit log); verifying and reopening only
 * confirm. Mounted only while open.
 */
export function WaitlistReviewDialog({ review, onClose }: { review: WaitlistReview; onClose: () => void }) {
  const mutation = useReviewWaitlistEntry();
  const { entry, to } = review;
  const name = entry.business_name;

  const onSuccess = () => {
    toast.success(done[to].title, { description: `${name}. ${done[to].description}` });
    onClose();
  };

  if (to === "rejected") {
    return (
      <ReasonOnlyDialog
        title={`استبعاد «${name}»`}
        description="للتسجيلات الكاذبة أو الاحتيال. يُخفى من القائمة ولا يُحسب في العدد، ويبقى رقمه محجوزاً: إذا سجّل من الموقع مرة أخرى يرى «تم التسجيل» ولا يُضاف."
        confirmLabel="استبعاد"
        tone="danger"
        reasonLabel="سبب الاستبعاد"
        reasonPlaceholder="مثلاً: الرقم لا يرد، والعنوان غير موجود…"
        pending={mutation.isPending}
        onClose={onClose}
        onConfirm={(reason, setError) =>
          mutation.mutate(
            { id: entry.id, status: "rejected", reason },
            { onSuccess, onError: (error) => handleActionError(error, { setError, onClose }) },
          )
        }
      />
    );
  }

  const verifying = to === "verified";
  return (
    <ConfirmDialog
      open
      onOpenChange={(open) => !open && onClose()}
      title={verifying ? `تأكيد التحقق من «${name}»` : `إرجاع «${name}» إلى «جديد»`}
      description={
        verifying
          ? "بعد التواصل مع صاحب المحل والتأكد من بياناته. يُسجَّل باسمك في سجل التدقيق."
          : entry.status === "rejected"
            ? "يعود إلى القائمة ويُحسب في العدد من جديد، ويُحذف سبب الاستبعاد. يُسجَّل باسمك في سجل التدقيق."
            : "يُلغى التحقق ويعود المحل إلى «جديد». يُسجَّل باسمك في سجل التدقيق."
      }
      confirmLabel={verifying ? "تم التحقق" : "إرجاع إلى «جديد»"}
      loading={mutation.isPending}
      onConfirm={() =>
        mutation.mutate(
          { id: entry.id, status: to },
          {
            onSuccess,
            onError: (error) => {
              toastActionError(error);
              closeIfGone(error, onClose);
            },
          },
        )
      }
    />
  );
}
