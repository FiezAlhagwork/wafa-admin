import type { DeletionRequest } from "@/lib/api/types";

export type StatusFilter = DeletionRequest["status"] | "";
export type SubjectFilter = DeletionRequest["subject_type"] | "";
export type DeletionFilters = {
  status: StatusFilter;
  subject: SubjectFilter;
  /** Asked in the last 7 days, any status: the same count as the home page's "new deletion requests". */
  isNew: boolean;
};

export const noFilters: DeletionFilters = { status: "", subject: "", isNew: false };

const statuses: StatusFilter[] = ["pending", "executed", "cancelled"];
const subjects: SubjectFilter[] = ["merchant", "customer"];

/** `?status=pending&type=merchant&new=1`; anything unknown falls back to "all". */
export function parseFilters(params: URLSearchParams): DeletionFilters {
  const status = params.get("status") ?? "";
  const subject = params.get("type") ?? "";
  return {
    status: statuses.includes(status as StatusFilter) ? (status as StatusFilter) : "",
    subject: subjects.includes(subject as SubjectFilter) ? (subject as SubjectFilter) : "",
    isNew: params.get("new") === "1",
  };
}

export function filtersToSearch({ status, subject, isNew }: DeletionFilters): string {
  const params = new URLSearchParams();
  if (status) params.set("status", status);
  if (subject) params.set("type", subject);
  if (isNew) params.set("new", "1");
  const search = params.toString();
  return search ? `?${search}` : "";
}
