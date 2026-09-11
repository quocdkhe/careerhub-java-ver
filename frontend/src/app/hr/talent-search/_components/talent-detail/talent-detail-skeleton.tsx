"use client"

import { Skeleton } from "@/components/ui/skeleton"

export function TalentDetailSkeleton() {
  return (
    <div className="flex h-full gap-6">
      <div className="flex-1 space-y-6">
        {[0, 1, 2].map((index) => (
          <div key={index} className="space-y-3">
            <Skeleton className="h-3 w-32 rounded" />
            <Skeleton className="h-28 w-full" />
          </div>
        ))}
      </div>
      <div className="flex-1 space-y-3">
        <Skeleton className="h-3 w-24 rounded" />
        <Skeleton className="h-full min-h-96 w-full" />
      </div>
    </div>
  )
}
