import type { DeletionRequest } from "@/lib/api/types";
import { oneOf, toSearch } from "@/lib/url";

export type StatusFilter = DeletionRequest["status"] | "";
export type SubjectFilter = DeletionRequest["subject_type"] | "";
export type DeletionFilters = {
  status: StatusFilter;
  subject: SubjectFilter;
  /** Asked in the last 7 days, any status: the same count as the home page's "new deletion requests". */
  isNew: boolean;
};

export const noFilters: DeletionFilters = { status: "", subject: "", isNew: false };

const statuses: DeletionRequest["status"][] = ["pending", "executed", "cancelled"];
const subjects: DeletionRequest["subject_type"][] = ["merchant", "customer"];

/** `?status=pending&type=merchant&new=1`; anything unknown falls back to "all". */
export function parseFilters(params: URLSearchParams): DeletionFilters {
  return {
    status: oneOf(statuses, params.get("status")),
    subject: oneOf(subjects, params.get("type")),
    isNew: params.get("new") === "1",
  };
}

export const filtersToSearch = ({ status, subject, isNew }: DeletionFilters) =>
  toSearch({ status, type: subject, new: isNew });
