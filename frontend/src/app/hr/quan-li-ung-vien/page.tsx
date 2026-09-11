"use client"

import * as React from "react"
import { Suspense } from "react"
import type { PaginationState } from "@tanstack/react-table"
import { useRouter, useSearchParams } from "next/navigation"
import { useQueryClient } from "@tanstack/react-query"
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
  SlidersHorizontalIcon,
} from "lucide-react"
import { toast } from "sonner"

import { useStartConversation } from "@/api/chat.api"
import {
  hrRecruitmentQueryKeys,
  useHrRecruitmentCandidatesQuery,
} from "@/api/hr-recruitment.api"
import { usePatchScoreWeights } from "@/api/hrjob.api"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Spinner } from "@/components/ui/spinner"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  ApplicationStatus,
  PENDING_STATUS_SLICE,
  type CandidateScoreSortOrder,
  type HrRecruitmentJobItem,
  type HrScoreWeights,
  type ScoreWeightsUpdateResult,
} from "@/types/hr-recruitment"
import CandidateCard from "./_components/candidate-card"
import CandidateDetailDrawer from "./_components/candidate-detail-drawer"
import CandidateManagementPanel from "./_components/candidate-management-panel"
import WeightAdjustmentDialog, {
  DEFAULT_SCORE_WEIGHTS,
} from "./_components/weight-adjustment-dialog"

const WEIGHT_BADGE_FIELDS: { key: keyof HrScoreWeights; label: string }[] = [
  { key: "semantic", label: "Ngữ nghĩa" },
  { key: "skills", label: "Kỹ năng" },
  { key: "experience", label: "Kinh nghiệm" },
  { key: "education", label: "Học vấn" },
  { key: "location", label: "Vị trí" },
]

type CandidateStatusFilter =
  | "all"
  | typeof PENDING_STATUS_SLICE
  | ApplicationStatus
type CandidateSortFilter = "default" | CandidateScoreSortOrder

const candidateStatusOptions = [
  { label: "Tất cả trạng thái", value: "all" },
  { label: "Đang chờ", value: PENDING_STATUS_SLICE },
  { label: "Phù hợp", value: ApplicationStatus.Matched },
  { label: "Chưa phù hợp", value: ApplicationStatus.NotMatched },
  { label: "Phỏng vấn", value: ApplicationStatus.Interview },
  { label: "Đề nghị", value: ApplicationStatus.Offer },
  { label: "Đã tuyển", value: ApplicationStatus.Hired },
  { label: "Từ chối", value: ApplicationStatus.Failed },
] as const

const candidateSortOptions = [
  { label: "Mới ứng tuyển trước", value: "default" },
  { label: "Điểm phù hợp: Cao → Thấp", value: "desc" },
  { label: "Điểm phù hợp: Thấp → Cao", value: "asc" },
] as const

const getErrorMessage = (error: unknown) => {
  if (typeof error === "object" && error !== null && "response" in error) {
    const response = (
      error as { response?: { data?: { message?: unknown } } }
    ).response

    if (typeof response?.data?.message === "string") {
      return response.data.message
    }
  }

  return "Không thể tải danh sách ứng viên."
}

function CandidateManagementContainer() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const queryClient = useQueryClient()
  const patchScoreWeightsMutation = usePatchScoreWeights()
  const startConversationMutation = useStartConversation()
  const [selectedJob, setSelectedJob] = React.useState<HrRecruitmentJobItem | null>(
    null
  )
  const [selectedApplicationId, setSelectedApplicationId] = React.useState<
    string | null
  >(null)
  const [detailOpen, setDetailOpen] = React.useState(false)
  const [weightDialogOpen, setWeightDialogOpen] = React.useState(false)
  const [weightUpdateResult, setWeightUpdateResult] =
    React.useState<ScoreWeightsUpdateResult | null>(null)
  const [status, setStatus] = React.useState<CandidateStatusFilter>("all")
  const [sort, setSort] = React.useState<CandidateSortFilter>("default")
  const [pagination, setPagination] = React.useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  })

  const selectedJobId = selectedJob?.id ?? null

  // Deep-linked from a notification (e.g. "?jobId=..." after a new application or a
  // completed AI score). The relevant queries are already invalidated the moment the
  // notification's live push arrives (see useNotificationHub) — this is only used to
  // tell CandidateManagementPanel which job to auto-select once its list loads.
  const jobIdFromUrl = searchParams.get("jobId")

  const { data, error, isFetching, isLoading } =
    useHrRecruitmentCandidatesQuery(
      {
        jobId: selectedJobId ?? "",
        status: status === "all" ? undefined : status,
        sortByScore: sort === "default" ? undefined : sort,
        page: pagination.pageIndex + 1,
        pageSize: pagination.pageSize,
      },
      Boolean(selectedJobId)
    )

  const pageData = data?.data
  const candidates = pageData?.items ?? []
  const totalCount = pageData?.totalCount ?? 0
  const pageCount = pageData?.totalPage ?? 0
  const activeWeights = selectedJob?.scoreWeights ?? DEFAULT_SCORE_WEIGHTS

  const handleOpenDetail = (applicationId: string) => {
    setSelectedApplicationId(applicationId)
    setDetailOpen(true)
  }
  const handleOpenChat = (applicationId: string) => {
    startConversationMutation.mutate(applicationId, {
      onSuccess: (response) => {
        const conversationId = response.data?.id
        if (conversationId) {
          router.push(`/hr/chat?id=${conversationId}`)
        }
      },
      onError: (mutationError) => toast.error(getErrorMessage(mutationError)),
    })
  }

  const pageIndex = pagination.pageIndex
  const handleSelectJob = (job: HrRecruitmentJobItem) => {
    setSelectedJob(job)
    setPagination((current) => ({ ...current, pageIndex: 0 }))
  }
  const handleStatusChange = (value: string) => {
    setStatus(value as CandidateStatusFilter)
    setPagination((current) => ({ ...current, pageIndex: 0 }))
  }
  const handleSortChange = (value: string) => {
    setSort(value as CandidateSortFilter)
    setPagination((current) => ({ ...current, pageIndex: 0 }))
  }
  const handleOpenWeightDialog = () => {
    setWeightUpdateResult(null)
    setWeightDialogOpen(true)
  }

  const handleSaveWeights = (weights: HrScoreWeights) => {
    if (!selectedJob) {
      return
    }

    setWeightUpdateResult(null)

    patchScoreWeightsMutation.mutate(
      { jobId: selectedJob.id, payload: weights },
      {
        onSuccess: (response) => {
          // The backend has already finished rescoring every candidate by
          // the time this resolves — reflect the new weights and the result
          // right away, and refresh the candidate list so updated scores show.
          setSelectedJob((current) =>
            current ? { ...current, scoreWeights: weights } : current
          )
          setWeightUpdateResult(response.data ?? null)
          queryClient.invalidateQueries({ queryKey: hrRecruitmentQueryKeys.all })
          toast.success(response.message || "Cập nhật trọng số thành công")
        },
        onError: (mutationError) => {
          toast.error(getErrorMessage(mutationError))
        },
      }
    )
  }

  return (
    <>
      <div className="flex h-[calc(100vh-4rem)] min-h-0 w-full bg-background text-sm">
        <CandidateManagementPanel
          selectedJobId={selectedJobId}
          onSelectJob={handleSelectJob}
          autoSelectJobId={jobIdFromUrl}
        />

        <main className="flex min-w-0 flex-1 flex-col gap-4 p-4 md:p-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight">
              Danh sách ứng viên
            </h1>
            <p className="text-muted-foreground">
              {!selectedJobId
                ? "Chọn một vị trí để xem ứng viên."
                : isFetching
                  ? "Đang tải..."
                  : `${totalCount} ứng viên`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 rounded-lg border bg-muted/30 p-1.5">
            <Select
              value={sort}
              onValueChange={handleSortChange}
              disabled={!selectedJobId || isFetching}
            >
              <SelectTrigger size="sm" className="w-48 bg-background">
                <SelectValue placeholder="Sắp xếp" />
              </SelectTrigger>
              <SelectContent>
                {candidateSortOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={status}
              onValueChange={handleStatusChange}
              disabled={!selectedJobId || isFetching}
            >
              <SelectTrigger size="sm" className="w-40 bg-background">
                <SelectValue placeholder="Trạng thái CV" />
              </SelectTrigger>
              <SelectContent>
                {candidateStatusOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {selectedJobId && (
          <div className="flex flex-col gap-2 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-muted-foreground">
                Trọng số chấm điểm:
              </span>
              {WEIGHT_BADGE_FIELDS.map((field) => (
                <Badge key={field.key} variant="outline">
                  {field.label} {Math.round(activeWeights[field.key] * 100)}%
                </Badge>
              ))}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleOpenWeightDialog}
            >
              <SlidersHorizontalIcon />
              Điều chỉnh trọng số
            </Button>
          </div>
        )}

        <div className="min-h-0 flex-1 space-y-3 overflow-auto">
          {!selectedJobId ? (
            <div className="flex h-24 items-center justify-center rounded-lg border text-muted-foreground">
              Chọn một vị trí để xem danh sách ứng viên.
            </div>
          ) : isLoading ? (
            <div className="flex h-24 items-center justify-center rounded-lg border text-muted-foreground">
              Đang tải danh sách ứng viên...
            </div>
          ) : error ? (
            <div className="flex h-24 items-center justify-center rounded-lg border text-muted-foreground">
              {getErrorMessage(error)}
            </div>
          ) : candidates.length ? (
            candidates.map((candidate) => (
              <CandidateCard
                key={candidate.applicationId}
                candidate={candidate}
                onOpenDetail={handleOpenDetail}
                onOpenChat={handleOpenChat}
              />
            ))
          ) : (
            <div className="flex h-24 items-center justify-center rounded-lg border text-muted-foreground">
              Không có ứng viên cho vị trí này.
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-4">
          <div className="text-muted-foreground">
            Tổng cộng {totalCount} kết quả.
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 md:flex">
              <Label htmlFor="candidate-rows-per-page">
                Số hàng mỗi trang:
              </Label>
              <Select
                value={`${pagination.pageSize}`}
                onValueChange={(value) => {
                  setPagination({
                    pageIndex: 0,
                    pageSize: Number(value),
                  })
                }}
                disabled={!selectedJobId || isFetching}
              >
                <SelectTrigger
                  id="candidate-rows-per-page"
                  size="sm"
                  className="w-20"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent side="top">
                  <SelectGroup>
                    {[5, 10, 20, 30].map((currentPageSize) => (
                      <SelectItem
                        key={currentPageSize}
                        value={`${currentPageSize}`}
                      >
                        {currentPageSize}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
            <div>
              Trang {selectedJobId ? pageIndex + 1 : 1} /{" "}
              {Math.max(pageCount, 1)}
            </div>
            <Button
              variant="outline"
              className="hidden size-8 p-0 md:flex"
              onClick={() =>
                setPagination((current) => ({ ...current, pageIndex: 0 }))
              }
              disabled={pageIndex === 0 || isFetching}
            >
              <ChevronsLeftIcon />
              <span className="sr-only">Đến trang đầu</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                setPagination((current) => ({
                  ...current,
                  pageIndex: Math.max(current.pageIndex - 1, 0),
                }))
              }
              disabled={pageIndex === 0 || isFetching}
            >
              <ChevronLeftIcon />
              Trước
            </Button>
            {Array.from({ length: pageCount }, (_, index) => (
              <Button
                key={index}
                variant={pageIndex === index ? "default" : "outline"}
                size="icon"
                className="size-9"
                onClick={() =>
                  setPagination((current) => ({ ...current, pageIndex: index }))
                }
                disabled={isFetching}
              >
                {index + 1}
              </Button>
            ))}
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                setPagination((current) => ({
                  ...current,
                  pageIndex: Math.min(current.pageIndex + 1, pageCount - 1),
                }))
              }
              disabled={pageIndex >= pageCount - 1 || isFetching}
            >
              Tiếp
              <ChevronRightIcon />
            </Button>
            <Button
              variant="outline"
              className="hidden size-8 p-0 md:flex"
              onClick={() =>
                setPagination((current) => ({
                  ...current,
                  pageIndex: pageCount - 1,
                }))
              }
              disabled={pageIndex >= pageCount - 1 || isFetching}
            >
              <ChevronsRightIcon />
              <span className="sr-only">Đến trang cuối</span>
            </Button>
          </div>
        </div>
        </main>
      </div>

      <CandidateDetailDrawer
        applicationId={selectedApplicationId}
        open={detailOpen}
        onOpenChange={setDetailOpen}
      />

      <WeightAdjustmentDialog
        open={weightDialogOpen}
        onOpenChange={(nextOpen) => {
          if (!nextOpen && patchScoreWeightsMutation.isPending) {
            return
          }
          setWeightDialogOpen(nextOpen)
        }}
        jobTitle={selectedJob?.title}
        weights={selectedJob?.scoreWeights ?? null}
        isSaving={patchScoreWeightsMutation.isPending}
        result={weightUpdateResult}
        onSave={handleSaveWeights}
      />
    </>
  )
}

export default function CandidateManagementPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-[calc(100vh-4rem)] w-full items-center justify-center bg-background">
          <Spinner className="size-8" />
        </div>
      }
    >
      <CandidateManagementContainer />
    </Suspense>
  )
}
