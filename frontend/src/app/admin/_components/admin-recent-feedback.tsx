"use client"

import Link from "next/link"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { feedbackTopicLabels } from "@/types/feedback"

import type { AdminRecentFeedback } from "@/types/admin-dashboard"

import { CardNotice, PulseBlock } from "./dashboard-state"

function formatDateTime(value: string | null) {
  if (!value) return "—"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "—"
  const time = date.toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
  })
  return `${time} ${date.toLocaleDateString("vi-VN")}`
}

type AdminRecentFeedbackListProps = {
  feedback: AdminRecentFeedback[]
  isLoading: boolean
  isError: boolean
}

export function AdminRecentFeedbackList({
  feedback,
  isLoading,
  isError,
}: AdminRecentFeedbackListProps) {
  const unseenCount = feedback.filter((item) => !item.seen).length

  return (
    <Card className="gap-4">
      <CardHeader>
        <CardTitle>Feedback gần đây</CardTitle>
        <CardDescription>
          {isLoading || isError
            ? "Phản hồi mới nhất từ người dùng."
            : `${unseenCount} phản hồi chưa xem trong số mới nhất.`}
        </CardDescription>
        <CardAction>
          <Button asChild variant="link" size="sm">
            <Link href="/admin/feedback">Xem tất cả</Link>
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            <PulseBlock className="h-16 w-full" />
            <PulseBlock className="h-16 w-full" />
            <PulseBlock className="h-16 w-full" />
          </div>
        ) : isError ? (
          <CardNotice className="h-24">Không thể tải phản hồi.</CardNotice>
        ) : feedback.length === 0 ? (
          <CardNotice className="h-24">Chưa có phản hồi nào.</CardNotice>
        ) : (
        <ul className="divide-y divide-border">
          {feedback.map((item) => (
            <li key={item.id} className="flex gap-3 py-3 first:pt-0 last:pb-0">
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline" className="whitespace-nowrap">
                    {feedbackTopicLabels[item.topic]}
                  </Badge>
                  {!item.seen ? <Badge>Chưa xem</Badge> : null}
                  <span className="text-xs text-muted-foreground">
                    {formatDateTime(item.createdAt)}
                  </span>
                </div>
                <p className="line-clamp-2 text-sm text-muted-foreground">
                  {item.description}
                </p>
                {item.email ? (
                  <p className="truncate text-xs text-muted-foreground">
                    {item.email}
                  </p>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
        )}
      </CardContent>
    </Card>
  )
}
