import { api } from "@/lib/api/client";
import { getCursorPage } from "@/lib/api/cursor";
import type { AddWaitlistBody, ReviewWaitlistBody, WaitlistEntry, WaitlistStatus } from "@/lib/api/types";
import { searchTerm } from "@/lib/search";

/**
 * GET /admin/waitlist: the shops waiting for the launch, newest first. Without `status` every entry but the rejected
 * ones. `q` is a number (any form) or a part of the owner's or the shop's name or of the address, sent from 2
 * characters. `total` counts the entries that aren't rejected, whatever the filter.
 */
export function listWaitlist(q: string, status: WaitlistStatus | undefined, cursor?: string) {
  return getCursorPage("/admin/waitlist", { q: searchTerm(q), status, cursor });
}

/**
 * POST /admin/waitlist: a shop added after a call or a visit. A number already on the list, rejected ones included,
 * is `422 phone: taken`.
 */
export async function addWaitlistEntry(body: AddWaitlistBody): Promise<WaitlistEntry> {
  const { data } = await api.post<{ data: WaitlistEntry }>("/admin/waitlist", body);
  return data.data;
}

/**
 * PATCH /admin/waitlist/{id}: verified, rejected (a reason is required) or back to new. Each change goes to the audit
 * log (`waitlist.verified`, `waitlist.rejected`, `waitlist.reopened`).
 */
export async function reviewWaitlistEntry({ id, ...body }: ReviewWaitlistBody & { id: number }): Promise<WaitlistEntry> {
  const { data } = await api.patch<{ data: WaitlistEntry }>(`/admin/waitlist/${id}`, body);
  return data.data;
}
