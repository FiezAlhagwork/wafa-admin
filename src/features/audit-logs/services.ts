import { getCursorPage } from "@/lib/api/cursor";
import type { AuditFilters } from "./filters";

/** GET /admin/audit-logs: newest first, by cursor. `subject_id` is only sent with its `subject_type` (422 otherwise). */
export function listAuditLogs(filters: AuditFilters, cursor?: string) {
  return getCursorPage("/admin/audit-logs", {
    action: filters.action || undefined,
    admin_user_id: filters.adminId ?? undefined,
    subject_type: filters.subjectType || undefined,
    subject_id: filters.subjectType ? (filters.subjectId ?? undefined) : undefined,
    cursor,
  });
}
