"use client"

import Link from "next/link"
import { useQueryClient } from "@tanstack/react-query"
import { CopyIcon, LockIcon, PencilIcon } from "lucide-react"
import { toast } from "sonner"

import { usePatchCloseJob } from "@/api/hrjob.api"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import type { JobPosting } from "@/types/job"

export function JobActionCell({ job }: { job: JobPosting }) {
  const queryClient = useQueryClient()
  const { mutate: closeJob, isPending, variables } = usePatchCloseJob()

  const isClosing = isPending && variables === job.id
  const isClosed = job.status === "Closed"
  const isExpired = new Date(job.expiredAt) <= new Date()
  const hasApplicants = job.applicantCount > 0
  const isEditBlocked = isExpired || hasApplicants
  const editBlockedReason = isExpired
    ? "Tin đã hết hạn, không thể chỉnh sửa. Hãy nhân bản tin để tạo bản mới."
    : "Tin đã có ứng viên ứng tuyển, không thể chỉnh sửa. Hãy nhân bản tin để tạo bản mới."

  const handleClose = () => {
    closeJob(job.id, {
      onSuccess: () => {
        toast.success(`Đã đóng tin: ${job.title}`)
        // Load lại danh sách sau khi đóng thành công
        queryClient.invalidateQueries({ queryKey: ["jobPostings"] })
      },
      onError: () => {
        toast.error("Không thể đóng tin tuyển dụng này. Vui lòng thử lại.")
      },
    })
  }

  return (
    <div className="flex items-center justify-center gap-1.5">
      {isEditBlocked ? (
        <Tooltip>
          <TooltipTrigger asChild>
            <span tabIndex={0}>
              <Button variant="outline" size="icon-sm" disabled>
                <PencilIcon />
                <span className="sr-only">Sửa {job.title}</span>
              </Button>
            </span>
          </TooltipTrigger>
          <TooltipContent>{editBlockedReason}</TooltipContent>
        </Tooltip>
      ) : (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline" size="icon-sm" asChild>
              <Link href={`/hr/dang-tin-tuyen-dung/${job.id}/chinh-sua`}>
                <PencilIcon />
                <span className="sr-only">Sửa {job.title}</span>
              </Link>
            </Button>
          </TooltipTrigger>
          <TooltipContent>Chỉnh sửa tin</TooltipContent>
        </Tooltip>
      )}

      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="outline" size="icon-sm" asChild>
            <Link
              href={`/hr/dang-tin-tuyen-dung/tao-moi?duplicateFrom=${job.id}`}
            >
              <CopyIcon />
              <span className="sr-only">Nhân bản {job.title}</span>
            </Link>
          </Button>
        </TooltipTrigger>
        <TooltipContent>Nhân bản tin</TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger asChild>
          <span tabIndex={isClosed ? 0 : -1}>
            <Button
              variant="outline"
              size="icon-sm"
              className="text-destructive hover:text-destructive"
              onClick={handleClose}
              disabled={isClosed || isPending}
            >
              {isClosing ? (
                <span className="size-3.5 animate-spin rounded-full border-2 border-destructive border-t-transparent" />
              ) : (
                <LockIcon />
              )}
              <span className="sr-only">Đóng {job.title}</span>
            </Button>
          </span>
        </TooltipTrigger>
        <TooltipContent>
          {isClosed ? "Tin đã đóng" : "Đóng tin"}
        </TooltipContent>
      </Tooltip>
    </div>
  )
}
