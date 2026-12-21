import type { WaitlistStatus } from "@/lib/api/types";

export const waitlistKeys = {
  all: ["waitlist"] as const,
  /** By status (none: all but the rejected) and a part of the name, the address or the number (`q`, from 2 characters). */
  list: (q: string, status: WaitlistStatus | undefined) => [...waitlistKeys.all, "list", { q, status }] as const,
};
