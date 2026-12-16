export const waitlistKeys = {
  all: ["waitlist"] as const,
  /** By a part of the name or the number (`q`, sent from 2 characters). */
  list: (q: string) => [...waitlistKeys.all, "list", { q }] as const,
};
