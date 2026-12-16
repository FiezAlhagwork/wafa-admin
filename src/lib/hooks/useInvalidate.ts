"use client";

import { useQueryClient, type QueryKey } from "@tanstack/react-query";

/**
 * Refetches every query under these keys. Used as a mutation's `onSettled`, so it runs after a failure too: a 409
 * means someone else changed the item first, and the screen must show its real state.
 */
export function useInvalidate(...keys: QueryKey[]) {
  const queryClient = useQueryClient();
  return () => {
    for (const queryKey of keys) void queryClient.invalidateQueries({ queryKey });
  };
}
