"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { merchantsKeys } from "@/features/merchants/keys";
import { overviewKeys } from "@/features/overview/keys";
import type { AdminCustomer } from "@/lib/api/types";
import { useInfiniteList } from "@/lib/hooks/useInfiniteList";
import { useInvalidate } from "@/lib/hooks/useInvalidate";
import { searchTerm } from "@/lib/search";
import { customersKeys } from "./keys";
import {
  cancelStamp,
  findCustomer,
  getCardCycle,
  getCustomer,
  listCustomers,
  revealCustomerPhone,
  updateCustomerBirthdate,
} from "./services";

/** Runs only for a searched phone (`null` before the first search): no request while typing. */
export function useCustomerSearch(phone: string | null) {
  return useQuery({
    queryKey: customersKeys.search(phone ?? ""),
    queryFn: () => findCustomer(phone ?? ""),
    enabled: phone !== null,
    // The key holds the full number: dropped as soon as the search screen is gone
    gcTime: 0,
  });
}

/** The full list, for `browse-customers` only: `enabled: false` for the other roles (the server answers 403). */
export function useCustomers(q: string, { enabled }: { enabled: boolean }) {
  // A one-letter search is not sent: it shares the key of the full list
  const text = searchTerm(q) ?? "";
  return useInfiniteList({
    queryKey: customersKeys.list(text),
    queryFn: (cursor) => listCustomers(text, cursor),
    enabled,
  });
}

export function useCustomer(id: number) {
  return useQuery({ queryKey: customersKeys.detail(id), queryFn: () => getCustomer(id) });
}

export function useCardCycle(id: number) {
  return useQuery({ queryKey: customersKeys.cycle(id), queryFn: () => getCardCycle(id) });
}

export function useUpdateCustomerBirthdate() {
  const queryClient = useQueryClient();
  const refresh = useInvalidate(customersKeys.all);
  return useMutation({
    mutationFn: updateCustomerBirthdate,
    // The server answers with the whole customer: shown at once, then everything about customers is refetched
    onSuccess: (customer: AdminCustomer) => queryClient.setQueryData(customersKeys.detail(customer.id), customer),
    onSettled: refresh,
  });
}

/**
 * The full number lives only in the component that asked for it. `gcTime: 0` drops the mutation (and the number in
 * its result) from TanStack's cache as soon as that component is gone, so leaving the page forgets it.
 */
export function useRevealCustomerPhone() {
  return useMutation({ mutationFn: revealCustomerPhone, gcTime: 0 });
}

/**
 * After cancelling a stamp: the cycle and the customer, the merchant's stamp counts, and the home page. Also after a
 * failure: REWARD_ALREADY_REDEEMED means the gift was given out meanwhile, so the cycle is refetched.
 */
export function useCancelStamp() {
  const refresh = useInvalidate(customersKeys.all, merchantsKeys.all, overviewKeys.all);
  return useMutation({ mutationFn: cancelStamp, onSettled: refresh });
}
