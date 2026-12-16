"use client";

import { useMutation } from "@tanstack/react-query";
import { auditKeys } from "@/features/audit-logs/keys";
import { useInfiniteList } from "@/lib/hooks/useInfiniteList";
import { useInvalidate } from "@/lib/hooks/useInvalidate";
import { searchTerm } from "@/lib/search";
import { waitlistKeys } from "./keys";
import { addWaitlistEntry, listWaitlist } from "./services";

export function useWaitlist(q: string) {
  // A one-letter search is not sent: it shares the key of the full list
  const text = searchTerm(q) ?? "";
  return useInfiniteList({
    queryKey: waitlistKeys.list(text),
    queryFn: (cursor) => listWaitlist(text, cursor),
  });
}

/** After adding: the list and its total, and the audit log (the server writes `waitlist.added`). */
export function useAddWaitlistEntry() {
  const refresh = useInvalidate(waitlistKeys.all, auditKeys.all);
  return useMutation({ mutationFn: addWaitlistEntry, onSettled: refresh });
}
