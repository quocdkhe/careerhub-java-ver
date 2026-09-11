"use client"

import * as React from "react"
import { CheckCircle2Icon, Loader2Icon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Slider } from "@/components/ui/slider"
import type {
  HrScoreWeights,
  ScoreWeightsUpdateResult,
} from "@/types/hr-recruitment"

// Mirrors the AI service's default weights (app/config.py) — used to seed
// the sliders when a job has no custom score_weights saved yet.
export const DEFAULT_SCORE_WEIGHTS: HrScoreWeights = {
  semantic: 0.3,
  skills: 0.35,
  experience: 0.2,
  education: 0.1,
  location: 0.05,
}

const WEIGHT_FIELDS: { key: keyof HrScoreWeights; label: string }[] = [
  { key: "semantic", label: "Phù hợp tổng thể" },
  { key: "skills", label: "Kỹ năng" },
  { key: "experience", label: "Kinh nghiệm" },
  { key: "education", label: "Học vấn" },
  { key: "location", label: "Vị trí" },
]

type WeightPercents = Record<keyof HrScoreWeights, number>

const toPercents = (weights: HrScoreWeights): WeightPercents => ({
  semantic: Math.round(weights.semantic * 100),
  skills: Math.round(weights.skills * 100),
  experience: Math.round(weights.experience * 100),
  education: Math.round(weights.education * 100),
  location: Math.round(weights.location * 100),
})

const fromPercents = (percents: WeightPercents): HrScoreWeights => ({
  semantic: percents.semantic / 100,
  skills: percents.skills / 100,
  experience: percents.experience / 100,
  education: percents.education / 100,
  location: percents.location / 100,
})

interface WeightAdjustmentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  jobTitle?: string | null
  weights: HrScoreWeights | null
  isSaving?: boolean
  result?: ScoreWeightsUpdateResult | null
  onSave: (weights: HrScoreWeights) => void
}

export default function WeightAdjustmentDialog({
  open,
  onOpenChange,
  jobTitle,
  weights,
  isSaving = false,
  result = null,
  onSave,
}: WeightAdjustmentDialogProps) {
  const initialPercents = React.useMemo(
    () => toPercents(weights ?? DEFAULT_SCORE_WEIGHTS),
    [weights]
  )
  const [percents, setPercents] = React.useState<WeightPercents>(initialPercents)

  React.useEffect(() => {
    if (open) {
      setPercents(initialPercents)
    }
  }, [open, initialPercents])

  const total = WEIGHT_FIELDS.reduce((sum, field) => sum + percents[field.key], 0)
  const isBalanced = total === 100

  const setFieldValue = (key: keyof HrScoreWeights, value: number) => {
    const clamped = Math.min(100, Math.max(0, value))
    setPercents((current) => ({ ...current, [key]: clamped }))
  }

  const handleSliderChange = (key: keyof HrScoreWeights, value: number[]) => {
    setFieldValue(key, value[0] ?? 0)
  }

  const handleInputChange = (
    key: keyof HrScoreWeights,
    rawValue: string
  ) => {
    const parsed = Number(rawValue)
    setFieldValue(key, Number.isFinite(parsed) ? parsed : 0)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Điều chỉnh trọng số chấm điểm</DialogTitle>
          <DialogDescription>
            {jobTitle
              ? `Áp dụng cho vị trí "${jobTitle}"`
              : "Áp dụng cho vị trí đang chọn"}
            . Trọng số quyết định mức độ ảnh hưởng của từng tiêu chí lên điểm
            phù hợp tổng khi AI chấm CV.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          {WEIGHT_FIELDS.map((field) => (
            <div key={field.key} className="space-y-2">
              <div className="flex items-center justify-between gap-3">
                <span className="font-medium">{field.label}</span>
                <div className="flex items-center gap-1">
                  <Input
                    type="number"
                    min={0}
                    max={100}
                    step={5}
                    value={percents[field.key]}
                    disabled={isSaving}
                    onChange={(event) =>
                      handleInputChange(field.key, event.target.value)
                    }
                    className="h-8 w-16 px-2 text-right tabular-nums"
                  />
                  <span className="text-muted-foreground">%</span>
                </div>
              </div>
              <Slider
                value={[percents[field.key]]}
                min={0}
                max={100}
                step={5}
                disabled={isSaving}
                onValueChange={(value) => handleSliderChange(field.key, value)}
              />
            </div>
          ))}
        </div>

        <div
          className={
            "flex items-center justify-between rounded-lg border px-3 py-2 text-sm " +
            (isBalanced
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
              : "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400")
          }
        >
          <span>Tổng trọng số</span>
          <span className="font-medium tabular-nums">{total}%</span>
        </div>
        {!isBalanced && (
          <p className="-mt-3 text-xs text-muted-foreground">
            Tổng trọng số cần bằng 100% để áp dụng.
          </p>
        )}

        {isSaving && (
          <div className="flex items-center gap-2 rounded-lg border border-blue-500/30 bg-blue-500/10 px-3 py-2 text-sm text-blue-600 dark:text-blue-400">
            <Loader2Icon className="size-4 animate-spin" />
            <span>
              Đang tính lại điểm cho các ứng viên với trọng số mới, vui lòng
              đợi...
            </span>
          </div>
        )}

        {!isSaving && result && (
          <div className="flex items-start gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-600 dark:text-emerald-400">
            <CheckCircle2Icon className="mt-0.5 size-4 shrink-0" />
            <span>
              Đã tính lại điểm cho {result.rescoredCount}/
              {result.totalCandidates} ứng viên với trọng số mới.
              {result.failedCount > 0
                ? ` ${result.failedCount} ứng viên chưa tính lại được, vui lòng thử lại sau.`
                : ""}
            </span>
          </div>
        )}

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSaving}
          >
            {result ? "Đóng" : "Hủy"}
          </Button>
          <Button
            onClick={() => onSave(fromPercents(percents))}
            disabled={!isBalanced || isSaving}
          >
            {isSaving ? "Đang tính lại điểm..." : "Lưu thay đổi"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
