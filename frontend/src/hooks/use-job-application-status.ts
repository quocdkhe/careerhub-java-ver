"use client"

import { useApplicationStatusQuery } from "@/api/candidate.api"
import { useAppSelector } from "@/store/hooks"

// Resolves whether the signed-in candidate has already applied to a job.
// Only candidates trigger the request; everyone else settles as "not applied".
export function useJobApplicationStatus(jobId?: string) {
  const user = useAppSelector((state) => state.auth.user)
  const isBootstrapped = useAppSelector((state) => state.auth.bootstrapped)
  const isCandidate = user?.role === "Candidate"

  const canCheckStatus = isBootstrapped && isCandidate && Boolean(jobId)
  const applicationStatusQuery = useApplicationStatusQuery(
    jobId ?? "",
    canCheckStatus
  )

  const status = applicationStatusQuery.data?.data ?? undefined

  return {
    // A disabled query stays pending forever, so gate on the query actually running.
    isStatusLoading:
      !isBootstrapped || (canCheckStatus && applicationStatusQuery.isPending),
    isApplied: Boolean(status && status.status !== "NotApplied"),
    status,
  }
}
