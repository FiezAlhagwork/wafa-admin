"use client";

import { CaretRight } from "@phosphor-icons/react/ssr";
import { CardList, CardListSkeleton, LinkCard, Skeleton } from "@/components/ui";
import type { AdminUser } from "@/lib/api/types";
import { AdminUserIdentity, AdminUserStatus, LastLogin, RoleBadge } from "./AdminUserParts";

// The small-screen layout of the same list the table shows from `lg`. The whole card is the button (same as payments).

type AdminUserCardsProps = {
  users: AdminUser[];
  /** The signed-in account. */
  selfId: number;
  onOpen: (user: AdminUser) => void;
};

export function AdminUserCards({ users, selfId, onOpen }: AdminUserCardsProps) {
  return (
    <CardList>
      {users.map((user) => (
        <LinkCard
          key={user.id}
          label={`تعديل حساب ${user.name}`}
          onClick={() => onOpen(user)}
          contentClassName="flex flex-col gap-3 p-4"
        >
          <div className="flex items-start justify-between gap-3">
            <AdminUserIdentity user={user} isSelf={user.id === selfId} />
            <AdminUserStatus user={user} className="shrink-0" />
          </div>

          <RoleBadge user={user} className="self-start" />

          <div className="flex items-center justify-between gap-3 border-t border-divider pt-3">
            <span className="flex flex-wrap items-baseline gap-x-2 text-sm">
              <span className="text-xs text-fg-muted">آخر دخول</span>
              <LastLogin user={user} />
            </span>
            <span className="flex shrink-0 items-center gap-1 text-sm font-medium text-brand">
              تعديل
              <CaretRight aria-hidden className="size-4 rtl:-scale-x-100" />
            </span>
          </div>
        </LinkCard>
      ))}
    </CardList>
  );
}

export function AdminUserCardsSkeleton() {
  return (
    <CardListSkeleton className="flex flex-col gap-3 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-44" />
        </div>
        <Skeleton className="h-6 w-16 rounded-full" />
      </div>
      <Skeleton className="h-6 w-20 rounded-full" />
      <div className="flex items-center justify-between gap-3 border-t border-divider pt-3">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-4 w-12" />
      </div>
    </CardListSkeleton>
  );
}
