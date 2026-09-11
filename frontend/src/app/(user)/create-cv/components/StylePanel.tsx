"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { cn } from "@/lib/utils"

import { FONT_OPTIONS } from "../templates/config"
import { useCv } from "../state/cv-state"
import type { CvFontSize } from "../types"

const FONT_SIZES: { value: CvFontSize; label: string }[] = [
  { value: "small", label: "Nhỏ" },
  { value: "medium", label: "Trung bình" },
  { value: "large", label: "Lớn" },
  { value: "xlarge", label: "Siêu lớn" },
]

const PRESET_COLORS = ["#000000", "#4a4a4a", "#1e3a5f", "#3d1520", "#3d4636"]

/** Global style controls — applied live to whichever template is selected. */
export function StylePanel() {
  const { doc, dispatch } = useCv()
  const { style } = doc
  const patch = (p: Partial<typeof style>) =>
    dispatch({ type: "SET_STYLE", patch: p })

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label className="text-xs font-semibold uppercase text-muted-foreground">
          Font chữ
        </Label>
        <Select
          value={style.fontFamily}
          onValueChange={(v) => v && patch({ fontFamily: v })}
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {FONT_OPTIONS.map((f) => (
              <SelectItem key={f.value} value={f.value}>
                {f.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label className="text-xs font-semibold uppercase text-muted-foreground">
          Cỡ chữ
        </Label>
        <div className="grid grid-cols-4 gap-1">
          {FONT_SIZES.map((s) => (
            <Button
              key={s.value}
              size="sm"
              variant={style.fontSize === s.value ? "default" : "outline"}
              onClick={() => patch({ fontSize: s.value })}
            >
              {s.label}
            </Button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label className="text-xs font-semibold uppercase text-muted-foreground">
          Khoảng cách dòng — {style.lineHeight.toFixed(2)}
        </Label>
        <Slider
          min={1}
          max={2}
          step={0.05}
          value={[style.lineHeight]}
          onValueChange={(v: number[] | number) =>
            patch({ lineHeight: Array.isArray(v) ? v[0] : v })
          }
        />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>1.0</span>
          <span>2.0</span>
        </div>
      </div>

      <ColorField
        label="Màu chủ đề"
        value={style.primaryColor}
        onChange={(c) => patch({ primaryColor: c })}
      />

      <div className="space-y-2">
        <ColorField
          label="Màu phụ (tuỳ chọn)"
          value={style.secondaryColor ?? "#888888"}
          muted={style.secondaryColor === null}
          onChange={(c) => patch({ secondaryColor: c })}
        />
        {style.secondaryColor !== null ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => patch({ secondaryColor: null })}
          >
            Dùng màu tự động từ màu chủ đề
          </Button>
        ) : (
          <p className="text-xs text-muted-foreground">
            Đang tự suy ra từ màu chủ đề — chọn màu để ghi đè.
          </p>
        )}
      </div>
    </div>
  )
}

function ColorField({
  label,
  value,
  muted,
  onChange,
}: {
  label: string
  value: string
  muted?: boolean
  onChange: (hex: string) => void
}) {
  return (
    <div className="space-y-2">
      <Label className="text-xs font-semibold uppercase text-muted-foreground">
        {label}
      </Label>
      <div className="flex gap-1.5">
        {PRESET_COLORS.map((c) => (
          <button
            key={c}
            type="button"
            aria-label={c}
            className={cn(
              "size-7 rounded-full border-2",
              !muted && value.toLowerCase() === c
                ? "border-ring"
                : "border-transparent"
            )}
            style={{ backgroundColor: c }}
            onClick={() => onChange(c)}
          />
        ))}
      </div>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-9 w-12 cursor-pointer rounded border bg-transparent p-0.5"
        />
        <Input
          value={value}
          className={cn("font-mono", muted && "text-muted-foreground")}
          onChange={(e) => {
            const v = e.target.value
            if (/^#[0-9a-fA-F]{6}$/.test(v)) onChange(v)
          }}
        />
      </div>
    </div>
  )
}
