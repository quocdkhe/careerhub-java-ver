"use client"

import { useState } from "react"
import { AlertCircleIcon, RefreshCwIcon } from "lucide-react"
import { toast } from "sonner"
import { useQueryClient } from "@tanstack/react-query"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  jobApplicationQueryKeys,
  useMyApplicationsQuery,
  useWithdrawApplicationMutation,
} from "@/api/job-application.api"
import type { ApplicationStatusValue } from "@/types/candidate"
import { JobApplicationCard } from "./job-application-card"
import {
  APPLICATION_STATUS_STYLES,
  PENDING_STATUS_STYLE,
} from "./application-status-styles"

/** Sentinel lọc theo "chưa xử lý" — status thật của Application là null, không có
 * giá trị enum tương ứng. */
const PENDING_FILTER = "Pending" as const

type FilterValue = "all" | typeof PENDING_FILTER | ApplicationStatusValue;

const filterOptions: {
  label: string
  value: FilterValue
  badgeClass?: string
  activeClass?: string
}[] = [
  { label: "Tất cả", value: "all" },
  { value: PENDING_FILTER, ...PENDING_STATUS_STYLE },
  { value: "ReceivedCV", ...APPLICATION_STATUS_STYLES.ReceivedCV },
  { value: "Interview", ...APPLICATION_STATUS_STYLES.Interview },
  { value: "Offer", ...APPLICATION_STATUS_STYLES.Offer },
  { value: "Hired", ...APPLICATION_STATUS_STYLES.Hired },
  { value: "Failed", ...APPLICATION_STATUS_STYLES.Failed },
]

type WithdrawTarget = { id: string; title: string };

export function AppliedJobsTab() {
  const [filter, setFilter] = useState<FilterValue>("all")
  const [appToWithdraw, setAppToWithdraw] = useState<WithdrawTarget | null>(null)
  const [withdrawingId, setWithdrawingId] = useState<string | null>(null)
  const { data, isLoading, isError, refetch } = useMyApplicationsQuery()
  const withdrawMutation = useWithdrawApplicationMutation()
  const queryClient = useQueryClient()

  const applications = data?.data ?? []

  const handleConfirmWithdraw = () => {
    if (!appToWithdraw) return
    const { id: targetId, title: targetTitle } = appToWithdraw
    setWithdrawingId(targetId)
    setAppToWithdraw(null)

    withdrawMutation.mutate(targetId, {
      onSuccess: (response) => {
        toast.success(
          response.message || `Đã rút đơn ứng tuyển "${targetTitle}" thành công.`
        )
        queryClient.invalidateQueries({
          queryKey: jobApplicationQueryKeys.myApplications,
        })
        // Prefix of candidateQueryKeys.applicationStatus(jobId) — the job detail
        // page must stop showing "đã ứng tuyển" for this job.
        queryClient.invalidateQueries({ queryKey: ["candidate", "applications"] })
      },
      onError: (error) => {
        const message =
          error.response?.data?.message ||
          "Rút đơn ứng tuyển thất bại. Vui lòng thử lại."
        toast.error(message)
      },
      onSettled: () => setWithdrawingId(null),
    })
  }

  const filteredApplications = applications.filter((app) => {
    if (filter === "all") return true
    if (filter === PENDING_FILTER) return app.status === null
    return app.status === filter
  })

  if (isLoading) {
    return (
      <div className="space-y-6 mt-0">
        {/* Skeleton pill filters */}
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: filterOptions.length }).map((_, i) => (
            <Skeleton key={i} className="h-8 w-20 rounded-full" />
          ))}
        </div>
        {/* Skeleton cards */}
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
                    <Skeleton className="h-3 w-40" />
                  </div>
                </div>
              </div>
              <div className="mt-4 border-t border-border/60 pt-3">
                <Skeleton className="h-8 w-36" />
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="rounded-xl border border-dashed p-12 text-center space-y-3">
        <AlertCircleIcon className="mx-auto size-8 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">
          Không thể tải danh sách ứng tuyển. Vui lòng thử lại.
        </p>
        <Button
          variant="outline"
          size="sm"
          onClick={() => refetch()}
        >
          <RefreshCwIcon className="mr-1.5 size-3.5" />
          Thử lại
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6 mt-0">
      {/* Pill Filters */}
      <div className="flex flex-wrap gap-2">
        {filterOptions.map((option) => {
          const isActive = filter === option.value
          const colorClass = isActive
            ? option.activeClass
            : option.badgeClass

          return (
            <Button
              key={option.value}
              variant={isActive ? "default" : "outline"}
              size="sm"
              className={`rounded-full h-8 px-4 text-xs font-medium ${colorClass ?? ""}`}
              onClick={() => setFilter(option.value)}
            >
              {option.label}
            </Button>
          )
        })}
      </div>

      {/* Job Application Cards */}
      <div className="space-y-4">
        {filteredApplications.length > 0 ? (
          filteredApplications.map((app) => (
            <JobApplicationCard
              key={app.id}
              job={app}
              onWithdraw={(id, title) => setAppToWithdraw({ id, title })}
              isWithdrawing={withdrawingId === app.id}
            />
          ))
        ) : (
          <div className="rounded-xl border border-dashed p-12 text-center text-sm text-muted-foreground">
            Không tìm thấy lượt ứng tuyển nào.
          </div>
        )}
      </div>

      <AlertDialog
        open={Boolean(appToWithdraw)}
        onOpenChange={(open) => {
          if (!open) setAppToWithdraw(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Rút đơn ứng tuyển?</AlertDialogTitle>
            <AlertDialogDescription>
              Đơn ứng tuyển cho vị trí &quot;{appToWithdraw?.title}&quot; sẽ bị gỡ
              bỏ và nhà tuyển dụng sẽ không còn nhìn thấy hồ sơ của bạn. Hành động
              này không thể hoàn tác.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={handleConfirmWithdraw}>
              Xác nhận rút đơn
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
