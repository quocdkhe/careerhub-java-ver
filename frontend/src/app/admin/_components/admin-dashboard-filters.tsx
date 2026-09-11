"use client"

import { subDays, subMonths } from "date-fns"
import { CalendarIcon } from "lucide-react"
import * as React from "react"
import type { DateRange } from "react-day-picker"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

export type AdminDashboardPreset = "today" | "7d" | "30d" | "12m" | "custom"

export type AdminDashboardFilterValue = {
  preset: AdminDashboardPreset
  /** "yyyy-MM-dd" theo lịch địa phương — dùng làm tham số query gửi lên API. */
  from: string
  /** "yyyy-MM-dd", inclusive. */
  to: string
}

const presetOptions: { value: AdminDashboardPreset; label: string }[] = [
  { value: "today", label: "Hôm nay" },
  { value: "7d", label: "7 ngày" },
  { value: "30d", label: "30 ngày" },
  { value: "12m", label: "12 tháng" },
  { value: "custom", label: "Tùy chọn" },
]

/**
 * Định dạng theo các thành phần ngày ĐỊA PHƯƠNG, không dùng toISOString():
 * toISOString() đổi sang UTC nên với giờ Việt Nam sẽ lùi mất một ngày ở những
 * thời điểm đầu ngày. Cùng quy ước với dashboard HR.
 */
export function toDateParam(date: Date) {
  const year = date.getFullYear()
  const month = `${date.getMonth() + 1}`.padStart(2, "0")
  const day = `${date.getDate()}`.padStart(2, "0")
  return `${year}-${month}-${day}`
}

function fromDateParam(value: string) {
  const [year, month, day] = value.split("-").map(Number)
  return new Date(year, month - 1, day)
}

export function rangeForPreset(preset: Exclude<AdminDashboardPreset, "custom">) {
  const today = new Date()

  const from = {
    today: today,
    "7d": subDays(today, 6),
    "30d": subDays(today, 29),
    // 11 tháng trước + tháng hiện tại = 12 cột tháng.
    "12m": subMonths(today, 11),
  }[preset]

  return { from: toDateParam(from), to: toDateParam(today) }
}

export function defaultFilterValue(): AdminDashboardFilterValue {
  return { preset: "30d", ...rangeForPreset("30d") }
}

const displayFormatter = new Intl.DateTimeFormat("vi-VN", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
})

type AdminDashboardFiltersProps = {
  value: AdminDashboardFilterValue
  onChange: (value: AdminDashboardFilterValue) => void
}

export function AdminDashboardFilters({
  value,
  onChange,
}: AdminDashboardFiltersProps) {
  const [calendarOpen, setCalendarOpen] = React.useState(false)

  const committedRange: DateRange = {
    from: fromDateParam(value.from),
    to: fromDateParam(value.to),
  }

  // Khoảng đang chọn dở, chỉ tồn tại khi popover mở. Không commit từng cú bấm để
  // dashboard không nháy sang khoảng một ngày rồi mới nhảy về khoảng thật.
  const [draftRange, setDraftRange] = React.useState<DateRange | undefined>(
    committedRange
  )

  // Với resetOnSelect, cú bấm đầu tiên luôn mở một khoảng mới -> chỉ khi đã có
  // from mà chưa có to mới là đang chờ chọn đầu còn lại.
  const isPickingEnd = Boolean(draftRange?.from && !draftRange.to)

  function handleCalendarOpenChange(open: boolean) {
    setCalendarOpen(open)
    // Mở lại thì luôn bắt đầu từ khoảng đang áp dụng, bỏ mọi thao tác dở dang.
    if (open) setDraftRange(committedRange)
  }

  function handlePresetChange(next: string) {
    // ToggleGroup single trả về "" khi bấm lại mục đang chọn — bỏ qua để luôn
    // còn đúng một khoảng thời gian được chọn.
    if (!next) return

    const preset = next as AdminDashboardPreset

    if (preset === "custom") {
      onChange({ ...value, preset })
      handleCalendarOpenChange(true)
      return
    }

    onChange({ ...value, preset, ...rangeForPreset(preset) })
  }

  function handleRangeSelect(range: DateRange | undefined, triggerDate: Date) {
    // Bấm lại đúng ngày vừa chọn thì react-day-picker xoá sạch lựa chọn (hành vi
    // của resetOnSelect khi required = false). Người dùng lại đang muốn chọn
    // đúng một ngày đó, nên diễn giải lại thao tác thay vì để im không phản hồi.
    const next: DateRange = range?.from
      ? range
      : { from: triggerDate, to: triggerDate }

    setDraftRange(next)

    // Chỉ áp dụng khi đã chọn đủ hai đầu. Bấm lần đầu (resetOnSelect) chỉ đặt
    // from nên popover vẫn mở để chọn tiếp ngày kết thúc.
    if (!next.from || !next.to) return

    onChange({
      ...value,
      preset: "custom",
      from: toDateParam(next.from),
      to: toDateParam(next.to),
    })

    setCalendarOpen(false)
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <ToggleGroup
        type="single"
        variant="outline"
        spacing={0}
        value={value.preset}
        onValueChange={handlePresetChange}
      >
        {presetOptions.map((option) => (
          <ToggleGroupItem
            key={option.value}
            value={option.value}
            aria-label={option.label}
          >
            {option.value === "custom" ? (
              <CalendarIcon data-icon="inline-start" />
            ) : null}
            {option.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>

      <Popover open={calendarOpen} onOpenChange={handleCalendarOpenChange}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            className={cn(
              "font-normal text-muted-foreground",
              value.preset === "custom" && "text-foreground"
            )}
          >
            <CalendarIcon data-icon="inline-start" />
            {displayFormatter.format(committedRange.from!)} –{" "}
            {displayFormatter.format(committedRange.to!)}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <div className="flex items-center justify-between gap-4 border-b px-3 py-2">
            <p className="text-sm font-medium">
              {isPickingEnd ? "Chọn ngày kết thúc" : "Chọn ngày bắt đầu"}
            </p>
            <p className="text-xs text-muted-foreground">
              {isPickingEnd
                ? displayFormatter.format(draftRange!.from!)
                : "Bấm hai lần để chọn khoảng"}
            </p>
          </div>
          <Calendar
            mode="range"
            numberOfMonths={2}
            defaultMonth={committedRange.from}
            selected={draftRange}
            // Bắt buộc: nếu không, cú bấm đầu tiên lên một khoảng đã đủ hai đầu
            // sẽ được hiểu là chỉnh khoảng cũ và trả về ngay range.to, khiến
            // popover đóng chỉ sau một cú bấm.
            resetOnSelect
            disabled={{ after: new Date() }}
            onSelect={handleRangeSelect}
          />
        </PopoverContent>
      </Popover>
    </div>
  )
}
