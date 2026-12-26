import { cn } from "@/lib/utils";

function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("animate-pulse rounded-xl bg-slate-200 motion-reduce:animate-none", className)}
    />
  );
}

function SkeletonWrapper({ children }: { children: React.ReactNode }) {
  return (
    <div role="status" aria-busy="true" aria-label="Memuat halaman" className="space-y-4">
      <span className="sr-only">Memuat halaman...</span>
      {children}
    </div>
  );
}

export function PageSkeleton() {
  return (
    <SkeletonWrapper>
      <div className="flex items-center justify-between gap-3">
        <Skeleton className="h-7 w-40 rounded-lg" />
        <Skeleton className="h-10 w-24 rounded-2xl bg-teal-100" />
      </div>

      <Skeleton className="h-11 w-full rounded-2xl bg-surface border border-teal-100" />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="space-y-2.5 rounded-[30px] border border-teal-100 bg-surface px-4 py-2.5 shadow-sm"
          >
            <div className="flex items-center justify-between gap-2">
              <Skeleton className="h-5 w-20 rounded-full bg-teal-50" />
              <div className="flex gap-1.5">
                <Skeleton className="h-6 w-12 rounded-lg" />
                <Skeleton className="h-6 w-14 rounded-lg" />
              </div>
            </div>
            <Skeleton className="h-4 w-3/4 rounded-md" />
            <div className="space-y-2 pt-1">
              <Skeleton className="h-3 w-full rounded-md bg-slate-100" />
              <Skeleton className="h-3 w-5/6 rounded-md bg-slate-100" />
              <Skeleton className="h-3 w-2/3 rounded-md bg-slate-100" />
            </div>
          </div>
        ))}
      </div>
    </SkeletonWrapper>
  );
}

export function RecapSkeleton() {
  return (
    <SkeletonWrapper>
      <Skeleton className="h-7 w-44 rounded-lg" />

      <div className="space-y-2">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="flex items-center justify-between rounded-2xl border border-teal-100 bg-surface px-4 py-2.5 shadow-sm"
          >
            <Skeleton className="h-4 w-28 rounded-md bg-slate-100" />
            <Skeleton className="h-5 w-32 rounded-md bg-teal-50" />
          </div>
        ))}
      </div>

      <Skeleton className="h-4 w-32 rounded-md bg-slate-100" />

      <div className="grid grid-cols-3 gap-2">
        {Array.from({ length: 3 }).map((_, index) => (
          <Skeleton key={index} className="h-11 rounded-2xl bg-teal-50" />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {Array.from({ length: 2 }).map((_, index) => (
          <div
            key={index}
            className="space-y-3 rounded-[30px] border border-teal-100 bg-surface px-4 py-3 shadow-sm"
          >
            <Skeleton className="h-4 w-32 rounded-md" />
            <Skeleton className="h-52 w-full rounded-2xl bg-slate-100" />
          </div>
        ))}
      </div>
    </SkeletonWrapper>
  );
}

export function AttendanceSkeleton() {
  return (
    <SkeletonWrapper>
      <Skeleton className="h-7 w-40 rounded-lg" />

      <div className="grid grid-cols-3 gap-2">
        <Skeleton className="h-9 rounded-full bg-teal-100" />
        <Skeleton className="h-9 rounded-full bg-surface" />
        <Skeleton className="h-9 rounded-full bg-surface" />
      </div>

      <Skeleton className="h-11 w-full rounded-2xl bg-surface border border-teal-100" />

      <div className="grid grid-cols-2 gap-2">
        <Skeleton className="h-9 rounded-full bg-teal-50" />
        <Skeleton className="h-9 rounded-full bg-surface" />
      </div>

      <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="space-y-2 rounded-2xl border border-teal-100 bg-surface px-4 py-2 shadow-sm"
          >
            <div className="flex items-center gap-2.5">
              <Skeleton className="size-8 rounded-full bg-teal-50" />
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-4 w-2/3 rounded-md" />
                <Skeleton className="h-3 w-1/3 rounded-md bg-slate-100" />
              </div>
            </div>
            <Skeleton className="h-3 w-1/2 rounded-md bg-slate-100" />
          </div>
        ))}
      </div>
    </SkeletonWrapper>
  );
}

export function TimelineSkeleton() {
  return (
    <SkeletonWrapper>
      <div className="flex items-center justify-between gap-3">
        <Skeleton className="h-7 w-44 rounded-lg" />
        <Skeleton className="h-10 w-24 rounded-2xl bg-teal-100" />
      </div>

      <div className="relative ml-[7px] space-y-3 pl-6 before:absolute before:bottom-0 before:left-0 before:top-0 before:w-0.5 before:bg-teal-100">
        {Array.from({ length: 5 }).map((_, index) => (
          <div key={index} className="relative">
            <Skeleton className="absolute -left-[31px] top-6 size-4 rounded-full bg-teal-100" />
            <div className="space-y-1.5 rounded-2xl border border-teal-100 bg-surface px-3 py-2 shadow-sm">
              <Skeleton className="h-3 w-48 rounded-md bg-teal-50" />
              <Skeleton className="h-4 w-3/4 rounded-md" />
            </div>
          </div>
        ))}
      </div>
    </SkeletonWrapper>
  );
}
