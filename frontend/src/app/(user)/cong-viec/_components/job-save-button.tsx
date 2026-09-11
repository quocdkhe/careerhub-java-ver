"use client"

import type { ComponentProps } from "react"

import { useLikedJobsStatusQuery } from "@/api/candidate.api"
import { cn } from "@/lib/utils"
import { useAppSelector } from "@/store/hooks"
import { JobLikeButton } from "./job-like-button"

type JobSaveButtonProps = Omit<
  ComponentProps<typeof JobLikeButton>,
  "isLiked"
> & {
  // Ids to resolve liked state for. Defaults to this job alone; the search pane
  // passes every visible job so one request covers the whole list.
  jobIds?: string[]
}

// Standalone save button for the job header cards: resolves its own liked state
// and renders JobLikeButton with the outline look of a peer to the apply button.
export function JobSaveButton({
  jobId,
  jobIds,
  className,
  ...props
}: JobSaveButtonProps) {
  const user = useAppSelector((state) => state.auth.user)
  const isCandidate = user?.role === "Candidate"
  const likedStatusJobIds = jobIds ?? (jobId ? [jobId] : [])
  const likedJobsStatusQuery = useLikedJobsStatusQuery(
    likedStatusJobIds,
    isCandidate
  )
  const likedJobIds = likedJobsStatusQuery.data?.data?.likedJobIds ?? []
  const isLiked = likedJobIds.includes(jobId)

  return (
    <JobLikeButton
      jobId={jobId}
      isLiked={isLiked}
      variant="outline"
      // JobLikeButton renders borderless for the list cards; restore the outline
      // fill so it reads as a peer of the apply button here. When liked, use the
      // app's default primary blue instead of JobLikeButton's black/white fill.
      className={cn(
        "border-border bg-input/30 hover:bg-input/30 hover:text-current",
        isLiked && "border-primary/30 bg-primary/10 text-primary dark:text-primary",
        className
      )}
      {...props}
    />
  )
}
