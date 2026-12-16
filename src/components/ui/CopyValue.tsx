"use client";

import { useEffect, useState } from "react";
import { Check, Copy } from "@phosphor-icons/react/ssr";
import { IconButton } from "./IconButton";
import { toast } from "./Toast";

type CopyValueProps = {
  value: string;
  /** What is being copied, for the button's name ("نسخ رقم المرجع"). */
  label: string;
};

/** A code or number shown left-to-right with a button that copies it (a payment reference, a revealed phone). */
export function CopyValue({ value, label }: CopyValueProps) {
  const [copied, setCopied] = useState(false);

  // "Copied" goes back after 1.5s. The timer is cleared if the button goes first (its dialog closed)
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
    } catch {
      // Clipboard needs a secure page and the user's permission: say so instead of failing silently
      toast.error("تعذّر النسخ", { description: "انسخ الرقم يدوياً." });
    }
  };

  return (
    <span className="inline-flex items-center gap-1">
      <bdi dir="ltr" className="font-mono text-sm tracking-tight">
        {value}
      </bdi>
      <IconButton
        label={copied ? "تم النسخ" : label}
        icon={copied ? <Check className="size-4 text-success" /> : <Copy className="size-4" />}
        size="sm"
        className="-my-1"
        onClick={() => void copy()}
      />
    </span>
  );
}
