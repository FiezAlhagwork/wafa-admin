import { Skeleton } from "@/components/ui";

/** Three placeholder rows while a home-page list loads. */
export function RowsSkeleton() {
  return (
    <div aria-hidden className="flex flex-col gap-4 p-5">
      {Array.from({ length: 3 }, (_, index) => (
        <div key={index} className="flex items-center gap-3">
          <Skeleton className="size-9 rounded-xl" />
          <Skeleton className="h-4 flex-1" />
          <Skeleton className="h-4 w-16" />
        </div>
      ))}
    </div>
  );
}
