"use client"

import {
  BriefcaseBusinessIcon,
  CheckCheckIcon,
  ClockIcon,
  FileTextIcon,
  SparklesIcon,
  TrendingDownIcon,
  TrendingUpIcon,
  type LucideIcon,
} from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import type { HrDashboardSummary } from "@/types/hr-recruitment"

import { PulseBlock } from "./dashboard-state"

/**
 * Màu nhận diện cho từng thẻ, chỉ dùng để phân biệt — không mã hoá giá trị nào.
 * Bộ 4 màu này đã được kiểm tra đạt toàn bộ ngưỡng CVD/tương phản trên cả hai nền
 * card (#ffffff và #171717); hai phương án khác (violet, aqua) trượt vì ở chế độ
 * tối chúng gần như trùng với xanh dương. Đừng đổi màu mà không chạy lại validator.
 *
 * Icon là trang trí (aria-hidden), ý nghĩa nằm ở nhãn chữ — đó cũng là "secondary
 * encoding" giúp cặp xanh lá/vàng ở chế độ tối vẫn phân biệt được.
 */
type TileTone = "blue" | "green" | "magenta" | "yellow"

const toneClasses: Record<TileTone, string> = {
  blue: "bg-[#2a78d6]/12 text-[#2a78d6] dark:bg-[#3987e5]/16 dark:text-[#3987e5]",
  green:
    "bg-[#008300]/12 text-[#008300] dark:bg-[#008300]/20 dark:text-[#00a800]",
  magenta:
    "bg-[#e87ba4]/16 text-[#c2557f] dark:bg-[#d55181]/20 dark:text-[#d55181]",
  yellow:
    "bg-[#eda100]/16 text-[#a87300] dark:bg-[#c98500]/20 dark:text-[#c98500]",
}

type StatTile = {
  label: string
  value: string
  delta: number | null
  /** true khi tăng là tín hiệu tốt (hồ sơ chờ duyệt tăng thì không tốt) */
  upIsGood: boolean
  icon: LucideIcon
  tone: TileTone
  hint: string
}

const numberFormatter = new Intl.NumberFormat("vi-VN")

type DashboardStatCardsProps = {
  summary: HrDashboardSummary | null
  /** Khi lọc theo một tin, "Tin đang tuyển" vô nghĩa nên đổi sang tỉ lệ duyệt. */
  isJobFiltered: boolean
  /** Khoảng lọc kết thúc trong quá khứ -> số tin là ảnh chụp cuối kỳ, không phải hiện tại. */
  isPastRange: boolean
  isLoading: boolean
  isError: boolean
}

function percent(value: number | null) {
  return value === null ? "—" : `${value.toLocaleString("vi-VN")}%`
}

function buildTiles(
  summary: HrDashboardSummary,
  isJobFiltered: boolean,
  isPastRange: boolean
): StatTile[] {
  const firstTile: StatTile = isJobFiltered
    ? {
        label: "Tỉ lệ duyệt",
        value: percent(summary.acceptanceRate),
        delta: summary.acceptanceRateDelta,
        upIsGood: true,
        icon: CheckCheckIcon,
        tone: "blue",
        hint:
          summary.acceptanceRate === null
            ? "Chưa có hồ sơ nào được quyết định"
            : "Trên số hồ sơ đã có quyết định",
      }
    : {
        label: isPastRange ? "Tin đang tuyển (cuối kỳ)" : "Tin đang tuyển",
        value: numberFormatter.format(summary.activeJobs),
        delta: summary.activeJobsDelta,
        upIsGood: true,
        icon: BriefcaseBusinessIcon,
        tone: "blue",
        hint: isPastRange ? "Còn mở tại cuối khoảng lọc" : "Tin chưa hết hạn",
      }

  return [
    firstTile,
    {
      label: "Tổng hồ sơ",
      value: numberFormatter.format(summary.totalApplications),
      delta: summary.totalApplicationsDelta,
      upIsGood: true,
      icon: FileTextIcon,
      tone: "green",
      hint: "Hồ sơ nhận trong kỳ",
    },
    {
      label: "Hồ sơ chờ duyệt",
      value: numberFormatter.format(summary.pendingApplications),
      delta: summary.pendingApplicationsDelta,
      upIsGood: false,
      icon: ClockIcon,
      tone: "magenta",
      hint: "Đang chờ HR xử lý",
    },
    {
      // Chưa có luồng nào ghi match_score nên giá trị này hiện luôn là null.
      label: "Điểm phù hợp trung bình",
      value: percent(summary.averageMatchScore),
      delta: summary.averageMatchScoreDelta,
      upIsGood: true,
      icon: SparklesIcon,
      tone: "yellow",
      hint:
        summary.averageMatchScore === null
          ? "Chưa có hồ sơ nào được chấm điểm"
          : "Do AI chấm trên toàn bộ CV",
    },
  ]
}

const placeholderTiles: Pick<StatTile, "label" | "icon" | "tone" | "hint">[] = [
  {
    label: "Tin đang tuyển",
    icon: BriefcaseBusinessIcon,
    tone: "blue",
    hint: "Tin chưa hết hạn",
  },
  {
    label: "Tổng hồ sơ",
    icon: FileTextIcon,
    tone: "green",
    hint: "Hồ sơ nhận trong kỳ",
  },
  {
    label: "Hồ sơ chờ duyệt",
    icon: ClockIcon,
    tone: "magenta",
    hint: "Đang chờ HR xử lý",
  },
  {
    label: "Điểm phù hợp trung bình",
    icon: SparklesIcon,
    tone: "yellow",
    hint: "Do AI chấm trên toàn bộ CV",
  },
]

export function DashboardStatCards({
  summary,
  isJobFiltered,
  isPastRange,
  isLoading,
  isError,
}: DashboardStatCardsProps) {
  // Luôn dựng đủ 4 thẻ để bố cục không nhảy giữa các trạng thái.
  const tiles = summary ? buildTiles(summary, isJobFiltered, isPastRange) : null

  return (
    <div className="grid gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
      {placeholderTiles.map((placeholder, index) => {
        const tile = tiles?.[index]
        const delta = tile?.delta ?? null
        const isUp = (delta ?? 0) >= 0
        const isGood = tile ? isUp === tile.upIsGood : true
        const DeltaIcon = isUp ? TrendingUpIcon : TrendingDownIcon
        const Icon = tile?.icon ?? placeholder.icon
        const tone = tile?.tone ?? placeholder.tone

        return (
          <Card key={placeholder.label} size="sm">
            <CardHeader className="flex-row items-center justify-between gap-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {tile?.label ?? placeholder.label}
              </CardTitle>
              <span
                className={cn(
                  "flex size-8 shrink-0 items-center justify-center rounded-lg",
                  toneClasses[tone]
                )}
              >
                <Icon className="size-4" aria-hidden />
              </span>
            </CardHeader>
            <CardContent className="space-y-1">
              <div className="flex items-baseline gap-2">
                {isLoading ? (
                  <PulseBlock className="h-8 w-20" />
                ) : (
                  <>
                    {/* Chữ số tỉ lệ (không dùng tabular-nums) cho số lớn đứng một mình */}
                    <span className="text-2xl font-semibold tracking-tight">
                      {isError ? "—" : (tile?.value ?? "—")}
                    </span>
                    {delta !== null && !isError ? (
                      <span
                        className={cn(
                          "inline-flex items-center gap-0.5 text-xs font-medium",
                          isGood
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-destructive"
                        )}
                      >
                        <DeltaIcon className="size-3.5" aria-hidden />
                        {isUp ? "+" : ""}
                        {delta.toLocaleString("vi-VN")}%
                      </span>
                    ) : null}
                  </>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                {tile?.hint ?? placeholder.hint} · so với kỳ trước
              </p>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
