"use client"

import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"

import type { AdminTrendPoint } from "@/types/admin-dashboard"

import { CardNotice, PulseBlock } from "./dashboard-state"

/**
 * Màu series khai báo theo từng theme (giống dashboard HR): các token
 * --chart-1..5 của globals.css là thang xám nên gần như vô hình trên nền card.
 */
const chartConfig = {
  newUsers: {
    label: "Người dùng mới",
    theme: { light: "#2a78d6", dark: "#3987e5" },
  },
  applications: {
    label: "Hồ sơ ứng tuyển",
    theme: { light: "#008300", dark: "#00a800" },
  },
  newJobs: {
    label: "Tin mới",
    theme: { light: "#c2557f", dark: "#d55181" },
  },
} satisfies ChartConfig

type AdminActivityChartProps = {
  data: AdminTrendPoint[]
  isLoading: boolean
  isError: boolean
}

export function AdminActivityChart({
  data,
  isLoading,
  isError,
}: AdminActivityChartProps) {
  const isEmpty =
    data.length === 0 ||
    data.every(
      (point) =>
        point.newUsers === 0 &&
        point.newJobs === 0 &&
        point.applications === 0
    )

  return (
    <Card className="gap-4">
      <CardHeader>
        <CardTitle>Hoạt động hệ thống theo thời gian</CardTitle>
        <CardDescription>
          Người dùng mới, tin tuyển dụng mới và hồ sơ ứng tuyển trong khoảng đã chọn.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <PulseBlock className="h-[280px] w-full" />
        ) : isError ? (
          <CardNotice className="h-[280px]">Không thể tải biểu đồ.</CardNotice>
        ) : isEmpty ? (
          <CardNotice className="h-[280px]">Chưa có dữ liệu.</CardNotice>
        ) : (
        <ChartContainer
          config={chartConfig}
          className="aspect-auto h-[280px] w-full"
        >
          <AreaChart
            accessibilityLayer
            data={data}
            margin={{ left: 4, right: 12, top: 8 }}
          >
            <defs>
              <linearGradient id="fillAdminUsers" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--color-newUsers)" stopOpacity={0.18} />
                <stop offset="100%" stopColor="var(--color-newUsers)" stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="fillAdminApps" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--color-applications)" stopOpacity={0.18} />
                <stop offset="100%" stopColor="var(--color-applications)" stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="fillAdminJobs" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--color-newJobs)" stopOpacity={0.18} />
                <stop offset="100%" stopColor="var(--color-newJobs)" stopOpacity={0.02} />
              </linearGradient>
            </defs>

            <CartesianGrid vertical={false} strokeDasharray="" />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={16}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              width={40}
              allowDecimals={false}
            />
            <ChartTooltip content={<ChartTooltipContent indicator="dot" />} />

            <Area
              dataKey="applications"
              type="monotone"
              fill="url(#fillAdminApps)"
              stroke="var(--color-applications)"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, strokeWidth: 2 }}
            />
            <Area
              dataKey="newUsers"
              type="monotone"
              fill="url(#fillAdminUsers)"
              stroke="var(--color-newUsers)"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, strokeWidth: 2 }}
            />
            <Area
              dataKey="newJobs"
              type="monotone"
              fill="url(#fillAdminJobs)"
              stroke="var(--color-newJobs)"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, strokeWidth: 2 }}
            />

            <ChartLegend content={<ChartLegendContent />} />
          </AreaChart>
        </ChartContainer>
        )}
      </CardContent>
    </Card>
  )
}
