import { PageResult, ResponseEntity } from "@/types/base"
import {
  HrDashboard,
  HrDashboardParams,
  HrJobOption,
  HrNarrativeResult,
  HrRecruitmentApplicationDetail,
  HrRecruitmentCandidate,
  HrRecruitmentCandidatesParams,
  HrRecruitmentJobItem,
  HrRecruitmentJobsParams,
  UpdateApplicationStatusRequest,
} from "@/types/hr-recruitment"
import { useMutation, useQuery } from "@tanstack/react-query"
import api from "./api"
import { AxiosError } from "axios"

type ApiError = AxiosError<ResponseEntity<null>>

export const hrRecruitmentQueryKeys = {
  all: ["hrRecruitment"] as const,
  jobs: (params: HrRecruitmentJobsParams) =>
    ["hrRecruitment", "jobs", params] as const,
  candidates: (params: HrRecruitmentCandidatesParams) =>
    ["hrRecruitment", "candidates", params] as const,
  applicationDetail: (applicationId: string) =>
    ["hrRecruitment", "applicationDetail", applicationId] as const,
  dashboard: (params: HrDashboardParams) =>
    ["hrRecruitment", "dashboard", params] as const,
  jobOptions: () => ["hrRecruitment", "jobOptions"] as const,
}

export interface UpdateApplicationStatusVariables {
  applicationId: string
  payload: UpdateApplicationStatusRequest
}

export const hrRecruitmentApi = {
  async getDashboard(
    params: HrDashboardParams
  ): Promise<ResponseEntity<HrDashboard>> {
    const res = await api.get<ResponseEntity<HrDashboard>>("hr/dashboard", {
      params,
    })
    return res.data
  },

  async getJobOptions(): Promise<ResponseEntity<HrJobOption[]>> {
    const res = await api.get<ResponseEntity<HrJobOption[]>>("hr/jobs/options")
    return res.data
  },

  async getJobs(
    params: HrRecruitmentJobsParams
  ): Promise<ResponseEntity<PageResult<HrRecruitmentJobItem>>> {
    const res = await api.get<ResponseEntity<PageResult<HrRecruitmentJobItem>>>(
      "hr/jobs/application-summary",
      { params }
    )
    return res.data
  },

  async getCandidates({
    jobId,
    ...params
  }: HrRecruitmentCandidatesParams): Promise<
    ResponseEntity<PageResult<HrRecruitmentCandidate>>
  > {
    const res = await api.get<
      ResponseEntity<PageResult<HrRecruitmentCandidate>>
    >(`hr/jobs/${jobId}/candidates`, { params })
    return res.data
  },

  async getApplicationDetail(
    applicationId: string
  ): Promise<ResponseEntity<HrRecruitmentApplicationDetail>> {
    const res = await api.get<ResponseEntity<HrRecruitmentApplicationDetail>>(
      `hr/applications/${applicationId}`
    )
    return res.data
  },

  async updateApplicationStatus(
    applicationId: string,
    payload: UpdateApplicationStatusRequest
  ): Promise<ResponseEntity<null>> {
    const res = await api.post<ResponseEntity<null>>(
      `hr/applications/${applicationId}/status`,
      payload
    )
    return res.data
  },

  async generateNarrative(
    applicationId: string
  ): Promise<ResponseEntity<HrNarrativeResult>> {
    const res = await api.post<ResponseEntity<HrNarrativeResult>>(
      `hr/applications/${applicationId}/narrative`
    )
    return res.data
  },

  async rescoreApplication(
    applicationId: string
  ): Promise<ResponseEntity<HrRecruitmentApplicationDetail>> {
    const res = await api.post<ResponseEntity<HrRecruitmentApplicationDetail>>(
      `hr/applications/${applicationId}/rescore`
    )
    return res.data
  },
}

export function useHrDashboardQuery(params: HrDashboardParams) {
  return useQuery<ResponseEntity<HrDashboard>, ApiError>({
    queryKey: hrRecruitmentQueryKeys.dashboard(params),
    queryFn: () => hrRecruitmentApi.getDashboard(params),
    staleTime: 5 * 60 * 1000,
  })
}

/** Dữ liệu tham chiếu, gần như không đổi trong một phiên làm việc. */
export function useHrJobOptionsQuery() {
  return useQuery<ResponseEntity<HrJobOption[]>, ApiError>({
    queryKey: hrRecruitmentQueryKeys.jobOptions(),
    queryFn: () => hrRecruitmentApi.getJobOptions(),
    staleTime: Infinity,
    gcTime: 24 * 60 * 60 * 1000,
  })
}

export function useHrRecruitmentJobsQuery(params: HrRecruitmentJobsParams) {
  return useQuery<ResponseEntity<PageResult<HrRecruitmentJobItem>>, ApiError>({
    queryKey: hrRecruitmentQueryKeys.jobs(params),
    queryFn: () => hrRecruitmentApi.getJobs(params),
    staleTime: 5 * 60 * 1000,
  })
}

export function useHrRecruitmentCandidatesQuery(
  params: HrRecruitmentCandidatesParams,
  enabled = true
) {
  return useQuery<ResponseEntity<PageResult<HrRecruitmentCandidate>>, ApiError>(
    {
      queryKey: hrRecruitmentQueryKeys.candidates(params),
      queryFn: () => hrRecruitmentApi.getCandidates(params),
      enabled: enabled && Boolean(params.jobId),
      staleTime: 5 * 60 * 1000,
    }
  )
}

export function useHrRecruitmentApplicationDetailQuery(
  applicationId: string,
  enabled = true
) {
  return useQuery<ResponseEntity<HrRecruitmentApplicationDetail>, ApiError>({
    queryKey: hrRecruitmentQueryKeys.applicationDetail(applicationId),
    queryFn: () => hrRecruitmentApi.getApplicationDetail(applicationId),
    enabled: enabled && Boolean(applicationId),
    staleTime: 5 * 60 * 1000,
  })
}

export function useUpdateApplicationStatusMutation() {
  return useMutation<
    ResponseEntity<null>,
    ApiError,
    UpdateApplicationStatusVariables
  >({
    mutationFn: ({ applicationId, payload }) =>
      hrRecruitmentApi.updateApplicationStatus(applicationId, payload),
  })
}

export function useGenerateNarrativeMutation() {
  return useMutation<ResponseEntity<HrNarrativeResult>, ApiError, string>({
    mutationFn: (applicationId) =>
      hrRecruitmentApi.generateNarrative(applicationId),
  })
}

export function useRescoreApplicationMutation() {
  return useMutation<
    ResponseEntity<HrRecruitmentApplicationDetail>,
    ApiError,
    string
  >({
    mutationFn: (applicationId) =>
      hrRecruitmentApi.rescoreApplication(applicationId),
  })
}
