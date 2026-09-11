"use client"

import * as React from "react"

import { useAdminDashboardQuery } from "@/api/admin-dashboard.api"

import { AdminActivityChart } from "./_components/admin-activity-chart"
import {
  AdminDashboardFilters,
  defaultFilterValue,
  type AdminDashboardFilterValue,
} from "./_components/admin-dashboard-filters"
import { AdminPendingCompanies } from "./_components/admin-pending-companies"
import { AdminRecentFeedbackList } from "./_components/admin-recent-feedback"
import { AdminStatCards } from "./_components/admin-stat-cards"
import { AdminStatusChart } from "./_components/admin-status-chart"
import { AdminTopCompanies } from "./_components/admin-top-companies"

export default function AdminDashboardPage() {
  const [filters, setFilters] = React.useState<AdminDashboardFilterValue>(
    defaultFilterValue
  )

  const params = React.useMemo(
    () => ({ from: filters.from, to: filters.to }),
    [filters.from, filters.to]
  )

  // Một query duy nhất cho cả trang; các khối nhận dữ liệu qua props. Dùng
  // isPending (không isLoading): isLoading = isPending && isFetching nên nó về
  // false khi query đang chờ mà không fetch (mất mạng), lúc đó data vẫn undefined.
  const { data, isPending, error } = useAdminDashboardQuery(params)

  const dashboard = data?.data ?? null
  const isError = Boolean(error)

  return (
    <div className="flex flex-1 flex-col">
      <div className="@container/main flex flex-1 flex-col gap-2">
        <div className="flex flex-col gap-4 p-4 md:gap-6 md:p-6">
          <div className="flex flex-col gap-3 @3xl/main:flex-row @3xl/main:items-end @3xl/main:justify-between">
            <div className="space-y-2">
              <h1 className="text-2xl font-semibold tracking-normal">
                Dashboard
              </h1>
              <p className="max-w-2xl text-sm text-muted-foreground">
                Tổng quan toàn hệ thống dành cho quản trị viên.
              </p>
            </div>

            <AdminDashboardFilters value={filters} onChange={setFilters} />
          </div>

          <AdminStatCards
            summary={dashboard?.summary ?? null}
            isLoading={isPending}
            isError={isError}
          />

          <div className="grid gap-4 md:gap-6 @5xl/main:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <AdminActivityChart
              data={dashboard?.activityTrend ?? []}
              isLoading={isPending}
              isError={isError}
            />
            <AdminStatusChart
              data={dashboard?.statusBreakdown ?? []}
              isLoading={isPending}
              isError={isError}
            />
          </div>

          <div className="grid gap-4 md:gap-6 @5xl/main:grid-cols-2">
            <AdminTopCompanies
              companies={dashboard?.topCompanies ?? []}
              isLoading={isPending}
              isError={isError}
            />
            <AdminPendingCompanies
              companies={dashboard?.pendingCompanies ?? []}
              isLoading={isPending}
              isError={isError}
            />
          </div>

          <AdminRecentFeedbackList
            feedback={dashboard?.recentFeedback ?? []}
            isLoading={isPending}
            isError={isError}
          />
        </div>
      </div>
    </div>
  )
}
