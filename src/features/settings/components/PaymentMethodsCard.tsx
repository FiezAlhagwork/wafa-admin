"use client";

import { createElement, useState, type ReactNode } from "react";
import { PencilSimple, Wallet } from "@phosphor-icons/react/ssr";
import { Badge, Button, Card, CardHeader, ConfirmDialog, CopyValue, Switch, toast } from "@/components/ui";
import { MethodIcon } from "@/features/payments/components/PaymentParts";
import { toastActionError } from "@/lib/api/action-errors";
import type { AdminPaymentAccount, PaymentMethod } from "@/lib/api/types";
import { cn } from "@/lib/cn";
import { useUpdatePaymentMethod } from "../hooks";
import { methodFields } from "../payment-methods";
import { PaymentMethodForm } from "./PaymentMethodForm";
import { PaymentMethodQr } from "./PaymentMethodQr";

type PaymentMethodsCardProps = {
  methods: AdminPaymentAccount[];
  /** The method being edited here, if any. */
  editing: PaymentMethod | null;
  /** Another card or method is open: one edit at a time on the page. */
  locked: boolean;
  onEdit: (method: PaymentMethod) => void;
  onDone: () => void;
};

/** The ways a merchant can pay from the app, in the order the app shows them. Each is switched and edited on its own. */
export function PaymentMethodsCard({ methods, editing, locked, onEdit, onDone }: PaymentMethodsCardProps) {
  const sorted = [...methods].sort((a, b) => a.sort_order - b.sort_order);
  const activeCount = methods.filter((item) => item.is_active).length;

  return (
    <Card>
      <CardHeader
        title="طرق الدفع"
        description="ما يختاره التاجر عند الدفع في التطبيق، بهذا الترتيب."
        icon={<Wallet />}
        iconTone="amber"
      />
      {sorted.length === 0 ? (
        <p className="px-5 py-6 text-sm text-fg-muted">لا توجد طرق دفع.</p>
      ) : (
        <ul className="flex flex-col gap-3 p-4">
          {sorted.map((account) => (
            <MethodRow
              key={account.key}
              account={account}
              isLastActive={account.is_active && activeCount === 1}
              editing={editing === account.key}
              locked={locked || (editing !== null && editing !== account.key)}
              onEdit={() => onEdit(account.key)}
              onDone={onDone}
            />
          ))}
        </ul>
      )}
    </Card>
  );
}

type MethodRowProps = {
  account: AdminPaymentAccount;
  isLastActive: boolean;
  editing: boolean;
  locked: boolean;
  onEdit: () => void;
  onDone: () => void;
};

function MethodRow({ account, isLastActive, editing, locked, onEdit, onDone }: MethodRowProps) {
  const fields = methodFields[account.key];
  const toggle = useUpdatePaymentMethod();
  const [confirmingOff, setConfirmingOff] = useState(false);
  const canActivate = Boolean(account.account);

  const setActive = (isActive: boolean) => {
    toggle.mutate(
      { method: account.key, is_active: isActive },
      {
        onSuccess: () => {
          toast.success(isActive ? `تم تفعيل ${account.name}` : `تم إيقاف ${account.name}`, {
            description: isActive ? "تظهر الآن للتجار عند الدفع." : "لم تعد تظهر للتجار عند الدفع.",
          });
          setConfirmingOff(false);
        },
        onError: (error) => {
          toastActionError(error);
          setConfirmingOff(false);
        },
      },
    );
  };

  return (
    <li
      className={cn(
        "rounded-xl border border-border",
        !account.is_active && "bg-neutral-50",
        editing && "border-brand/40",
      )}
    >
      <div className="flex flex-wrap items-center gap-3 px-4 py-3">
        <span
          aria-hidden
          className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-surface text-fg ring-1 ring-border [&>svg]:size-5"
        >
          {createElement(MethodIcon[account.key])}
        </span>
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <h3 className="text-sm font-bold text-fg">{account.name}</h3>
          <Badge tone={account.is_active ? "success" : "neutral"} dot>
            {account.is_active ? "فعّالة" : "موقوفة"}
          </Badge>
        </div>
        <div className="flex items-center gap-3">
          {!editing && (
            <Button
              variant="primary"
              size="sm"
              icon={<PencilSimple className="size-4" />}
              disabled={locked}
              onClick={onEdit}
              aria-label={`تعديل ${account.name}`}
            >
              تعديل
            </Button>
          )}
          <Switch
            checked={account.is_active}
            loading={toggle.isPending}
            disabled={!account.is_active && !canActivate}
            label={account.is_active ? `إيقاف ${account.name}` : `تفعيل ${account.name}`}
            onCheckedChange={(next) => (next ? setActive(true) : setConfirmingOff(true))}
          />
        </div>
        {!account.is_active && !canActivate && (
          <p className="basis-full text-xs text-fg-muted">أضف {fields.accountLabel} أولاً لتتمكن من تفعيلها.</p>
        )}
      </div>

      {editing ? (
        <PaymentMethodForm account={account} onDone={onDone} />
      ) : (
        <div className="flex flex-col gap-4 border-t border-divider px-4 py-3 sm:flex-row sm:items-start">
          <dl className="flex min-w-0 flex-1 flex-col gap-2.5 text-sm">
            <Detail label={fields.accountLabel}>
              {account.account ? <CopyValue value={account.account} label={`نسخ ${fields.accountLabel}`} /> : null}
            </Detail>
            {fields.recipient && <Detail label="اسم المستلم">{account.recipient_name}</Detail>}
            <Detail label="ملاحظة للتاجر">
              {account.note && <span className="whitespace-pre-line break-words">{account.note}</span>}
            </Detail>
          </dl>
          {fields.qr && <PaymentMethodQr account={account} />}
        </div>
      )}

      <ConfirmDialog
        open={confirmingOff}
        onOpenChange={setConfirmingOff}
        tone="danger"
        title={`إيقاف ${account.name}؟`}
        description={
          isLastActive
            ? "هذه آخر طريقة دفع فعّالة: لن يتمكن أي تاجر من الدفع حتى تفعّل طريقة أخرى."
            : "لن تظهر للتجار عند الدفع. الدفعات المرسلة بها تبقى كما هي."
        }
        confirmLabel="إيقاف"
        loading={toggle.isPending}
        onConfirm={() => setActive(false)}
      />
    </li>
  );
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-3">
      <dt className="shrink-0 text-fg-muted sm:w-28">{label}</dt>
      <dd className="min-w-0 font-medium text-fg">
        {children || <span className="font-normal text-fg-muted">غير محدد</span>}
      </dd>
    </div>
  );
}
