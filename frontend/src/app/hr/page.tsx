"use client"

import * as React from "react"

import {
  useHrDashboardQuery,
  useHrJobOptionsQuery,
} from "@/api/hr-recruitment.api"

import { CompanyNotVerifiedAlert } from "@/components/hr/company-not-verified-alert"

import { DashboardApplicationChart } from "./_components/dashboard-application-chart"
import {
  DashboardFilters,
  defaultFilterValue,
  toDateParam,
  type DashboardFilterValue,
} from "./_components/dashboard-filters"
import { DashboardRecentApplications } from "./_components/dashboard-recent-applications"
import { DashboardStatCards } from "./_components/dashboard-stat-cards"
import { DashboardStatusChart } from "./_components/dashboard-status-chart"
import { DashboardTopJobs } from "./_components/dashboard-top-jobs"

export default function Page() {
  const [filters, setFilters] =
    React.useState<DashboardFilterValue>(defaultFilterValue)

  const params = React.useMemo(
    () => ({
      from: filters.from,
      to: filters.to,
      jobId: filters.jobId ?? undefined,
    }),
    [filters.from, filters.to, filters.jobId]
  )

  // Một query duy nhất cho cả trang; các khối nhận dữ liệu qua props để hợp
  // đồng "một request" luôn hiển nhiên và chỉ có một nơi xử lý loading/lỗi.
  //
  // Dùng isPending chứ KHÔNG dùng isLoading: isLoading = isPending && isFetching,
  // nên nó về false khi query đang chờ mà không fetch (mất mạng -> fetchStatus
  // "paused", hoặc giữa hai lần retry). Lúc đó data vẫn undefined và error vẫn
  // null, nếu dựa vào isLoading thì các khối sẽ hiện "Chưa có dữ liệu" trong khi
  // thực chất là chưa biết.
  const { data, isPending, error } = useHrDashboardQuery(params)
  const jobOptionsQuery = useHrJobOptionsQuery()

  const dashboard = data?.data ?? null
  const isError = Boolean(error)
  const isJobFiltered = filters.jobId !== null

  // Khoảng lọc kết thúc trước hôm nay -> "Tin đang tuyển" là ảnh chụp cuối kỳ.
  const isPastRange = filters.to < toDateParam(new Date())

  return (
    <div className="flex flex-1 flex-col">
      <div className="@container/main flex flex-1 flex-col gap-2">
        <div className="flex flex-col gap-4 p-4 md:gap-6 md:p-6">
          <CompanyNotVerifiedAlert />

          <div className="space-y-2">
            <h1 className="text-2xl font-semibold tracking-normal">
              Dashboard
            </h1>
            <p className="max-w-2xl text-sm text-muted-foreground">
              Tổng quan hoạt động tuyển dụng của công ty bạn.
            </p>
          </div>

          <DashboardFilters
            value={filters}
            onChange={setFilters}
            jobOptions={jobOptionsQuery.data?.data ?? []}
            isJobOptionsLoading={jobOptionsQuery.isPending}
          />

          <DashboardStatCards
            summary={dashboard?.summary ?? null}
            isJobFiltered={isJobFiltered}
            isPastRange={isPastRange}
            isLoading={isPending}
            isError={isError}
          />

          <div className="grid gap-4 md:gap-6 @5xl/main:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <DashboardApplicationChart
              data={dashboard?.applicationTrend ?? []}
              granularity={dashboard?.range.granularity ?? "Day"}
              isLoading={isPending}
              isError={isError}
            />
            <DashboardStatusChart
              data={dashboard?.statusBreakdown ?? []}
              isLoading={isPending}
              isError={isError}
            />
          </div>

          {/* Xếp hạng một tin duy nhất là vô nghĩa nên ẩn hẳn khi đã lọc theo tin. */}
          {isJobFiltered ? null : (
            <DashboardTopJobs
              jobs={dashboard?.topJobs ?? []}
              isLoading={isPending}
              error={error}
            />
          )}

          <DashboardRecentApplications
            applications={dashboard?.recentApplications ?? []}
            isLoading={isPending}
            error={error}
          />
        </div>
      </div>
    </div>
  )
}
