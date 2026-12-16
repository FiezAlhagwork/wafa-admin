"use client";

import { useState } from "react";
import { ClipboardText } from "@phosphor-icons/react/ssr";
import {
  Button,
  ByWidth,
  ChipGroup,
  EmptyState,
  Field,
  FilterChip,
  FilterPill,
  ListView,
  Select,
} from "@/components/ui";
import { PageHeader } from "@/components/layout/PageHeader";
import { useAdminUsers } from "@/features/admin-users/hooks";
import type { AuditLogEntry } from "@/lib/api/types";
import { usePermission } from "@/lib/auth/can";
import { useUrlFilters } from "@/lib/hooks/useUrlState";
import { filterOptions, toId, toOptionValue } from "@/lib/options";
import { AuditEntryDialog } from "../components/AuditEntryDialog";
import { AuditLogCards, AuditLogCardsSkeleton, AuditLogTable, AuditLogTableSkeleton } from "../components/AuditLogList";
import { filtersToSearch, hasFilters, noFilters, parseFilters } from "../filters";
import { useAuditLogs } from "../hooks";
import { actionOptions, subjectChips, subjectName } from "../labels";

type AuditLogScreenProps = {
  /** Shows a merchant or customer in place of their page (the dev preview, which has no pages). */
  onOpenSubject?: (href: string) => void;
};

/**
 * Every action taken from the dashboard, newest first, read only. The filters live in the URL, so a merchant's or a
 * customer's page can link straight to their own history.
 */
export function AuditLogScreen({ onOpenSubject }: AuditLogScreenProps) {
  const [filters, change] = useUrlFilters(parseFilters, filtersToSearch);

  const query = useAuditLogs(filters);
  const entries = query.data?.items ?? [];
  const [open, setOpen] = useState<AuditLogEntry | null>(null);

  const filtered = hasFilters(filters);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title="سجل التدقيق" description="كل عملية من لوحة الإدارة، الأحدث أولاً. للاطلاع فقط." />

      <div className="flex flex-col gap-3">
        <ChipGroup label="نوع السجل">
          {subjectChips.map((chip) => (
            <FilterChip
              key={chip.value || "all"}
              active={filters.subjectType === chip.value && filters.subjectId === null}
              // A type chip drops a single record's filter
              onClick={() => change({ ...filters, subjectType: chip.value, subjectId: null })}
            >
              {chip.label}
            </FilterChip>
          ))}
        </ChipGroup>

        <div className="flex flex-wrap items-end gap-3">
          <Field label="العملية" className="w-60 max-w-full">
            <Select
              value={filters.action}
              options={actionOptions}
              onValueChange={(action) => change({ ...filters, action })}
            />
          </Field>
          <AdminFilter value={filters.adminId} onChange={(adminId) => change({ ...filters, adminId })} />
          {filters.subjectType && filters.subjectId !== null && (
            <FilterPill
              size="md"
              removeLabel="إزالة فلتر السجل"
              onRemove={() => change({ ...filters, subjectId: null })}
            >
              {/* The link carries only the number: the first entry gives the name, once it is here */}
              سجل{" "}
              {entries[0]?.subject_label ??
                subjectName({ subject_type: filters.subjectType, subject_id: filters.subjectId, subject_label: null })}
            </FilterPill>
          )}
          {filtered && (
            <Button variant="ghost" onClick={() => change(noFilters)}>
              مسح الفلاتر
            </Button>
          )}
        </div>
      </div>

      <ListView
        query={query}
        items={entries}
        skeleton={<ByWidth cards={<AuditLogCardsSkeleton />} table={<AuditLogTableSkeleton />} />}
        empty={
          <EmptyState
            icon={<ClipboardText />}
            title={filtered ? "لا توجد عمليات بهذه الفلاتر" : "لا توجد عمليات بعد"}
            description={
              filtered ? "غيّر الفلاتر أو امسحها لترى كل العمليات." : "تظهر هنا كل عملية تتم من لوحة الإدارة."
            }
            action={
              filtered && (
                <Button variant="secondary" size="sm" onClick={() => change(noFilters)}>
                  مسح الفلاتر
                </Button>
              )
            }
          />
        }
      >
        <ByWidth
          cards={<AuditLogCards entries={entries} onOpen={setOpen} />}
          table={<AuditLogTable entries={entries} onOpen={setOpen} />}
        />
      </ListView>
      {open && <AuditEntryDialog entry={open} onOpenSubject={onOpenSubject} onClose={() => setOpen(null)} />}
    </div>
  );
}

/**
 * Who did it, from the admin accounts list. That list needs `manage-admin-accounts`: without it (or while it loads)
 * the filter is left out rather than offered empty.
 */
function AdminFilter({ value, onChange }: { value: number | null; onChange: (adminId: number | null) => void }) {
  const canList = usePermission("manage-admin-accounts");
  const admins = useAdminUsers({ enabled: canList });
  if (!canList || !admins.data) return null;

  const options = filterOptions("كل الحسابات", admins.data, "معطّل");
  return (
    <Field label="من قام بها" className="w-56 max-w-full">
      <Select value={toOptionValue(value)} options={options} onValueChange={(next) => onChange(toId(next))} />
    </Field>
  );
}
