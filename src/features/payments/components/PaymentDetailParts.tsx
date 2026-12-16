"use client";

import { createElement, useState, type MouseEvent } from "react";
import Image from "next/image";
import { ArrowClockwise, ImageBroken } from "@phosphor-icons/react/ssr";
import { Badge, Button, CopyValue, DetailList, DetailRow, focusRing, Skeleton } from "@/components/ui";
import type { AdminPayment } from "@/lib/api/types";
import { cn } from "@/lib/cn";
import { formatDateTime, formatRate, formatRelativeDays, formatSyp, formatUsd } from "@/lib/format";
import { formatDuration, methodLabels, rejectionReasonLabels } from "../labels";
import { MethodIcon } from "./PaymentParts";

// The pieces of a payment's details, shared by the review dialog (the queue) and the read-only one (the finance history).

/** A date on one line ("14 نوفمبر 2026، 9:18 ص") with how long ago, so it never breaks across lines. */
export function When({ iso }: { iso: string }) {
  return (
    <span className="inline-flex flex-wrap items-baseline justify-end gap-x-2">
      <span className="whitespace-nowrap">{formatDateTime(iso)}</span>
      <span className="text-xs font-normal text-fg-muted">{formatRelativeDays(iso)}</span>
    </span>
  );
}

type ProofImageProps = {
  /** `null` when the fresh payment could not be fetched. */
  url: string | null;
  loading: boolean;
  refreshing: boolean;
  onRefresh: () => void;
  /** A freshly signed URL for the full-size view (the one on screen may have expired while the dialog stayed open). */
  fetchFreshUrl: () => Promise<string | null>;
};

// A thumbnail on small screens (tap it to open the full image), a roomy picture from `md`
const proofBox = "h-44 md:h-80";

/** The proof image. Keyed by its URL, so a refreshed link gets a clean "broken" state. */
export function ProofImage({ url, loading, refreshing, onRefresh, fetchFreshUrl }: ProofImageProps) {
  const [broken, setBroken] = useState(false);

  if (loading) return <Skeleton className={cn(proofBox, "w-full rounded-lg")} />;

  if (url === null || broken) {
    return (
      <div
        className={cn(
          proofBox,
          "flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border-strong bg-neutral-50 p-4 text-center",
        )}
      >
        <ImageBroken aria-hidden className="size-8 text-fg-subtle" />
        <div className="flex flex-col gap-1">
          <p className="text-sm font-medium text-fg">تعذّر تحميل الصورة</p>
          <p className="text-xs text-fg-muted">رابط الصورة ينتهي بعد 30 دقيقة، حدّثه وأعد المحاولة.</p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          icon={<ArrowClockwise className="size-4" />}
          loading={refreshing}
          onClick={onRefresh}
        >
          تحديث الصورة
        </Button>
      </div>
    );
  }

  // The tab opens at once (inside the click, so it is not blocked as a popup), then gets the freshly signed URL
  const openFull = async (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    const tab = window.open("", "_blank");
    if (!tab) return;
    tab.opener = null;
    const fresh = await fetchFreshUrl().catch(() => null);
    if (fresh) tab.location.href = fresh;
    else tab.close();
  };

  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      onClick={(event) => void openFull(event)}
      aria-label="فتح صورة الإثبات بحجم كامل في تبويب جديد"
      className={cn(
        "relative block overflow-hidden rounded-lg border border-border bg-neutral-50",
        proofBox,
        focusRing,
      )}
    >
      {/* The URL is signed and expires: no point optimizing or caching it */}
      <Image
        src={url}
        alt="صورة إثبات الدفع"
        fill
        unoptimized
        className="object-contain"
        onError={() => setBroken(true)}
      />
    </a>
  );
}

type PaymentDetailsBodyProps = {
  payment: AdminPayment;
  /** "المبلغ المطلوب" in the queue (the number to match against the account), "المبلغ" in the history. */
  amountLabel: string;
  proof: ProofImageProps & { key: string };
};

/**
 * The payment itself: proof picture, amount and details. Small screens: amount, picture, details. From `md`: the picture
 * on the start side, amount and details beside it. Who reviewed it shows once it is no longer pending.
 */
export function PaymentDetailsBody({ payment, amountLabel, proof: { key, ...proof } }: PaymentDetailsBodyProps) {
  const reviewed = payment.status !== "PENDING";

  return (
    <div className="flex flex-col gap-4 md:grid md:grid-cols-5 md:items-start md:gap-x-6">
      <div className="order-2 md:order-0 md:col-span-2 md:row-span-2">
        <ProofImage key={key} {...proof} />
      </div>

      <div className="order-1 rounded-lg border border-border bg-neutral-50 p-3 md:order-0 md:col-span-3">
        <p className="text-xs text-fg-muted">{amountLabel}</p>
        <p className="text-2xl font-semibold tabular-nums text-fg">{formatSyp(payment.amount_syp)}</p>
        <p className="text-sm tabular-nums text-fg-muted">
          {formatUsd(payment.price_usd)} · سعر الصرف {formatRate(payment.exchange_rate)}
        </p>
      </div>

      <DetailList className="order-3 md:order-0 md:col-span-3">
        <DetailRow label="الباقة">
          {payment.package.name} · {formatDuration(payment.duration_months)}
        </DetailRow>
        <DetailRow label="طريقة الدفع">
          <Badge tone="neutral" icon={createElement(MethodIcon[payment.method])}>
            {methodLabels[payment.method]}
          </Badge>
        </DetailRow>
        <DetailRow label="رقم المرجع">
          {payment.reference ? (
            <CopyValue value={payment.reference} label="نسخ رقم المرجع" />
          ) : (
            <span className="text-fg-muted">—</span>
          )}
        </DetailRow>
        <DetailRow label="أُرسلت">
          <When iso={payment.created_at} />
        </DetailRow>
        {payment.merchant?.email && (
          <DetailRow label="البريد">
            <bdi dir="ltr" className="block truncate">
              {payment.merchant.email}
            </bdi>
          </DetailRow>
        )}
        {reviewed && (
          <>
            {payment.rejection_reason && (
              <DetailRow label="سبب الرفض">{rejectionReasonLabels[payment.rejection_reason]}</DetailRow>
            )}
            <DetailRow label="راجعها">{payment.reviewed_by?.name ?? "—"}</DetailRow>
            <DetailRow label="تاريخ المراجعة">
              {payment.reviewed_at ? <When iso={payment.reviewed_at} /> : "—"}
            </DetailRow>
            {payment.period_starts_at && (
              <DetailRow label="بداية الفترة">
                <When iso={payment.period_starts_at} />
              </DetailRow>
            )}
          </>
        )}
      </DetailList>
    </div>
  );
}
