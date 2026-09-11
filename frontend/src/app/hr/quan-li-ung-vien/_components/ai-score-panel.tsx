"use client"

import * as React from "react"
import {
  AlertTriangleIcon,
  CheckCircle2Icon,
  CircleIcon,
  MinusCircleIcon,
  RefreshCwIcon,
  SparklesIcon,
  XCircleIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import type { HrRecruitmentApplicationScore } from "@/types/hr-recruitment"

type Tone = "good" | "warning" | "critical" | "neutral"

const toneTextClass: Record<Tone, string> = {
  good: "text-emerald-600 dark:text-emerald-400",
  warning: "text-amber-600 dark:text-amber-400",
  critical: "text-red-600 dark:text-red-400",
  neutral: "text-muted-foreground",
}

const toneRingStrokeClass: Record<Tone, string> = {
  good: "stroke-emerald-500",
  warning: "stroke-amber-500",
  critical: "stroke-red-500",
  neutral: "stroke-muted-foreground",
}

const toneBadgeClass: Record<Tone, string> = {
  good: "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  warning: "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400",
  critical: "border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400",
  neutral: "border-border bg-muted text-muted-foreground",
}

const scoreTone = (value: number): Tone => {
  if (value >= 70) return "good"
  if (value >= 40) return "warning"
  return "critical"
}

// FastAPI (evaluator.py) trả về verdict dạng mã tiếng Anh, không dịch sẵn —
// map nhãn hiển thị + tone theo đúng từng mã, tra thẳng theo enum thay vì
// đoán qua từ khoá tiếng Việt trong chuỗi (dữ liệu gốc luôn là tiếng Anh nên
// cách đoán theo từ khoá không bao giờ khớp).
const EDUCATION_VERDICT_LABELS: Record<string, string> = {
  not_required: "JD không yêu cầu bằng cấp cụ thể",
  exceeds: "Bằng cấp vượt yêu cầu",
  meets: "Bằng cấp đáp ứng yêu cầu",
  below: "Bằng cấp chưa đủ yêu cầu",
}

const EDUCATION_VERDICT_TONE: Record<string, Tone> = {
  not_required: "neutral",
  exceeds: "good",
  meets: "good",
  below: "critical",
}

const translateVerdict = (
  labels: Record<string, string>,
  code: string | null
): string | null => {
  if (!code) return null
  return labels[code] ?? code
}

const verdictTone = (tones: Record<string, Tone>, code: string | null): Tone =>
  (code && tones[code]) || "neutral"

// Điểm vị trí (D5) chỉ trả về dạng số từ FastAPI (0-100), không kèm nhận xét
// dạng chữ như các tiêu chí khác — nhãn dưới đây được suy ra ở FE dựa trên
// cùng ngưỡng với ScoreRing, phản ánh công thức score_location(): remote hoặc
// ứng viên sẵn sàng chuyển chỗ ở → tối đa; còn lại tính theo thời gian di
// chuyển ước tính so với hình thức làm việc (onsite/hybrid) của JD.
const locationVerdictLabel = (value: number): string => {
  if (value >= 85) return "Rất thuận tiện di chuyển"
  if (value >= 70) return "Thuận tiện di chuyển"
  if (value >= 40) return "Khoảng cách cần cân nhắc"
  return "Khoảng cách xa, khó di chuyển"
}

function ScoreRing({ label, value }: { label: string; value: number }) {
  const tone = scoreTone(value)
  const radius = 42
  const circumference = 2 * Math.PI * radius
  const clamped = Math.min(Math.max(value, 0), 100)
  const offset = circumference * (1 - clamped / 100)

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative flex size-20 items-center justify-center">
        <svg viewBox="0 0 100 100" className="size-20 -rotate-90">
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            strokeWidth="8"
            className="stroke-muted"
          />
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className={`${toneRingStrokeClass[tone]} transition-[stroke-dashoffset]`}
          />
        </svg>
        <span className="absolute text-base font-semibold">
          {Math.round(clamped)}
        </span>
      </div>
      <span className="text-sm text-muted-foreground">{label}</span>
    </div>
  )
}

function VerdictRow({
  label,
  verdict,
  detail,
  tone,
}: {
  label: string
  verdict: string | null
  detail?: string | null
  tone: Tone
}) {
  if (!verdict) {
    return null
  }

  const Icon =
    tone === "good"
      ? CheckCircle2Icon
      : tone === "critical"
        ? XCircleIcon
        : tone === "warning"
          ? AlertTriangleIcon
          : CircleIcon

  return (
    <div className="flex gap-3">
      <Icon className={`mt-0.5 size-4 shrink-0 ${toneTextClass[tone]}`} />
      <div className="min-w-0">
        <span className="font-medium">{label}: </span>
        <span className={toneTextClass[tone]}>{verdict}</span>
        {detail ? (
          <p className="mt-1 text-sm text-muted-foreground">{detail}</p>
        ) : null}
      </div>
    </div>
  )
}

function SkillChip({
  label,
  tone,
  icon: Icon,
}: {
  label: string
  tone: Tone
  icon: React.ComponentType<{ className?: string }>
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${toneBadgeClass[tone]}`}
    >
      <Icon className="size-3.5" />
      {label}
    </span>
  )
}

function SkillGroup({
  title,
  skills,
  tone,
  icon,
}: {
  title: string
  skills: string[]
  tone: Tone
  icon: React.ComponentType<{ className?: string }>
}) {
  if (skills.length === 0) {
    return null
  }

  return (
    <div className="mt-4 first:mt-0">
      <div className="mb-2 text-sm text-muted-foreground">{title}</div>
      <div className="flex flex-wrap gap-2">
        {skills.map((skill) => (
          <SkillChip key={skill} label={skill} tone={tone} icon={icon} />
        ))}
      </div>
    </div>
  )
}

interface AiScorePanelProps {
  score: HrRecruitmentApplicationScore | null
  candidateLocation?: string | null
  candidateEducation?: string | null
  onGenerateNarrative?: () => void
  isGeneratingNarrative?: boolean
  onRescore?: () => void
  isRescoring?: boolean
}

export default function AiScorePanel({
  score,
  candidateLocation,
  candidateEducation,
  onGenerateNarrative,
  isGeneratingNarrative = false,
  onRescore,
  isRescoring = false,
}: AiScorePanelProps) {
  if (!score) {
    return (
      <div className="space-y-4 rounded-lg border p-5 text-sm text-muted-foreground">
        <p>
          Chưa có đủ dữ liệu để AI đánh giá độ phù hợp cho ứng viên này (CV
          hoặc JD chưa được phân tích).
        </p>
        {onRescore ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRescore}
            disabled={isRescoring}
          >
            <RefreshCwIcon className={isRescoring ? "animate-spin" : ""} />
          </Button>
        ) : null}
      </div>
    )
  }

  const matchedSkills = score.skillDetails
    .filter((detail) => detail.status === "matched")
    .map((detail) => detail.skill)

  // locationScore luôn có sẵn (số, mặc định 0) nên phần đánh giá vị trí luôn
  // hiển thị, không cần gộp vào điều kiện hasVerdictSection như các mục khác.

  return (
    <div className="space-y-6">
      <div className="rounded-lg border p-5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-muted-foreground">
            <SparklesIcon className="size-4" />
            Điểm phù hợp tổng
          </div>
          {onRescore ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onRescore}
              disabled={isRescoring}
            >
              <RefreshCwIcon className={isRescoring ? "animate-spin" : ""} />
            </Button>
          ) : null}
        </div>
        <div className="mt-6 flex items-baseline gap-1">
          <span className="text-4xl font-semibold">
            {score.totalScore.toFixed(1)}
          </span>
          <span className="text-muted-foreground">/100</span>
        </div>
        <Progress value={score.totalScore} className="mt-4" />

        <div className="mt-6 border-t pt-5">
          <h3 className="text-sm font-medium text-muted-foreground">
            Chi tiết điểm số
          </h3>
          <div className="mt-4 flex flex-wrap justify-between gap-4">
            <ScoreRing label="Kỹ năng" value={score.skillsScore} />
            <ScoreRing label="Kinh nghiệm" value={score.experienceScore} />
            <ScoreRing label="Học vấn" value={score.educationScore} />
            <ScoreRing label="Ngữ nghĩa" value={score.semanticScore} />
            <ScoreRing label="Địa điểm" value={score.locationScore} />
          </div>
        </div>

        <div className="mt-6 space-y-4 border-t pt-5">
          <h3 className="text-sm font-medium text-muted-foreground">
            Đánh giá chi tiết
          </h3>
          <VerdictRow
            label="Vị trí"
            verdict={locationVerdictLabel(score.locationScore)}
            detail={candidateLocation ? `Ứng viên ở ${candidateLocation}` : null}
            tone={scoreTone(score.locationScore)}
          />
          <VerdictRow
            label="Kinh nghiệm"
            verdict={score.experienceDetail}
            tone="neutral"
          />
          <VerdictRow
            label="Học vấn"
            verdict={translateVerdict(
              EDUCATION_VERDICT_LABELS,
              score.educationVerdict
            )}
            detail={
              candidateEducation ? `Ứng viên có: ${candidateEducation}` : null
            }
            tone={verdictTone(EDUCATION_VERDICT_TONE, score.educationVerdict)}
          />
        </div>
      </div>

      <div className="rounded-lg border p-5">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">Kỹ năng</h3>
          <span className="text-sm text-muted-foreground">
            Khớp {score.skillMatchRate.toFixed(1)}%
          </span>
        </div>

        <SkillGroup
          title="Khớp với JD"
          skills={matchedSkills}
          tone="good"
          icon={CheckCircle2Icon}
        />
        <SkillGroup
          title="Bonus skill"
          skills={score.bonusSkills}
          tone="neutral"
          icon={CheckCircle2Icon}
        />
        <SkillGroup
          title="Thiếu — bắt buộc"
          skills={score.missingMustHaveSkills}
          tone="critical"
          icon={XCircleIcon}
        />
        <SkillGroup
          title="Thiếu — ưu tiên"
          skills={score.missingPreferredSkills}
          tone="warning"
          icon={MinusCircleIcon}
        />
      </div>

      {!score.isValidCv ? (
        <div className="flex items-center gap-3 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-600 dark:text-red-400">
          <AlertTriangleIcon className="size-4 shrink-0" />
          File CV của ứng viên này có vẻ không phải là một CV/hồ sơ ứng tuyển
          hợp lệ — hãy kiểm tra lại trước khi ra quyết định dựa trên điểm số
          này.
        </div>
      ) : null}

      <div className="rounded-lg border bg-muted/30 p-5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 font-semibold">
            <SparklesIcon className="size-4" />
            Đánh giá từ AI
          </div>
          {onGenerateNarrative ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onGenerateNarrative}
              disabled={isGeneratingNarrative}
            >
              {isGeneratingNarrative
                ? "Đang tạo..."
                : score.narrative
                  ? "Tạo gợi ý mới"
                  : "Tạo gợi ý AI"}
            </Button>
          ) : null}
        </div>
        {score.narrative ? (
          <p className="mt-3 leading-7 text-muted-foreground">
            {score.narrative}
          </p>
        ) : (
          <p className="mt-3 text-sm text-muted-foreground">
            Chưa có gợi ý từ AI cho ứng viên này. Nhấn &quot;Tạo gợi ý AI&quot;
            để yêu cầu AI viết nhận xét.
          </p>
        )}
      </div>
    </div>
  )
}
