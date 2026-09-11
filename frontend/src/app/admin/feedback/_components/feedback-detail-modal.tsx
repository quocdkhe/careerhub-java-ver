"use client"

import {
  AngryIcon,
  ClockIcon,
  FrownIcon,
  LaughIcon,
  MailIcon,
  MehIcon,
  MessageSquareIcon,
  PhoneIcon,
  SmileIcon,
  type LucideIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"
import {
  Feedback,
  FeedbackSatisfaction,
  feedbackSatisfactionLabels,
  feedbackStatusLabels,
  feedbackTopicLabels,
} from "@/types/feedback"

interface FeedbackDetailModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  feedback: Feedback | null
}

function formatDateTime(value: string | null) {
  if (!value) return "—"

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "—"

  const time = date.toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
  })
  const day = date.toLocaleDateString("vi-VN")

  return `${time} ${day}`
}

function getFeedbackCode(id: string) {
  const hex = id.replace(/-/g, "").slice(0, 8)
  const num = parseInt(hex, 16) % 10000

  return `FB-${num.toString().padStart(4, "0")}`
}

const satisfactionIcons: Record<FeedbackSatisfaction, LucideIcon> = {
  VeryBad: AngryIcon,
  Bad: FrownIcon,
  Neutral: MehIcon,
  Good: SmileIcon,
  Excellent: LaughIcon,
}

const satisfactionColorClasses: Record<FeedbackSatisfaction, string> = {
  VeryBad: "bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-400",
  Bad: "bg-orange-50 text-orange-600 dark:bg-orange-500/15 dark:text-orange-400",
  Neutral: "bg-muted text-muted-foreground",
  Good: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400",
  Excellent: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300",
}

function SectionLabel({
  icon: Icon,
  children,
}: {
  icon: LucideIcon
  children: React.ReactNode
}) {
  return (
    <div className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
      <Icon className="size-3.5" />
      {children}
    </div>
  )
}

export function FeedbackDetailModal({
  open,
  onOpenChange,
  feedback,
}: FeedbackDetailModalProps) {
  if (!feedback) return null

  const isSeen = feedback.status === "Seen"
  const SatisfactionIcon = feedback.satisfaction
    ? satisfactionIcons[feedback.satisfaction]
    : MehIcon

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg gap-0 p-0">
        <DialogHeader className="border-b p-6 pb-4">
          <div className="flex items-center gap-3">
            <DialogTitle className="text-xl font-semibold">
              {getFeedbackCode(feedback.id)}
            </DialogTitle>
            <Badge
              variant="outline"
              className={cn(
                "border-transparent",
                isSeen
                  ? "bg-muted text-muted-foreground"
                  : "bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400"
              )}
            >
              {feedbackStatusLabels[feedback.status]}
            </Badge>
          </div>
        </DialogHeader>

        <div className="space-y-4 px-6 py-5">
          <section className="space-y-3 rounded-xl border bg-muted/30 p-4">
            <SectionLabel icon={MessageSquareIcon}>Nội dung góp ý</SectionLabel>
            <Badge variant="outline">{feedbackTopicLabels[feedback.topic]}</Badge>
            <p className="text-sm leading-relaxed whitespace-pre-wrap">
              {feedback.description}
            </p>
          </section>

          <section className="space-y-3 rounded-xl border bg-muted/30 p-4">
            <SectionLabel icon={PhoneIcon}>Thông tin liên hệ</SectionLabel>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <span className="text-xs text-muted-foreground">Số điện thoại</span>
                {feedback.phone ? (
                  <p className="flex items-center gap-1.5 text-sm font-medium">
                    <PhoneIcon className="size-3.5 shrink-0 text-muted-foreground" />
                    {feedback.phone}
                  </p>
                ) : (
                  <p className="text-sm text-muted-foreground">Không cung cấp</p>
                )}
              </div>
              <div className="space-y-1">
                <span className="text-xs text-muted-foreground">Email</span>
                {feedback.email ? (
                  <p className="flex items-center gap-1.5 text-sm font-medium break-all">
                    <MailIcon className="size-3.5 shrink-0 text-muted-foreground" />
                    {feedback.email}
                  </p>
                ) : (
                  <p className="text-sm text-muted-foreground">Không cung cấp</p>
                )}
              </div>
            </div>
          </section>

          <section className="flex items-center justify-between gap-4 rounded-xl border bg-muted/30 p-4">
            <div className="space-y-1.5">
              <span className="text-xs text-muted-foreground">Mức độ hài lòng</span>
              <div
                className={cn(
                  "flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-sm font-medium",
                  feedback.satisfaction
                    ? satisfactionColorClasses[feedback.satisfaction]
                    : "bg-muted text-muted-foreground"
                )}
              >
                <SatisfactionIcon className="size-4" />
                {feedback.satisfaction
                  ? feedbackSatisfactionLabels[feedback.satisfaction]
                  : "Chưa đánh giá"}
              </div>
            </div>

            <div className="space-y-1.5 text-right">
              <span className="text-xs text-muted-foreground">Thời gian gửi</span>
              <p className="flex items-center justify-end gap-1.5 text-sm font-medium">
                <ClockIcon className="size-3.5 text-muted-foreground" />
                {formatDateTime(feedback.createdAt)}
              </p>
            </div>
          </section>
        </div>
      </DialogContent>
    </Dialog>
  )
}
