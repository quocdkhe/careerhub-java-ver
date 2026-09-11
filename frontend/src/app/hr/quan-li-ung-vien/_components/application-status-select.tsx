"use client"

import * as React from "react"
import { CheckIcon } from "lucide-react"
import { Select as SelectPrimitive } from "radix-ui"

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"
import { ApplicationStatus } from "@/types/hr-recruitment"

export const statusOptions = [
  { label: "Phù hợp", value: ApplicationStatus.Matched },
  { label: "Chưa phù hợp", value: ApplicationStatus.NotMatched },
  { label: "Phỏng vấn", value: ApplicationStatus.Interview },
  { label: "Đề nghị", value: ApplicationStatus.Offer },
  { label: "Đã tuyển", value: ApplicationStatus.Hired },
  { label: "Từ chối", value: ApplicationStatus.Failed },
] as const

export const isReceivedCvGroup = (status: ApplicationStatus | null | undefined) =>
  status === ApplicationStatus.Matched || status === ApplicationStatus.NotMatched

export const getStatusLabel = (status: ApplicationStatus | null | undefined) =>
  statusOptions.find((option) => option.value === status)?.label ?? "Chưa xử lý"

/** Màu badge trạng thái, dùng ở thẻ ứng viên — cùng bộ nhãn với dropdown ở trên. */
const statusBadgeClassNames: Record<ApplicationStatus, string> = {
  [ApplicationStatus.Matched]:
    "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  [ApplicationStatus.NotMatched]:
    "border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400",
  [ApplicationStatus.Interview]:
    "border-sky-500/30 bg-sky-500/10 text-sky-600 dark:text-sky-400",
  [ApplicationStatus.Offer]:
    "border-violet-500/30 bg-violet-500/10 text-violet-600 dark:text-violet-400",
  [ApplicationStatus.Hired]:
    "border-emerald-600/30 bg-emerald-600/10 text-emerald-700 dark:text-emerald-400",
  [ApplicationStatus.Failed]:
    "border-neutral-500/30 bg-neutral-500/10 text-neutral-600 dark:text-neutral-400",
}

const pendingStatusBadgeClassName =
  "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400"

export const getStatusBadge = (status: ApplicationStatus | null | undefined) =>
  status
    ? { label: getStatusLabel(status), className: statusBadgeClassNames[status] }
    : { label: "Đang chờ", className: pendingStatusBadgeClassName }

/**
 * Biến thể của SelectItem hiển thị chỉ báo dạng radio (chấm tròn) bên trái thay
 * vì dấu tick bên phải — dùng cho các lựa chọn con trong một nhóm trạng thái
 * (vd. Phù hợp / Chưa phù hợp đều thuộc nhóm "Đã nhận CV").
 */
function SelectRadioItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Item>) {
  return (
    <SelectPrimitive.Item
      data-slot="select-radio-item"
      className={cn(
        "group relative flex w-full cursor-default items-center gap-2.5 rounded-lg bg-muted/40 py-2 pr-3 pl-9 text-sm outline-hidden select-none focus:bg-accent focus:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50",
        className
      )}
      {...props}
    >
      <span className="pointer-events-none absolute left-3 flex size-4 items-center justify-center rounded-full border border-muted-foreground/40 group-data-[state=checked]:border-primary">
        <SelectPrimitive.ItemIndicator>
          <span className="block size-2 rounded-full bg-primary" />
        </SelectPrimitive.ItemIndicator>
      </span>
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    </SelectPrimitive.Item>
  )
}

interface ApplicationStatusSelectProps {
  value: ApplicationStatus | undefined
  onValueChange: (status: ApplicationStatus) => void
  disabled?: boolean
  triggerClassName?: string
  placeholder?: string
}

/**
 * Dropdown chọn trạng thái đơn ứng tuyển, dùng chung cho drawer chi tiết và thẻ
 * ứng viên. Nhóm "Đã nhận CV" gộp Phù hợp/Chưa phù hợp thành lựa chọn con dạng
 * radio; các trạng thái còn lại hiển thị phẳng bên dưới.
 */
export function ApplicationStatusSelect({
  value,
  onValueChange,
  disabled,
  triggerClassName,
  placeholder = "Chọn trạng thái",
}: ApplicationStatusSelectProps) {
  return (
    <Select
      value={value}
      onValueChange={(status) => onValueChange(status as ApplicationStatus)}
      disabled={disabled}
    >
      <SelectTrigger className={cn("w-44", triggerClassName)}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent
        align="end"
        position="popper"
        side="top"
        sideOffset={8}
        className="max-h-none"
      >
        <SelectGroup className="rounded-xl bg-muted/40 p-1">
          <SelectLabel className="flex items-center justify-between gap-2 rounded-lg bg-muted font-semibold text-foreground">
            Đã nhận CV
            {isReceivedCvGroup(value) && (
              <CheckIcon className="size-3.5 text-emerald-600" />
            )}
          </SelectLabel>
          <SelectRadioItem value={ApplicationStatus.Matched}>
            Phù hợp
          </SelectRadioItem>
          <SelectRadioItem value={ApplicationStatus.NotMatched}>
            Chưa phù hợp
          </SelectRadioItem>
        </SelectGroup>
        <SelectSeparator />
        {statusOptions
          .filter((option) => !isReceivedCvGroup(option.value))
          .map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
      </SelectContent>
    </Select>
  )
}
