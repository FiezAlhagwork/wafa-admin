"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

/**
 * A screen's filters, kept in the URL so a view can be saved and shared. `parse` turns the URL into filters (anything
 * unknown falls back to the default) and `toSearch` turns them back. A change replaces the history entry and keeps the
 * scroll position.
 */
export function useUrlFilters<T>(parse: (params: URLSearchParams) => T, toSearch: (filters: T) => string) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const filters = parse(searchParams);
  const setFilters = (next: T) => router.replace(`${pathname}${toSearch(next)}`, { scroll: false });

  return [filters, setFilters] as const;
}

/** One URL parameter (for example `?q=`), keeping the others. An empty value drops it from the URL. */
export function useUrlParam(name: string) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const value = searchParams.get(name) ?? "";
  const setValue = (next: string) => {
    const params = new URLSearchParams(searchParams);
    if (next) params.set(name, next);
    else params.delete(name);
    const search = params.toString();
    router.replace(search ? `${pathname}?${search}` : pathname, { scroll: false });
  };

  return [value, setValue] as const;
}
