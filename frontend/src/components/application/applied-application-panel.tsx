import { CheckCircle2Icon, EyeIcon } from "lucide-react"
import Link from "next/link"

import { appliedJobsHref } from "@/components/application/applied-job-link-button"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import type { JobApplicationStatus } from "@/types/candidate"

function formatAppliedDate(date?: string | null) {
  if (!date) {
    return "không rõ"
  }

  const appliedDate = new Date(date)

  if (Number.isNaN(appliedDate.getTime())) {
    return "không rõ"
  }

  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(appliedDate)
}

// Summary of an application the candidate already submitted: when they applied and
// which CV was sent. Rendered both inside the apply modal and inline on job details.
export function AppliedApplicationPanel({
  status,
  showManageLink = false,
  onManageLinkClick,
}: {
  status?: JobApplicationStatus
  showManageLink?: boolean
  onManageLinkClick?: () => void
}) {
  const appliedCvUrl = status?.cvAppliedUrl.trim() ?? ""
  const appliedCvFileName = status?.fileName?.trim()

  return (
    <div className="space-y-3">
      <Alert className="border-primary/30 bg-primary/10">
        <CheckCircle2Icon className="text-primary" />
        <AlertTitle>
          Bạn đã ứng tuyển công việc này vào ngày{" "}
          {formatAppliedDate(status?.appliedAt)}
        </AlertTitle>
        <AlertDescription>
          Hồ sơ ứng tuyển của bạn đã được gửi tới nhà tuyển dụng.
        </AlertDescription>
      </Alert>

      <div className="flex items-center justify-between gap-3 rounded-lg border bg-background px-4 py-3">
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">CV đã ứng tuyển</p>
          <p
            className="truncate text-sm font-medium"
            title={appliedCvFileName || "CV đã ứng tuyển"}
          >
            {appliedCvFileName || "CV đã ứng tuyển"}
          </p>
        </div>

        {appliedCvUrl ? (
          <Button
            asChild
            type="button"
            variant="outline"
            size="sm"
            className="shrink-0"
          >
            <a href={appliedCvUrl} target="_blank" rel="noreferrer">
              <EyeIcon className="size-4" />
              Xem CV
            </a>
          </Button>
        ) : null}
      </div>

      {showManageLink ? (
        <Button asChild variant="outline" className="w-full">
          <Link href={appliedJobsHref} onClick={onManageLinkClick}>
            Quản lý hồ sơ ứng tuyển
          </Link>
        </Button>
      ) : null}
    </div>
  )
}
