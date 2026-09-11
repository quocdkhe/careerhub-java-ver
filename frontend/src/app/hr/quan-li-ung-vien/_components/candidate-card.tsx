import * as React from "react"
import {
  AlertTriangleIcon,
  CalendarIcon,
  EyeIcon,
  FileTextIcon,
  MailIcon,
  MessageCircleIcon,
  PhoneIcon,
} from "lucide-react"
import { format } from "date-fns"
import { useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import {
  hrRecruitmentQueryKeys,
  useUpdateApplicationStatusMutation,
} from "@/api/hr-recruitment.api"
import { getErrorMessage } from "@/app/hr/_components/dashboard-state"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import SkillBadges from "@/components/common/skill-badges"
import {
  ApplicationStatus,
  type HrRecruitmentCandidate,
} from "@/types/hr-recruitment"
import {
  ApplicationStatusSelect,
  getStatusBadge,
} from "./application-status-select"

const getInitials = (name: string | null | undefined) => {
  if (!name) {
    return "UV"
  }

  return name
    .split(" ")
    .filter(Boolean)
    .slice(-2)
    .map((part) => part[0])
    .join("")
    .toUpperCase()
}

const getScoreTone = (score: number | null) => {
  if (score === null) {
    return {
      label: "Chưa có",
      textClass: "text-muted-foreground",
      ringClass: "border-muted-foreground/30",
      badgeClass: "border-border bg-muted text-muted-foreground",
    }
  }
  if (score >= 85) {
    return {
      label: "Xuất sắc",
      textClass: "text-emerald-600 dark:text-emerald-400",
      ringClass: "border-emerald-500/40",
      badgeClass:
        "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    }
  }
  if (score >= 70) {
    return {
      label: "Tốt",
      textClass: "text-sky-600 dark:text-sky-400",
      ringClass: "border-sky-500/40",
      badgeClass:
        "border-sky-500/30 bg-sky-500/10 text-sky-600 dark:text-sky-400",
    }
  }
  if (score >= 50) {
    return {
      label: "Khá",
      textClass: "text-amber-600 dark:text-amber-400",
      ringClass: "border-amber-500/40",
      badgeClass:
        "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400",
    }
  }
  return {
    label: "Cần xem xét",
    textClass: "text-red-600 dark:text-red-400",
    ringClass: "border-red-500/40",
    badgeClass: "border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400",
  }
}

const formatAppliedAt = (value: string | null) => {
  if (!value) {
    return "Chưa rõ thời gian ứng tuyển"
  }

  return `Ứng tuyển lúc ${format(new Date(value), "dd-MM-yyyy")}`
}

const formatExperienceRange = (
  start: string | null,
  end: string | null,
  isCurrent: boolean
) => {
  const startLabel = start ? start.replace("-", "/") : "?"
  const endLabel = isCurrent ? "Hiện tại" : end ? end.replace("-", "/") : "?"
  return `${startLabel} – ${endLabel}`
}

interface CandidateCardProps {
  candidate: HrRecruitmentCandidate
  onOpenDetail: (applicationId: string) => void
  onOpenChat: (applicationId: string) => void
}

function CardSection({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="p-5">
      <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {title}
      </div>
      {children}
    </div>
  )
}

export default function CandidateCard({
  candidate,
  onOpenDetail,
  onOpenChat,
}: CandidateCardProps) {
  const scoreTone = getScoreTone(candidate.matchScore)
  const statusBadge = getStatusBadge(candidate.status)
  const queryClient = useQueryClient()
  const updateStatusMutation = useUpdateApplicationStatusMutation()

  const handleStatusChange = (status: ApplicationStatus) => {
    updateStatusMutation.mutate(
      { applicationId: candidate.applicationId, payload: { status } },
      {
        onSuccess: (response) => {
          toast.success(response.message || "Cập nhật trạng thái thành công")
        },
        onError: (mutationError) => {
          toast.error(
            getErrorMessage(mutationError, "Cập nhật trạng thái thất bại.")
          )
        },
        onSettled: () => {
          queryClient.invalidateQueries({ queryKey: hrRecruitmentQueryKeys.all })
        },
      }
    )
  }

  return (
    <Card className="gap-0 p-0 shadow-sm ring-1 ring-border transition-shadow hover:shadow-md">
      <div className="flex flex-col lg:flex-row">
        {/* Profile + score */}
        <div className="flex shrink-0 flex-col gap-4 border-b p-5 lg:w-72 lg:border-b-0 lg:border-r">
          <div className="flex items-start gap-3">
            <Avatar className="size-12 shrink-0">
              <AvatarFallback className="text-base">
                {getInitials(candidate.candidateName)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <div className="truncate text-lg font-semibold text-foreground">
                {candidate.candidateName ?? "Chưa có tên"}
              </div>
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                <Badge variant="outline" className={statusBadge.className}>
                  {statusBadge.label}
                </Badge>
                {candidate.isResume === false && (
                  <Badge
                    variant="outline"
                    className="border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400"
                  >
                    <AlertTriangleIcon className="size-3" />
                    CV không hợp lệ
                  </Badge>
                )}
              </div>
            </div>
          </div>

          <div
            className={`flex items-center justify-between rounded-xl border-2 px-4 py-3 ${scoreTone.ringClass}`}
          >
            <div>
              <div className="text-xs text-muted-foreground">
                Điểm phù hợp
              </div>
              <div className={`text-sm font-medium ${scoreTone.textClass}`}>
                {scoreTone.label}
              </div>
            </div>
            <div className={`text-3xl font-bold tabular-nums ${scoreTone.textClass}`}>
              {candidate.matchScore !== null ? `${candidate.matchScore}%` : "—"}
            </div>
          </div>

          <div className="space-y-2 text-muted-foreground">
            <div className="flex items-center gap-2 truncate">
              <MailIcon className="size-4 shrink-0" />
              <span className="truncate">{candidate.email ?? "Chưa có"}</span>
            </div>
            <div className="flex items-center gap-2">
              <PhoneIcon className="size-4 shrink-0" />
              <span>{candidate.phone ?? "Chưa có"}</span>
            </div>
            <div className="flex items-center gap-2">
              <CalendarIcon className="size-4 shrink-0" />
              <span>{formatAppliedAt(candidate.appliedAt)}</span>
            </div>
            {candidate.hasCoverLetter && (
              <div className="flex items-center gap-2">
                <FileTextIcon className="size-4 shrink-0" />
                <span>Có thư xin việc</span>
              </div>
            )}
            <button
              type="button"
              onClick={() => onOpenChat(candidate.applicationId)}
              className="flex items-center gap-2 pt-1 text-foreground hover:underline"
            >
              <MessageCircleIcon className="size-4 shrink-0" />
              Chat với ứng viên
            </button>
          </div>
        </div>

        {/* Skills / experience / education */}
        <div className="min-w-0 flex-1 divide-y">
          <CardSection title="Kỹ năng">
            {candidate.skills && candidate.skills.length > 0 ? (
              <SkillBadges skills={candidate.skills} />
            ) : (
              <div className="text-muted-foreground">Chưa có dữ liệu AI</div>
            )}
          </CardSection>

          <CardSection title="Kinh nghiệm">
            {candidate.workExperience && candidate.workExperience.length > 0 ? (
              <div className="space-y-1.5">
                {candidate.workExperience.map((experience, index) => (
                  <div
                    key={index}
                    className="grid grid-cols-[minmax(0,140px)_minmax(0,1fr)] gap-3"
                  >
                    <span className="text-muted-foreground">
                      {formatExperienceRange(
                        experience.start,
                        experience.end,
                        experience.isCurrent
                      )}
                    </span>
                    <span className="truncate font-medium text-foreground">
                      {experience.role ?? "Chưa rõ vị trí"}
                      {experience.company ? (
                        <span className="font-normal text-muted-foreground">
                          {" "}
                          - {experience.company}
                        </span>
                      ) : null}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-muted-foreground">Chưa có dữ liệu AI</div>
            )}
          </CardSection>

          <CardSection title="Học vấn">
            {candidate.education && candidate.education.length > 0 ? (
              <div className="space-y-1">
                {candidate.education.map((education, index) => (
                  <div key={index} className="font-medium text-foreground">
                    {education.institution ?? "Chưa rõ"}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-muted-foreground">Chưa có dữ liệu AI</div>
            )}
          </CardSection>
        </div>

        {/* Action */}
        <div className="flex shrink-0 flex-col items-end justify-center gap-2 border-t p-4 lg:w-44 lg:items-center lg:border-l lg:border-t-0">
          <Button
            variant="outline"
            className="w-full"
            onClick={() => onOpenDetail(candidate.applicationId)}
          >
            <EyeIcon />
            Xem chi tiết
          </Button>
          <ApplicationStatusSelect
            value={candidate.status ?? undefined}
            onValueChange={handleStatusChange}
            disabled={updateStatusMutation.isPending}
            triggerClassName="h-8 w-full text-xs"
            placeholder="Đang chờ"
          />
        </div>
      </div>
    </Card>
  )
}
