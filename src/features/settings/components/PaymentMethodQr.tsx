"use client";

import { useRef, useState, type ChangeEvent } from "react";
import Image from "next/image";
import { QrCode } from "@phosphor-icons/react/ssr";
import { Button, ConfirmDialog, Spinner, toast } from "@/components/ui";
import { toastActionError } from "@/lib/api/action-errors";
import { hasFieldError } from "@/lib/api/errors";
import type { AdminPaymentAccount } from "@/lib/api/types";
import { useRemovePaymentMethodQr, useUploadPaymentMethodQr } from "../hooks";
import { methodFields, QR_MAX_BYTES, QR_RULE, QR_TYPES } from "../payment-methods";

/** The QR picture: uploaded or removed at once (not with Save), checked for type and size before it is sent. */
export function PaymentMethodQr({ account }: { account: AdminPaymentAccount }) {
  const input = useRef<HTMLInputElement>(null);
  const upload = useUploadPaymentMethodQr();
  const remove = useRemovePaymentMethodQr();
  const [confirmingRemove, setConfirmingRemove] = useState(false);
  const busy = upload.isPending || remove.isPending;

  const pick = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = ""; // the same file can be picked again after an error
    if (!file) return;
    if (!QR_TYPES.includes(file.type) || file.size > QR_MAX_BYTES) {
      toast.error(QR_RULE);
      return;
    }
    upload.mutate(
      { method: account.key, file },
      {
        onSuccess: () => toast.success("تم رفع صورة QR"),
        onError: (error) => {
          if (hasFieldError(error, "qr")) toast.error(QR_RULE);
          else toastActionError(error);
        },
      },
    );
  };

  const confirmRemove = () =>
    remove.mutate(account.key, {
      onSuccess: () => {
        toast.success("تمت إزالة صورة QR");
        setConfirmingRemove(false);
      },
      onError: (error) => {
        toastActionError(error);
        setConfirmingRemove(false);
      },
    });

  return (
    <div className="flex shrink-0 items-center gap-3 sm:flex-col sm:items-center">
      <div className="relative flex size-24 items-center justify-center overflow-hidden rounded-lg border border-border bg-surface">
        {account.qr_url ? (
          <a
            href={account.qr_url}
            target="_blank"
            rel="noreferrer"
            aria-label={`فتح صورة QR لـ ${account.name}`}
            className="absolute inset-0 outline-none focus-visible:ring-2 focus-visible:ring-focus"
          >
            <Image src={account.qr_url} alt="" fill unoptimized className="object-contain p-1" />
          </a>
        ) : (
          <QrCode aria-hidden className="size-8 text-fg-subtle" />
        )}
        {busy && (
          <span className="absolute inset-0 flex items-center justify-center bg-surface/80">
            <Spinner label="جارٍ الحفظ" className="text-brand" />
          </span>
        )}
      </div>
      <div className="flex flex-col gap-1">
        <input ref={input} type="file" accept={QR_TYPES.join(",")} className="hidden" onChange={pick} />
        <Button variant="secondary" size="sm" disabled={busy} onClick={() => input.current?.click()}>
          {account.qr_url ? "تغيير الصورة" : "رفع صورة QR"}
        </Button>
        {account.qr_url && (
          <Button
            variant="ghost"
            size="sm"
            className="text-danger"
            disabled={busy}
            onClick={() => setConfirmingRemove(true)}
          >
            إزالة
          </Button>
        )}
      </div>
      <ConfirmDialog
        open={confirmingRemove}
        onOpenChange={setConfirmingRemove}
        tone="danger"
        title="إزالة صورة QR؟"
        description={`لن تظهر صورة الرمز للتجار عند الدفع بـ${account.name}، ويبقى ${methodFields[account.key].accountLabel} ظاهراً.`}
        confirmLabel="إزالة"
        loading={remove.isPending}
        onConfirm={confirmRemove}
      />
    </div>
  );
}
