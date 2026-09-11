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
import type {
  HrDashboardGranularity,
  HrDashboardTrendPoint,
} from "@/types/hr-recruitment"

import { CardNotice, PulseBlock } from "./dashboard-state"

/**
 * Màu series khai báo theo từng theme thay vì dùng --chart-1..5 của globals.css:
 * các token đó là thang xám (chroma = 0) và giống hệt nhau ở light/dark, nên
 * --chart-1 gần như vô hình trên card sáng còn --chart-5 vô hình trên card tối.
 * Cặp màu dưới đây đã được kiểm tra đạt toàn bộ ngưỡng CVD/tương phản trên cả
 * hai nền card (#ffffff và #171717).
 */
const chartConfig = {
  applications: {
    label: "Hồ sơ ứng tuyển",
    theme: { light: "#2a78d6", dark: "#3987e5" },
  },
  accepted: {
    label: "Đã nhận",
    theme: { light: "#008300", dark: "#008300" },
  },
} satisfies ChartConfig

const granularityTitles: Record<HrDashboardGranularity, string> = {
  Hour: "Hồ sơ ứng tuyển theo giờ",
  Day: "Hồ sơ ứng tuyển theo ngày",
  Month: "Hồ sơ ứng tuyển theo tháng",
}

type DashboardApplicationChartProps = {
  data: HrDashboardTrendPoint[]
  /** Do backend chọn theo độ dài khoảng lọc; chỉ dùng để đặt tiêu đề. */
  granularity: HrDashboardGranularity
  isLoading: boolean
  isError: boolean
}

export function DashboardApplicationChart({
  data,
  granularity,
  isLoading,
  isError,
}: DashboardApplicationChartProps) {
  const isEmpty =
    data.length === 0 || data.every((point) => point.applications === 0)

  return (
    <Card className="gap-4">
      <CardHeader>
        <CardTitle>{granularityTitles[granularity]}</CardTitle>
        <CardDescription>
          Số hồ sơ nhận được và số hồ sơ được duyệt trong khoảng đã chọn.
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
                <linearGradient
                  id="fillApplications"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor="var(--color-applications)"
                    stopOpacity={0.18}
                  />
                  <stop
                    offset="100%"
                    stopColor="var(--color-applications)"
                    stopOpacity={0.02}
                  />
                </linearGradient>
                <linearGradient id="fillAccepted" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="0%"
                    stopColor="var(--color-accepted)"
                    stopOpacity={0.18}
                  />
                  <stop
                    offset="100%"
                    stopColor="var(--color-accepted)"
                    stopOpacity={0.02}
                  />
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
                width={36}
                allowDecimals={false}
              />
              <ChartTooltip content={<ChartTooltipContent indicator="dot" />} />

              <Area
                dataKey="applications"
                type="monotone"
                fill="url(#fillApplications)"
                stroke="var(--color-applications)"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, strokeWidth: 2 }}
              />
              <Area
                dataKey="accepted"
                type="monotone"
                fill="url(#fillAccepted)"
                stroke="var(--color-accepted)"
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
