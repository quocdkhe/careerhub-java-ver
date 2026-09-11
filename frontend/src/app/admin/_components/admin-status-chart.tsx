"use client"

import {
  CalendarClockIcon,
  CheckCircle2Icon,
  ClockIcon,
  MailIcon,
  UserCheckIcon,
  XCircleIcon,
  type LucideIcon,
} from "lucide-react"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

import type {
  AdminApplicationStatus,
  AdminStatusSlice,
} from "@/types/admin-dashboard"

import { CardNotice, PulseBlock } from "./dashboard-state"

/**
 * Màu trạng thái (tốt / chờ / xấu) luôn đi kèm icon + nhãn chữ, không để màu tự
 * mang nghĩa một mình.
 */
const statusPresentation: Record<
  AdminApplicationStatus,
  { color: string; icon: LucideIcon }
> = {
  Pending: { color: "#fab219", icon: ClockIcon },
  Matched: { color: "#0ca30c", icon: CheckCircle2Icon },
  NotMatched: { color: "#d03b3b", icon: XCircleIcon },
  Interview: { color: "#2563eb", icon: CalendarClockIcon },
  Offer: { color: "#7c3aed", icon: MailIcon },
  Hired: { color: "#15803d", icon: UserCheckIcon },
  Failed: { color: "#6b7280", icon: XCircleIcon },
}

const numberFormatter = new Intl.NumberFormat("vi-VN")

type AdminStatusChartProps = {
  data: AdminStatusSlice[]
  isLoading: boolean
  isError: boolean
}

export function AdminStatusChart({
  data,
  isLoading,
  isError,
}: AdminStatusChartProps) {
  const total = data.reduce((sum, slice) => sum + slice.count, 0)
  const max = data.length === 0 ? 0 : Math.max(...data.map((s) => s.count))

  return (
    <Card className="gap-4">
      <CardHeader>
        <CardTitle>Phân bổ trạng thái hồ sơ</CardTitle>
        <CardDescription>
          {isLoading || isError
            ? "Trong khoảng đã chọn."
            : `Tổng ${numberFormatter.format(total)} hồ sơ trong khoảng đã chọn.`}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-4">
            <PulseBlock className="h-10 w-full" />
            <PulseBlock className="h-10 w-full" />
            <PulseBlock className="h-10 w-full" />
          </div>
        ) : isError ? (
          <CardNotice className="h-32">Không thể tải biểu đồ.</CardNotice>
        ) : total === 0 ? (
          <CardNotice className="h-32">Chưa có dữ liệu.</CardNotice>
        ) : (
        <ul className="space-y-4">
          {data.map((slice) => {
            const presentation = statusPresentation[slice.status]
            const color = presentation?.color ?? "#898781"
            const Icon = presentation?.icon ?? ClockIcon
            const share = total === 0 ? 0 : (slice.count / total) * 100

            return (
              <li key={slice.status} className="space-y-1.5">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="flex items-center gap-1.5 text-muted-foreground">
                    <Icon
                      className="size-4 shrink-0"
                      style={{ color }}
                      aria-hidden
                    />
                    {slice.label}
                  </span>
                  <span className="text-foreground tabular-nums">
                    {numberFormatter.format(slice.count)}
                    <span className="ml-1.5 text-muted-foreground">
                      {share.toFixed(1)}%
                    </span>
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${max === 0 ? 0 : (slice.count / max) * 100}%`,
                      backgroundColor: color,
                    }}
                  />
                </div>
              </li>
            )
          })}
        </ul>
        )}
      </CardContent>
    </Card>
  )
}
