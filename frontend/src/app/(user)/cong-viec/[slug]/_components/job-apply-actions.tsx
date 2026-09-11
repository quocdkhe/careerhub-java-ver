"use client"

import { Send } from "lucide-react"

import { AppliedJobLinkButton } from "@/components/application/applied-job-link-button"
import { ApplyJobButton } from "@/components/application/apply-job-button"
import { Skeleton } from "@/components/ui/skeleton"
import { useJobApplicationStatus } from "@/hooks/use-job-application-status"
import type { ApplicationModalJob } from "@/store/modal.slice"
import { JobSaveButton } from "../../_components/job-save-button"

// Apply/save actions for the job header card. Once the candidate has applied the
// apply button gives way to a link to their submitted applications. Every state
// fills the same two grid tracks so the row never changes size.
export function JobApplyActions({ job }: { job: ApplicationModalJob }) {
  const { isStatusLoading, isApplied } = useJobApplicationStatus(job.id)

  return (
    // Stacked below sm: the save button's nowrap label would otherwise claim most
    // of a narrow row and squeeze the first slot down to a few characters.
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-[7fr_3fr]">
      {isStatusLoading ? (
        // rounded-4xl matches the button it is standing in for.
        <Skeleton className="h-10 w-full rounded-4xl" />
      ) : isApplied ? (
        <AppliedJobLinkButton className="w-full" size="lg" />
      ) : (
        <ApplyJobButton className="min-w-0" size="lg" job={job}>
          <Send />
          Ứng tuyển ngay
        </ApplyJobButton>
      )}
      <JobSaveButton jobId={job.id ?? ""} size="lg">
        Lưu công việc
      </JobSaveButton>
    </div>
  )
}
