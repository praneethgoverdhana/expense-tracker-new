import { cn } from "@/lib/utils";

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {}

export function Skeleton({ className, ...props }: SkeletonProps) {
  return (
    <div
      className={cn("animate-pulse rounded-md bg-black/10", className)}
      {...props}
    />
  );
}

/**
 * Card Skeleton - for loading cards
 */
export function CardSkeleton() {
  return (
    <div className="rounded-lg border-2 border-black p-6">
      <Skeleton className="mb-2 h-4 w-24" />
      <Skeleton className="h-8 w-32" />
    </div>
  );
}

/**
 * Table Skeleton - for loading tables
 */
export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-3">
      <Skeleton className="h-10 w-full" />
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="h-16 w-full" />
      ))}
    </div>
  );
}

/**
 * Chart Skeleton - for loading charts
 */
export function ChartSkeleton() {
  return (
    <div className="rounded-lg border-2 border-black p-6">
      <Skeleton className="mb-4 h-6 w-32" />
      <Skeleton className="h-64 w-full" />
    </div>
  );
}

/**
 * Page Skeleton - for loading full pages
 */
export function PageSkeleton() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <Skeleton className="h-10 w-48" />

      {/* Metric Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
      </div>

      {/* Main Content */}
      <div className="grid gap-6 lg:grid-cols-2">
        <ChartSkeleton />
        <ChartSkeleton />
      </div>

      {/* Table */}
      <TableSkeleton />
    </div>
  );
}
