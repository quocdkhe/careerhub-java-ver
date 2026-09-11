"use client"

import { StickyNoteIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { SectionHeading } from "./talent-detail-sections"

interface TalentDetailNoteProps {
  noteValue: string
  maxLength: number
  hasNoteChange: boolean
  isPending: boolean
  isDisabled: boolean
  onChange: (value: string) => void
  onSave: () => void
  onClose: () => void
}

export function TalentDetailNote({
  noteValue,
  maxLength,
  hasNoteChange,
  isPending,
  isDisabled,
  onChange,
  onSave,
  onClose,
}: TalentDetailNoteProps) {
  return (
    <div className="flex flex-col gap-3 px-6 py-3.5 lg:flex-row lg:items-end">
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <SectionHeading icon={<StickyNoteIcon />}>
            Ghi chú cá nhân (chỉ bạn thấy)
          </SectionHeading>
          <span className="text-xs tabular-nums text-muted-foreground">
            {noteValue.length}/{maxLength}
          </span>
        </div>
        <Textarea
          value={noteValue}
          maxLength={maxLength}
          rows={2}
          placeholder="Nhập nhận xét hoặc ghi chú riêng về ứng viên..."
          disabled={isDisabled || isPending}
          className="resize-none text-xs"
          onChange={(e) => onChange(e.target.value)}
        />
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <Button
          onClick={onSave}
          disabled={!hasNoteChange || isPending}
          size="sm"
        >
          {isPending ? "Đang lưu..." : "Lưu ghi chú"}
        </Button>
        <Button variant="outline" size="sm" onClick={onClose}>
          Đóng
        </Button>
      </div>
    </div>
  )
}
