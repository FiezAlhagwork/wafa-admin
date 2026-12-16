"use client";

import { useInfiniteList } from "@/lib/hooks/useInfiniteList";
import type { AuditFilters } from "./filters";
import { auditKeys } from "./keys";
import { listAuditLogs } from "./services";

/** Read only: nothing in the dashboard writes to it, every other action adds to it on the server. */
export function useAuditLogs(filters: AuditFilters) {
  return useInfiniteList({
    queryKey: auditKeys.list(filters),
    queryFn: (cursor) => listAuditLogs(filters, cursor),
    // Other admins keep adding to it: coming back to the screen shows the newest
    staleTime: 0,
  });
}
