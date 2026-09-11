"use client"

import { AppliedJobLinkButton } from "@/components/application/applied-job-link-button"
import { ApplyJobButton } from "@/components/application/apply-job-button"
import { Skeleton } from "@/components/ui/skeleton"
import { useJobApplicationStatus } from "@/hooks/use-job-application-status"
import type { ApplicationModalJob } from "@/store/modal.slice"
import { JobSaveButton } from "./job-save-button"

// Apply/like actions for the search page's job detail pane. Once the candidate has
// applied the apply button gives way to a link to their submitted applications.
// Every state fills the same two grid tracks so the row never changes size.
export function SelectedJobApplyActions({
  job,
  jobIds,
}: {
  job: ApplicationModalJob
  jobIds: string[]
}) {
  const { isStatusLoading, isApplied } = useJobApplicationStatus(job.id)

  return (
    // Stacked below sm: the save button's nowrap label would otherwise claim most
    // of a narrow row and squeeze the first slot down to a few characters.
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-[7fr_3fr]">
      {isStatusLoading ? (
        <Skeleton className="h-9 w-full rounded-4xl" />
      ) : isApplied ? (
        <AppliedJobLinkButton className="w-full" />
      ) : (
        <ApplyJobButton className="min-w-0" job={job}>
          Ứng tuyển ngay
        </ApplyJobButton>
      )}

      <JobSaveButton jobId={job.id ?? ""} jobIds={jobIds} size="default">
        Lưu công việc
      </JobSaveButton>
    </div>
  )
}
