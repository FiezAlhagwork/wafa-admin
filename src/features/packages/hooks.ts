"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { merchantsKeys } from "@/features/merchants/keys";
import { paymentsKeys } from "@/features/payments/keys";
import { useInvalidate } from "@/lib/hooks/useInvalidate";
import { packagesKeys } from "./keys";
import { createPackage, listPackages, updatePackage } from "./services";

export function usePackages() {
  return useQuery({ queryKey: packagesKeys.list(), queryFn: listPackages });
}

/**
 * After a change: the packages, and the payments and merchants (they show the package name, and a merchant page
 * its limits). Runs after a failure too, so a package someone else changed shows its real state.
 */
const useRefreshPackages = () => useInvalidate(packagesKeys.all, paymentsKeys.all, merchantsKeys.all);

export function useCreatePackage() {
  const refresh = useRefreshPackages();
  return useMutation({ mutationFn: createPackage, onSettled: refresh });
}

export function useUpdatePackage() {
  const refresh = useRefreshPackages();
  return useMutation({ mutationFn: updatePackage, onSettled: refresh });
}
