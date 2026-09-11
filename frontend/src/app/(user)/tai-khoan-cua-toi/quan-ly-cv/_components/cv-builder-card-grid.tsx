import { CalendarIcon, Loader2Icon, PencilIcon, Trash2Icon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import type { CvRecord } from "@/api/cv.api"
import { CvThumbnail } from "./cv-thumbnail"

export interface CvBuilderCardGridProps {
  data: CvRecord[]
  isLoading: boolean
  onEdit: (cv: CvRecord) => void
  onDelete: (cv: CvRecord) => void
  deletingId: string | null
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

export function CvBuilderCardGrid({
  data,
  isLoading,
  onEdit,
  onDelete,
  deletingId,
}: CvBuilderCardGridProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-4 md:gap-6">
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className="space-y-3">
            <Skeleton className="aspect-[794/1123] w-full rounded-xl" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        ))}
      </div>
    )
  }

  if (data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
        <p className="text-sm text-muted-foreground">
          Bạn chưa tạo CV nào trên hệ thống.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4 md:gap-6">
        {data.map((cv) => {
          const isDeleting = deletingId === cv.id
          const formattedDate = formatDate(cv.updatedAt)

          return (
            <div key={cv.id} className="flex flex-col gap-3">
              <div className="group/media relative">
                <CvThumbnail
                  sections={cv.sections}
                  style={cv.style}
                  templateId={cv.templateId}
                />

                <div className="absolute inset-0 flex items-end justify-center gap-2 rounded-xl bg-black/45 pb-4 opacity-0 transition-opacity duration-150 group-hover/media:opacity-100">
                  <Button
                    variant="secondary"
                    size="icon"
                    className="size-9 rounded-full shadow"
                    onClick={() => onEdit(cv)}
                    disabled={isDeleting}
                    title="Sửa CV"
                  >
                    <PencilIcon className="size-4" />
                    <span className="sr-only">Sửa CV</span>
                  </Button>
                  <Button
                    variant="secondary"
                    size="icon"
                    className="size-9 rounded-full text-red-600 shadow hover:text-red-700"
                    onClick={() => onDelete(cv)}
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
                  {cv.name || "CV chưa đặt tên"}
                </p>
                {formattedDate && (
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <CalendarIcon className="size-3.5 shrink-0" />
                    Cập nhật {formattedDate}
                  </p>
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
