"use client"

import * as React from "react"
import { SearchIcon } from "lucide-react"

import { SkillsSelect } from "@/app/hr/dang-tin-tuyen-dung/_components/fields/skills-select"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { CITY_OPTIONS, DEGREE_LEVELS } from "@/types/talent-search"

export interface TalentFiltersValue {
  // Giữ STRING chứ không phải number: ô number cần biểu diễn được trạng thái
  // rỗng và đang gõ dở. Chỉ ép sang number lúc dựng query params.
  minYears: string
  maxYears: string
  skills: string[]
  degrees: string[]
  cities: string[]
}

export const EMPTY_TALENT_FILTERS: TalentFiltersValue = {
  minYears: "",
  maxYears: "",
  skills: [],
  degrees: [],
  cities: [],
}

interface TalentFiltersProps {
  value: TalentFiltersValue
  onChange: (value: TalentFiltersValue) => void
  onApply: () => void
  onReset: () => void
  isDirty: boolean
  hasActiveFilters: boolean
  disabled?: boolean
}

export default function TalentFilters({
  value,
  onChange,
  onApply,
  onReset,
  isDirty,
  hasActiveFilters,
  disabled = false,
}: TalentFiltersProps) {
  const min = Number(value.minYears)
  const max = Number(value.maxYears)
  const isRangeInvalid =
    value.minYears.trim() !== "" &&
    value.maxYears.trim() !== "" &&
    Number.isFinite(min) &&
    Number.isFinite(max) &&
    min > max

  const canApply = !disabled && isDirty && !isRangeInvalid

  // Enter trong ô số = bấm "Tìm kiếm", đỡ phải với chuột.
  const handleYearsKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" && canApply) {
      event.preventDefault()
      onApply()
    }
  }

  return (
    <div className="rounded-lg border bg-card p-3">
      <div className="flex flex-wrap items-center gap-3">
        {/* 🔍 Nhập kỹ năng (VD: React, Java)... */}
        <div className="flex-1 min-w-[280px]">
          <SkillsSelect
            value={value.skills}
            onChange={(skills) => onChange({ ...value, skills })}
            placeholder="Nhập kỹ năng (VD: React, Java)..."
            disabled={disabled}
            className="min-h-9"
          />
        </div>

        {/* [ Min ] - [ Max ] năm kinh nghiệm */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-md font-medium text-muted-foreground whitespace-nowrap">
            Năm kinh nghiệm:
          </span>
          <Input
            id="talent-min-years"
            type="number"
            min={0}
            inputMode="numeric"
            className="h-9 w-20"
            placeholder="Min"
            title="Số năm kinh nghiệm tối thiểu"
            value={value.minYears}
            disabled={disabled}
            onKeyDown={handleYearsKeyDown}
            onChange={(event) =>
              onChange({ ...value, minYears: event.target.value })
            }
          />
          <span className="text-muted-foreground select-none font-medium">-</span>
          <Input
            id="talent-max-years"
            type="number"
            min={0}
            inputMode="numeric"
            className="h-9 w-20"
            placeholder="Max"
            title="Số năm kinh nghiệm tối đa"
            value={value.maxYears}
            disabled={disabled}
            onKeyDown={handleYearsKeyDown}
            onChange={(event) =>
              onChange({ ...value, maxYears: event.target.value })
            }
          />
        </div>

        {/* [ Xóa filter ] [ 🔍 Tìm kiếm ] */}
        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="outline"
            onClick={onReset}
            disabled={disabled || !hasActiveFilters}
            className="h-9"
          >
            Xóa filter
          </Button>
          <Button
            onClick={onApply}
            disabled={!canApply}
            className="h-9 gap-1.5"
          >
            <SearchIcon className="size-4" />
            Tìm kiếm
          </Button>
        </div>
      </div>

      {/* [ Bằng cấp: ] [Trung học][Cao đẳng][Đại học][Thạc sĩ][Tiến sĩ][Khác] */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-md font-medium text-muted-foreground whitespace-nowrap">
          Bằng cấp:
        </span>
        <ToggleGroup
          type="multiple"
          variant="outline"
          size="sm"
          value={value.degrees}
          onValueChange={(degrees) => onChange({ ...value, degrees })}
          disabled={disabled}
        >
          {DEGREE_LEVELS.map((level) => (
            <ToggleGroupItem key={level.value} value={level.value}>
              {level.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      {/* [ Thành phố: ] [Ha Noi][Ho Chi Minh][Da Nang] */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-md font-medium text-muted-foreground whitespace-nowrap">
          Thành phố:
        </span>
        <ToggleGroup
          type="multiple"
          variant="outline"
          size="sm"
          value={value.cities}
          onValueChange={(cities) => onChange({ ...value, cities })}
          disabled={disabled}
        >
          {CITY_OPTIONS.map((city) => (
            <ToggleGroupItem key={city.value} value={city.value}>
              {city.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      {isRangeInvalid && (
        <p className="mt-2 text-xs text-destructive">
          Số năm tối thiểu đang lớn hơn tối đa.
        </p>
      )}
    </div>
  )
}
