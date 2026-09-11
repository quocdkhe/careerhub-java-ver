"use client"

import { useRouter } from "next/navigation"
import {
  MapPinIcon,
  DollarSignIcon,
  BookmarkXIcon,
  AlertCircleIcon,
  RefreshCwIcon,
} from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { getCompanyMark } from "@/utils/company"
import { useLikedJobsQuery, useToggleJobLikeMutation, candidateQueryKeys } from "@/api/candidate.api"
import { useQueryClient } from "@tanstack/react-query"
import type { LikedJob } from "@/types/candidate"

function formatExpiredDate(isoString: string | null): string {
  if (!isoString) return "Không xác định"
  const date = new Date(isoString)
  return date.toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  })
}

function SavedJobCard({
  job,
  onRemove,
  isRemoving,
}: {
  job: LikedJob
  onRemove: (jobId: string, jobTitle: string) => void
  isRemoving: boolean
}) {
  const router = useRouter()

  return (
    <div
      className="group cursor-pointer rounded-xl border bg-card p-5 text-left transition-colors hover:bg-muted/10"
      onClick={() => router.push(`/cong-viec/${job.slug}`)}
    >
      <div className="flex gap-4">
        {/* Company initials */}
        <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted text-sm text-muted-foreground select-none">
          {job.logoUrl ? (
            <span
              aria-label={`${job.companyName} logo`}
              className="size-full bg-contain bg-center bg-no-repeat"
              role="img"
              style={{ backgroundImage: `url("${job.logoUrl}")` }}
            />
          ) : (
            getCompanyMark(job.companyName)
          )}
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-semibold transition-colors group-hover:text-primary">
            {job.title}
          </h3>
          <p className="truncate text-xs text-muted-foreground uppercase font-medium mt-0.5">
            {job.companyName}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <DollarSignIcon className="size-3.5" />
              {job.salary}
            </span>
            <span className="flex items-center gap-1.5">
              <MapPinIcon className="size-3.5" />
              {job.location}
            </span>
          </div>
        </div>
      </div>

      {/* Card Action Buttons */}
      <div className="mt-4 border-t border-border/60 pt-3 flex justify-between items-center">
        <span className="text-xs text-muted-foreground">
          Hết hạn ngày {formatExpiredDate(job.expiredAt)}
        </span>
        <Button
          variant="outline"
          size="sm"
          className="h-8 text-xs font-medium border-border/60 text-muted-foreground hover:text-destructive hover:bg-destructive/5"
          onClick={(e) => {
            e.stopPropagation()
            onRemove(job.id, job.title ?? "")
          }}
          disabled={isRemoving}
        >
          <BookmarkXIcon className="mr-1.5 size-3.5" />
          Xóa lưu
        </Button>
      </div>
    </div>
  )
}

export function SavedJobsTab() {
  const { data, isLoading, isError, refetch } = useLikedJobsQuery()
  const queryClient = useQueryClient()
  const toggleLikeMutation = useToggleJobLikeMutation()

  const savedJobs = data?.data ?? []

  const handleRemoveSaved = (jobId: string, jobTitle: string) => {
    toggleLikeMutation.mutate(jobId, {
      onSuccess: () => {
        toast.success(`Đã xóa "${jobTitle}" khỏi danh sách lưu.`)
        queryClient.invalidateQueries({ queryKey: candidateQueryKeys.likedJobs })
      },
      onError: () => {
        toast.error("Không thể xóa công việc. Vui lòng thử lại.")
      },
    })
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="rounded-xl border bg-card p-5">
            <div className="flex gap-4">
              <Skeleton className="size-12 rounded-lg" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
                <div className="flex gap-4 mt-3">
                  <Skeleton className="h-3 w-32" />
                  <Skeleton className="h-3 w-28" />
                </div>
              </div>
            </div>
            <div className="mt-4 border-t border-border/60 pt-3 flex justify-between items-center">
              <Skeleton className="h-3 w-32" />
              <Skeleton className="h-8 w-24" />
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (isError) {
    return (
      <div className="rounded-xl border border-dashed p-12 text-center space-y-3">
        <AlertCircleIcon className="mx-auto size-8 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">
          Không thể tải danh sách công việc đã lưu. Vui lòng thử lại.
        </p>
        <Button variant="outline" size="sm" onClick={() => refetch()}>
          <RefreshCwIcon className="mr-1.5 size-3.5" />
          Thử lại
        </Button>
      </div>
    )
  }

  if (savedJobs.length === 0) {
    return (
      <div className="rounded-xl border border-dashed p-12 text-center text-sm text-muted-foreground">
        Không tìm thấy công việc đã lưu nào.
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {savedJobs.map((job) => (
        <SavedJobCard
          key={job.id}
          job={job}
          onRemove={handleRemoveSaved}
          isRemoving={toggleLikeMutation.isPending}
        />
      ))}
    </div>
  )
}
