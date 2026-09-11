import type { ColumnDef } from "@tanstack/react-table"
import { CheckIcon, EyeIcon, Loader2Icon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Feedback,
  feedbackSatisfactionLabels,
  feedbackStatusLabels,
  feedbackTopicLabels,
} from "@/types/feedback"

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

export const columns: ColumnDef<Feedback>[] = [
  {
    accessorKey: "topic",
    header: "Chủ đề",
    cell: ({ row }) => (
      <Badge variant="outline" className="whitespace-nowrap">
        {feedbackTopicLabels[row.original.topic]}
      </Badge>
    ),
  },
  {
    accessorKey: "description",
    header: "Mô tả",
    cell: ({ row }) => (
      <span className="line-clamp-2 max-w-xs text-muted-foreground">
        {row.original.description}
      </span>
    ),
  },
  {
    accessorKey: "contact",
    header: "Liên hệ",
    cell: ({ row }) => {
      const { phone, email } = row.original
      if (!phone && !email) {
        return <span className="text-muted-foreground">—</span>
      }
      return (
        <div className="flex flex-col text-muted-foreground">
          {phone ? <span>{phone}</span> : null}
          {email ? <span>{email}</span> : null}
        </div>
      )
    },
  },
  {
    accessorKey: "satisfaction",
    header: "Hài lòng",
    cell: ({ row }) => {
      const satisfaction = row.original.satisfaction
      return (
        <span className="text-muted-foreground">
          {satisfaction ? feedbackSatisfactionLabels[satisfaction] : "—"}
        </span>
      )
    },
  },
  {
    accessorKey: "status",
    header: "Trạng thái",
    cell: ({ row }) => {
      const isSeen = row.original.status === "Seen"
      return (
        <Badge variant={isSeen ? "outline" : "default"}>
          {feedbackStatusLabels[row.original.status]}
        </Badge>
      )
    },
  },
  {
    accessorKey: "createdAt",
    header: "Thời gian",
    cell: ({ row }) => (
      <span className="whitespace-nowrap text-muted-foreground">
        {formatDateTime(row.original.createdAt)}
      </span>
    ),
  },
  {
    id: "actions",
    header: "Thao tác",
    cell: ({ row, table }) => {
      const feedback = row.original
      const meta = table.options.meta as {
        onView?: (feedback: Feedback) => void
        onMarkSeen?: (feedback: Feedback) => void
        markingId?: string | null
      } | undefined

      const isMarking = meta?.markingId === feedback.id
      const isAnyMarking = !!meta?.markingId

      return (
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="size-8 text-zinc-500 hover:text-zinc-950 dark:hover:text-zinc-50"
            onClick={() => meta?.onView?.(feedback)}
            disabled={isAnyMarking}
            title="Xem chi tiết"
          >
            <EyeIcon className="size-4" />
            <span className="sr-only">Xem chi tiết</span>
          </Button>
          {feedback.status === "Unseen" && (
            <Button
              variant="ghost"
              size="icon"
              className="size-8 text-zinc-500 hover:text-emerald-600"
              onClick={() => meta?.onMarkSeen?.(feedback)}
              disabled={isAnyMarking}
              title="Đánh dấu đã xem"
            >
              {isMarking ? (
                <Loader2Icon className="size-4 animate-spin text-muted-foreground" />
              ) : (
                <CheckIcon className="size-4" />
              )}
              <span className="sr-only">Đánh dấu đã xem</span>
            </Button>
          )}
        </div>
      )
    },
  },
]
