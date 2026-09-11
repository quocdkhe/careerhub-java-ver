import {
  AlertTriangleIcon,
  CalendarIcon,
  DownloadIcon,
  EyeIcon,
  FolderIcon,
  FileTextIcon,
  Loader2Icon,
  Trash2Icon,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Switch } from "@/components/ui/switch"
import type { Resume } from "@/types/candidate"

export interface CVCardGridProps {
  data: Resume[]
  isLoading: boolean
  onView: (resume: Resume) => void
  onDownload: (resume: Resume) => void
  onDelete: (resume: Resume) => void
  onTogglePublic: (resume: Resume) => void
  deletingId: string | null
  togglingPublicId: string | null
}

function formatDate(dateStr: string | null) {
  if (!dateStr) return null
  const date = new Date(dateStr)
  if (isNaN(date.getTime())) return dateStr
  return (
    date.toLocaleDateString("vi-VN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }) +
    " " +
    date.toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    })
  )
}

function CvFileIllustration() {
  return (
    <div className="relative flex h-16 w-20 items-center justify-center">
      <FolderIcon
        className="absolute inset-0 size-20 text-emerald-500"
        strokeWidth={1.2}
        fill="currentColor"
        fillOpacity={0.15}
      />
      <FileTextIcon className="relative mt-3 size-8 text-emerald-600" strokeWidth={1.5} />
    </div>
  )
}

export function CVCardGrid({
  data,
  isLoading,
  onView,
  onDownload,
  onDelete,
  onTogglePublic,
  deletingId,
  togglingPublicId,
}: CVCardGridProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-4 md:gap-6">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="space-y-3">
            <Skeleton className="aspect-square w-full rounded-xl" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        ))}
      </div>
    )
  }

  if (data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
        <p className="text-sm text-muted-foreground">Bạn chưa tải lên CV nào.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4 md:gap-6">
        {data.map((resume) => {
          const isDeleting = deletingId === resume.id
          const isToggling = togglingPublicId === resume.id
          const isInvalid = resume.isResume === false
          const formattedDate = formatDate(resume.createdDate)

          return (
            <div key={resume.id} className="flex flex-col gap-3">
              <div className="group/media relative aspect-square w-full overflow-hidden rounded-xl border border-border/60 bg-muted/30">
                <div className="flex h-full w-full items-center justify-center">
                  <CvFileIllustration />
                </div>

                {isInvalid && (
                  <Badge
                    variant="outline"
                    className="absolute left-2 top-2 border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400"
                  >
                    <AlertTriangleIcon className="size-3" />
                    CV không hợp lệ
                  </Badge>
                )}

                <div className="absolute inset-0 flex items-end justify-center gap-2 bg-black/45 pb-4 opacity-0 transition-opacity duration-150 group-hover/media:opacity-100">
                  {resume.fileUrl && (
                    <Button
                      variant="secondary"
                      size="icon"
                      className="size-9 rounded-full shadow"
                      onClick={() => onView(resume)}
                      disabled={isDeleting}
                      title="Xem CV"
                    >
                      <EyeIcon className="size-4" />
                      <span className="sr-only">Xem CV</span>
                    </Button>
                  )}
                  {resume.fileUrl && (
                    <Button
                      variant="secondary"
                      size="icon"
                      className="size-9 rounded-full shadow"
                      onClick={() => onDownload(resume)}
                      disabled={isDeleting}
                      title="Tải xuống CV"
                    >
                      <DownloadIcon className="size-4" />
                      <span className="sr-only">Tải xuống</span>
                    </Button>
                  )}
                  <Button
                    variant="secondary"
                    size="icon"
                    className="size-9 rounded-full text-red-600 shadow hover:text-red-700"
                    onClick={() => onDelete(resume)}
                    disabled={isDeleting}
                    title="Xóa CV"
                  >
                    {isDeleting ? (
                      <Loader2Icon className="size-4 animate-spin" />
                    ) : (
                      <Trash2Icon className="size-4" />
                    )}
                    <span className="sr-only">Xóa CV</span>
                  </Button>
                </div>
              </div>

              <div className="space-y-1.5 px-0.5">
                <p className="truncate text-sm font-semibold text-foreground">
                  {resume.fileName || "Tên file không xác định"}
                </p>
                {formattedDate && (
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <CalendarIcon className="size-3.5 shrink-0" />
                    Cập nhật {formattedDate}
                  </p>
                )}

                {!isInvalid && (
                  <div
                    className="flex items-center gap-2 pt-0.5"
                    title="Bật để nhà tuyển dụng có thể tìm thấy CV này của bạn"
                  >
                    <Switch
                      checked={resume.isLookingForJob}
                      onCheckedChange={() => onTogglePublic(resume)}
                      disabled={isToggling || isDeleting}
                      aria-label="Cho phép NTD tìm kiếm"
                    />
                    <span className="text-sm text-muted-foreground">
                      Cho phép NTD tìm kiếm
                    </span>
                    {isToggling && (
                      <Loader2Icon className="size-3.5 animate-spin text-muted-foreground" />
                    )}
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      <p className="text-sm text-muted-foreground">{data.length} CV</p>
    </div>
  )
}
