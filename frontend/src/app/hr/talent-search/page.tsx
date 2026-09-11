"use client"

import * as React from "react"
import type { PaginationState } from "@tanstack/react-table"
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
} from "lucide-react"

import {
  useSavedTalentsQuery,
  useTalentSearchQuery,
} from "@/api/talent-search.api"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type {
  SavedTalentCard,
  TalentCard as TalentCardType,
  TalentSearchParams,
} from "@/types/talent-search"
import HiddenTalentCard from "./_components/hidden-talent-card"
import TalentCard from "./_components/talent-card"
import TalentDetailDrawer from "./_components/talent-detail-drawer"
import TalentFilters, {
  EMPTY_TALENT_FILTERS,
  type TalentFiltersValue,
} from "./_components/talent-filters"
import { getErrorMessage } from "./_components/talent-format"

type TalentTab = "all" | "saved"

// Chỉ tab "Đã lưu" mới có SavedTalentCard, và chỉ khi ứng viên đã gỡ CV public.
const isHiddenTalent = (
  candidate: TalentCardType | SavedTalentCard
): candidate is SavedTalentCard =>
  "isAvailable" in candidate && !candidate.isAvailable

// "" / rác / số âm -> undefined, axios sẽ bỏ hẳn key khỏi query string.
const parseYears = (raw: string): number | undefined => {
  const trimmed = raw.trim()
  if (!trimmed) return undefined
  const parsed = Number(trimmed)
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined
}

const hasAnyFilter = (filters: TalentFiltersValue) =>
  Boolean(
    filters.minYears ||
      filters.maxYears ||
      filters.skills.length ||
      filters.degrees.length ||
      filters.cities.length
  )

export default function TalentSearchPage() {
  const [tab, setTab] = React.useState<TalentTab>("all")
  const [pagination, setPagination] = React.useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  })
  const [selectedResumeId, setSelectedResumeId] = React.useState<string | null>(
    null
  )
  // Nháp = đang gõ, applied = đã bấm "Áp dụng". Tách ra để chọn nhiều skill
  // liên tiếp không bắn request sau mỗi chip.
  const [draftFilters, setDraftFilters] = React.useState<TalentFiltersValue>(
    EMPTY_TALENT_FILTERS
  )
  const [appliedFilters, setAppliedFilters] = React.useState<TalentFiltersValue>(
    EMPTY_TALENT_FILTERS
  )

  const listParams = React.useMemo<TalentSearchParams>(
    () => ({
      page: pagination.pageIndex + 1,
      pageSize: pagination.pageSize,
      minYears: parseYears(appliedFilters.minYears),
      maxYears: parseYears(appliedFilters.maxYears),
      // undefined khi rỗng để query string sạch, nhất quán với parseYears.
      skills: appliedFilters.skills.length ? appliedFilters.skills : undefined,
      degrees: appliedFilters.degrees.length
        ? appliedFilters.degrees
        : undefined,
      cities: appliedFilters.cities.length ? appliedFilters.cities : undefined,
    }),
    [pagination.pageIndex, pagination.pageSize, appliedFilters]
  )

  // Endpoint "saved" chưa hỗ trợ filter nên không được dính minYears/maxYears.
  const savedParams = React.useMemo<TalentSearchParams>(
    () => ({
      page: pagination.pageIndex + 1,
      pageSize: pagination.pageSize,
    }),
    [pagination.pageIndex, pagination.pageSize]
  )

  // Chỉ tab đang mở mới fetch; đổi tab reset về trang 1 vì tổng số khác nhau.
  const allQuery = useTalentSearchQuery(listParams, tab === "all")
  const savedQuery = useSavedTalentsQuery(savedParams, tab === "saved")
  const { data, error, isFetching, isLoading } =
    tab === "all" ? allQuery : savedQuery

  const isDirty =
    draftFilters.minYears !== appliedFilters.minYears ||
    draftFilters.maxYears !== appliedFilters.maxYears ||
    draftFilters.skills.join("|") !== appliedFilters.skills.join("|") ||
    draftFilters.degrees.join("|") !== appliedFilters.degrees.join("|") ||
    draftFilters.cities.join("|") !== appliedFilters.cities.join("|")

  // Reset trang ngay trong handler (không qua useEffect): 2 setState gộp chung
  // 1 render nên chỉ bắn đúng 1 request, thay vì request trang cũ rồi trang 1.
  const handleApplyFilters = () => {
    setAppliedFilters(draftFilters)
    setPagination((current) => ({ ...current, pageIndex: 0 }))
  }

  const handleResetFilters = () => {
    setDraftFilters(EMPTY_TALENT_FILTERS)
    setAppliedFilters(EMPTY_TALENT_FILTERS)
    setPagination((current) => ({ ...current, pageIndex: 0 }))
  }

  const pageData = data?.data
  const candidates = pageData?.items ?? []
  const totalCount = pageData?.totalCount ?? 0
  const pageCount = pageData?.totalPage ?? 0
  const pageIndex = pagination.pageIndex

  return (
    <main className="flex min-h-[calc(100vh-4rem)] w-full flex-col gap-4 p-4 text-sm md:p-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">
            {tab === "all" ? "Kết quả ứng viên" : "Ứng viên đã lưu"}
          </h1>
          <p className="text-muted-foreground">
            {isFetching ? "Đang tải..." : `${totalCount} kết quả phù hợp`}
          </p>
        </div>

        <Tabs
          value={tab}
          onValueChange={(value) => {
            setTab(value as TalentTab)
            setPagination((current) => ({ ...current, pageIndex: 0 }))
          }}
        >
          <TabsList>
            <TabsTrigger value="all">Tất cả ứng viên</TabsTrigger>
            <TabsTrigger value="saved">Đã lưu</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Bộ lọc: chỉ tab "Tất cả" vì endpoint "saved" chưa hỗ trợ filter */}
      {tab === "all" && (
        <TalentFilters
          value={draftFilters}
          onChange={setDraftFilters}
          onApply={handleApplyFilters}
          onReset={handleResetFilters}
          isDirty={isDirty}
          hasActiveFilters={
            hasAnyFilter(appliedFilters) || hasAnyFilter(draftFilters)
          }
          disabled={isFetching}
        />
      )}

      {/* Danh sách card */}
      <div className="min-h-0 flex-1 space-y-3">
        {isLoading ? (
          <div className="flex h-24 items-center justify-center rounded-lg border text-muted-foreground">
            Đang tải danh sách ứng viên...
          </div>
        ) : error ? (
          <div className="flex h-24 items-center justify-center rounded-lg border text-muted-foreground">
            {getErrorMessage(error, "Không thể tải danh sách ứng viên.")}
          </div>
        ) : candidates.length ? (
          candidates.map((candidate) =>
            isHiddenTalent(candidate) ? (
              <HiddenTalentCard
                key={candidate.resumeId}
                candidate={candidate}
              />
            ) : (
              <TalentCard
                key={candidate.resumeId}
                candidate={candidate}
                onViewDetail={setSelectedResumeId}
              />
            )
          )
        ) : (
          <div className="flex h-24 items-center justify-center rounded-lg border text-muted-foreground">
            {tab === "saved"
              ? "Bạn chưa lưu ứng viên nào."
              : hasAnyFilter(appliedFilters)
                ? "Không có ứng viên nào khớp bộ lọc."
                : "Chưa có ứng viên nào công khai CV."}
          </div>
        )}
      </div>

      {/* Phân trang */}
      <div className="flex items-center justify-between gap-4">
        <div className="text-muted-foreground">Tổng cộng {totalCount} kết quả.</div>
        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 md:flex">
            <Label htmlFor="talent-rows-per-page">Số hàng mỗi trang:</Label>
            <Select
              value={`${pagination.pageSize}`}
              onValueChange={(value) => {
                setPagination({ pageIndex: 0, pageSize: Number(value) })
              }}
              disabled={isFetching}
            >
              <SelectTrigger id="talent-rows-per-page" size="sm" className="w-20">
                <SelectValue />
              </SelectTrigger>
              <SelectContent side="top">
                <SelectGroup>
                  {[5, 10, 20, 30].map((size) => (
                    <SelectItem key={size} value={`${size}`}>
                      {size}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
          <div>
            Trang {pageIndex + 1} / {Math.max(pageCount, 1)}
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

      <TalentDetailDrawer
        resumeId={selectedResumeId}
        open={Boolean(selectedResumeId)}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) {
            setSelectedResumeId(null)
          }
        }}
      />
    </main>
  )
}
