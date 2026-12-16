import type { AuditAction, AuditSubjectType } from "@/lib/api/types";
import { oneOf, positiveId, toSearch } from "@/lib/url";
import { isAuditAction } from "./labels";

export type SubjectFilter = AuditSubjectType | "";

export type AuditFilters = {
  /** One of the recorded actions; "" = all. */
  action: AuditAction | "";
  adminId: number | null;
  subjectType: SubjectFilter;
  /** Only with a subject type (the server answers 422 otherwise). */
  subjectId: number | null;
};

export const subjectTypes: AuditSubjectType[] = ["merchant", "customer", "payment", "stamp", "card", "package", "admin", "waitlist_entry"];

/** `?action=merchant.suspended&admin=1&subject_type=merchant&subject_id=13`; anything unknown falls back to "all". */
export function parseFilters(params: URLSearchParams): AuditFilters {
  const action = params.get("action") ?? "";
  const subjectType = oneOf(subjectTypes, params.get("subject_type"));
  return {
    // Only a recorded action: the server answers 422 to anything else
    action: isAuditAction(action) ? action : "",
    adminId: positiveId(params.get("admin")),
    subjectType,
    subjectId: subjectType ? positiveId(params.get("subject_id")) : null,
  };
}

export const filtersToSearch = ({ action, adminId, subjectType, subjectId }: AuditFilters) =>
  toSearch({ action, admin: adminId, subject_type: subjectType, subject_id: subjectType ? subjectId : null });

export const hasFilters = (filters: AuditFilters) =>
  !!filters.action || filters.adminId !== null || !!filters.subjectType || filters.subjectId !== null;

export const noFilters: AuditFilters = { action: "", adminId: null, subjectType: "", subjectId: null };
