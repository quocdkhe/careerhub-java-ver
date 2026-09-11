import {
  Building2Icon,
  FileTextIcon,
  BriefcaseBusinessIcon,
  TrendingDownIcon,
  TrendingUpIcon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import type { AdminStatDelta, AdminSummary } from "@/types/admin-dashboard"

import { PulseBlock } from "./dashboard-state"

/**
 * Màu nhận diện cho từng thẻ, chỉ để phân biệt — không mã hoá giá trị. Bộ 4 màu
 * này giống bộ ở dashboard HR (đã kiểm tra tương phản trên cả nền sáng/tối).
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

const numberFormatter = new Intl.NumberFormat("vi-VN")

type StatTile = {
  label: string
  value: string
  hint: string
  delta: AdminStatDelta
  icon: LucideIcon
  tone: TileTone
}

function buildTiles(summary: AdminSummary): StatTile[] {
  return [
    {
      label: "Tổng người dùng",
      value: numberFormatter.format(summary.totalUsers),
      hint: `${numberFormatter.format(summary.candidateCount)} ứng viên · ${numberFormatter.format(summary.hrCount)} HR`,
      delta: summary.usersDelta,
      icon: UsersIcon,
      tone: "blue",
    },
    {
      label: "Công ty",
      value: numberFormatter.format(summary.totalCompanies),
      hint: `${numberFormatter.format(summary.pendingCompanies)} đang chờ duyệt`,
      delta: summary.companiesDelta,
      icon: Building2Icon,
      tone: "green",
    },
    {
      label: "Tin tuyển dụng",
      value: numberFormatter.format(summary.totalJobs),
      hint: `${numberFormatter.format(summary.activeJobs)} đang mở`,
      delta: summary.jobsDelta,
      icon: BriefcaseBusinessIcon,
      tone: "magenta",
    },
    {
      label: "Hồ sơ ứng tuyển",
      value: numberFormatter.format(summary.totalApplications),
      hint: "Trên toàn hệ thống",
      delta: summary.applicationsDelta,
      icon: FileTextIcon,
      tone: "yellow",
    },
  ]
}

const placeholderTiles: Pick<StatTile, "label" | "icon" | "tone" | "hint">[] = [
  { label: "Tổng người dùng", icon: UsersIcon, tone: "blue", hint: "Ứng viên và HR" },
  { label: "Công ty", icon: Building2Icon, tone: "green", hint: "Đang chờ duyệt" },
  { label: "Tin tuyển dụng", icon: BriefcaseBusinessIcon, tone: "magenta", hint: "Đang mở" },
  { label: "Hồ sơ ứng tuyển", icon: FileTextIcon, tone: "yellow", hint: "Trên toàn hệ thống" },
]

type AdminStatCardsProps = {
  summary: AdminSummary | null
  isLoading: boolean
  isError: boolean
}

export function AdminStatCards({
  summary,
  isLoading,
  isError,
}: AdminStatCardsProps) {
  // Luôn dựng đủ 4 thẻ để bố cục không nhảy giữa các trạng thái.
  const tiles = summary ? buildTiles(summary) : null

  return (
    <div className="grid gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
      {placeholderTiles.map((placeholder, index) => {
        const tile = tiles?.[index]
        const delta = tile?.delta.value ?? null
        const isUp = (delta ?? 0) >= 0
        const isGood = tile
          ? delta === null
            ? true
            : isUp === tile.delta.upIsGood
          : true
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
