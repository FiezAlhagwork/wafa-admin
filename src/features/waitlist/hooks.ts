"use client";

import { useMutation } from "@tanstack/react-query";
import { auditKeys } from "@/features/audit-logs/keys";
import type { WaitlistStatus } from "@/lib/api/types";
import { useInfiniteList } from "@/lib/hooks/useInfiniteList";
import { useInvalidate } from "@/lib/hooks/useInvalidate";
import { searchTerm } from "@/lib/search";
import { waitlistKeys } from "./keys";
import { addWaitlistEntry, listWaitlist, reviewWaitlistEntry } from "./services";

export function useWaitlist(q: string, status: WaitlistStatus | undefined) {
  // A one-letter search is not sent: it shares the key of the full list
  const text = searchTerm(q) ?? "";
  return useInfiniteList({
    queryKey: waitlistKeys.list(text, status),
    queryFn: (cursor) => listWaitlist(text, status, cursor),
  });
}

/** After adding: the lists and their total, and the audit log (the server writes `waitlist.added`). */
export function useAddWaitlistEntry() {
  const refresh = useInvalidate(waitlistKeys.all, auditKeys.all);
  return useMutation({ mutationFn: addWaitlistEntry, onSettled: refresh });
}

/**
 * After a review: every status tab and the total (a rejected entry leaves both), and the audit log. Run after a
 * failure too, so an entry someone else changed first shows its real state.
 */
export function useReviewWaitlistEntry() {
  const refresh = useInvalidate(waitlistKeys.all, auditKeys.all);
  return useMutation({ mutationFn: reviewWaitlistEntry, onSettled: refresh });
}
