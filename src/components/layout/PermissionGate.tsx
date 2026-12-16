"use client";

import { Suspense, type ReactNode } from "react";
import { LockKey } from "@phosphor-icons/react/ssr";
import { Card, EmptyState } from "@/components/ui";
import { Can } from "@/lib/auth/can";
import type { AdminPermission } from "@/lib/api/types";

/**
 * Wraps a whole screen. Without the permission the user sees a message instead of the screen, even if they
 * typed the URL by hand. Display only: the server checks every request anyway. The screen sits in a Suspense
 * boundary, so a screen that reads its filters from the URL (`useSearchParams`) needs nothing more in its page.
 */
export function PermissionGate({ permission, children }: { permission: AdminPermission; children: ReactNode }) {
  return (
    <Can
      permission={permission}
      fallback={
        <Card>
          <EmptyState
            icon={<LockKey />}
            title="ليس لديك صلاحية لهذه الصفحة"
            description="دورك الحالي لا يتيح فتح هذه الصفحة. إذا كنت تحتاجها، تواصل مع مدير المنصة."
          />
        </Card>
      }
    >
      <Suspense>{children}</Suspense>
    </Can>
  );
}
