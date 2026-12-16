import { api } from "@/lib/api/client";
import { getCursorPage } from "@/lib/api/cursor";
import type { AddWaitlistBody, WaitlistEntry } from "@/lib/api/types";
import { searchTerm } from "@/lib/search";

/**
 * GET /admin/waitlist: the shops waiting for the launch, newest first, with the total. `q` is a number (any form) or a
 * part of the owner's or the shop's name, sent from 2 characters.
 */
export function listWaitlist(q: string, cursor?: string) {
  return getCursorPage("/admin/waitlist", { q: searchTerm(q), cursor });
}

/** POST /admin/waitlist: a shop added after a call or a visit. A number already on the list is `422 phone: taken`. */
export async function addWaitlistEntry(body: AddWaitlistBody): Promise<WaitlistEntry> {
  const { data } = await api.post<{ data: WaitlistEntry }>("/admin/waitlist", body);
  return data.data;
}
