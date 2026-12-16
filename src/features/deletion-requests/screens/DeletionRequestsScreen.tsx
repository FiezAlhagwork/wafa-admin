"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { Sparkle, UserMinus } from "@phosphor-icons/react/ssr";
import {
  Button,
  ByWidth,
  ChipGroup,
  EmptyState,
  FilterChip,
  FilterFlag,
  ListView,
  Tabs,
  type OpenTarget,
} from "@/components/ui";
import { PageHeader } from "@/components/layout/PageHeader";
import type { DeletionRequest } from "@/lib/api/types";
import { usePermission } from "@/lib/auth/can";
import { useUrlFilters } from "@/lib/hooks/useUrlState";
import {
  DeletionRequestCards,
  DeletionRequestCardsSkeleton,
  DeletionRequestsTable,
  DeletionRequestsTableSkeleton,
} from "../components/DeletionRequestsList";
import { filtersToSearch, noFilters, parseFilters } from "../filters";
import { useDeletionRequests } from "../hooks";
import { emptyStates, statusTabs, subjectChips, subjectName } from "../labels";

const CancelDeletionDialog = dynamic(() => import("../components/DeletionDialogs").then((m) => m.CancelDeletionDialog));

type DeletionRequestsScreenProps = {
  /** Shows the account in place of its page (the dev preview, which has no pages). */
  onOpen?: (request: DeletionRequest) => void;
};

/**
 * Account deletion requests, newest first: customers who deleted themselves, and merchants who asked to leave (30 days
 * to change their mind, which an admin can cancel). The filters live in the URL, so a view can be saved and shared
 * (the home page links to the new ones and to the merchants waiting).
 */
export function DeletionRequestsScreen({ onOpen }: DeletionRequestsScreenProps) {
  const [filters, change] = useUrlFilters(parseFilters, filtersToSearch);
  const canCancel = usePermission("execute-deletion-requests");

  const [cancelling, setCancelling] = useState<DeletionRequest | null>(null);
  const query = useDeletionRequests(filters);
  const requests = query.data?.items ?? [];

  const open = (request: DeletionRequest): OpenTarget => ({
    href: `/admin/${request.subject_type === "merchant" ? "merchants" : "customers"}/${request.subject_id}`,
    onNavigate: onOpen && (() => onOpen(request)),
  });
  const listProps = { requests, open, onCancel: canCancel ? setCancelling : undefined };

  const empty = emptyStates[filters.status];

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="طلبات الحذف"
        description="الأحدث أولاً. حذف التاجر ينتظر 30 يوماً يمكن إلغاؤه خلالها، وحذف الزبون فوري."
      />
      <Tabs
        label="حالة الطلبات"
        value={filters.status}
        onValueChange={(status) => change({ ...filters, status })}
        items={statusTabs}
      />
      <ChipGroup label="نوع الحساب">
        {subjectChips.map((chip) => (
          <FilterChip
            key={chip.value || "all"}
            active={filters.subject === chip.value}
            onClick={() => change({ ...filters, subject: chip.value })}
          >
            {chip.label}
          </FilterChip>
        ))}
        <FilterFlag
          size="sm"
          active={filters.isNew}
          icon={<Sparkle className="size-4" />}
          className="rounded-full"
          onClick={() => change({ ...filters, isNew: !filters.isNew })}
        >
          جديدة · آخر 7 أيام
        </FilterFlag>
      </ChipGroup>
      <ListView
        query={query}
        items={requests}
        skeleton={<ByWidth cards={<DeletionRequestCardsSkeleton />} table={<DeletionRequestsTableSkeleton />} />}
        empty={
          filters.isNew ? (
            <EmptyState
              icon={<UserMinus />}
              title="لا توجد طلبات جديدة بهذه الفلاتر"
              description="لم يصل طلب بهذه الفلاتر خلال آخر 7 أيام."
              action={
                <Button variant="secondary" size="sm" onClick={() => change(noFilters)}>
                  مسح الفلاتر
                </Button>
              }
            />
          ) : (
            <EmptyState icon={<UserMinus />} title={empty.title} description={empty.description} />
          )
        }
      >
        <ByWidth cards={<DeletionRequestCards {...listProps} />} table={<DeletionRequestsTable {...listProps} />} />
      </ListView>
      {cancelling && (
        <CancelDeletionDialog
          requestId={cancelling.id}
          name={subjectName(cancelling)}
          onClose={() => setCancelling(null)}
        />
      )}
    </div>
  );
}
