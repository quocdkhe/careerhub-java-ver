import { PageResult, ResponseEntity } from "@/types/base"
import {
  SavedTalentCard,
  SavedTalentNote,
  TalentCard,
  TalentDetail,
  TalentSearchParams,
  ToggleSaveResult,
} from "@/types/talent-search"
import { QueryClient, useMutation, useQuery } from "@tanstack/react-query"
import api from "./api"
import { AxiosError } from "axios"

type ApiError = AxiosError<ResponseEntity<null>>

// Axios mặc định serialize mảng thành skills[]=a&skills[]=b, còn ASP.NET model
// binding cần lặp key trần skills=a&skills=b. Cùng convention với jobs search
// (appendParams trong data/jobs.ts). Chỉ gắn cho request cần, không đụng instance
// api chung để khỏi ảnh hưởng các call khác.
const repeatKeySerializer = (params: Record<string, unknown>) => {
  const search = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value == null) return
    if (Array.isArray(value)) {
      value.forEach((item) => search.append(key, String(item)))
    } else {
      search.append(key, String(value))
    }
  })
  return search.toString()
}

export const talentSearchQueryKeys = {
  all: ["talentSearch"] as const,
  listRoot: ["talentSearch", "list"] as const,
  list: (params: TalentSearchParams) =>
    ["talentSearch", "list", params] as const,
  savedRoot: ["talentSearch", "saved"] as const,
  saved: (params: TalentSearchParams) =>
    ["talentSearch", "saved", params] as const,
  detail: (resumeId: string) => ["talentSearch", "detail", resumeId] as const,
}

export const talentSearchApi = {
  async searchTalents(
    params: TalentSearchParams
  ): Promise<ResponseEntity<PageResult<TalentCard>>> {
    const res = await api.get<ResponseEntity<PageResult<TalentCard>>>(
      "hr/talent-search",
      { params, paramsSerializer: { serialize: repeatKeySerializer } }
    )
    return res.data
  },

  async getTalentDetail(
    resumeId: string
  ): Promise<ResponseEntity<TalentDetail>> {
    const res = await api.get<ResponseEntity<TalentDetail>>(
      `hr/talent-search/${resumeId}`
    )
    return res.data
  },

  async getSavedTalents(
    params: TalentSearchParams
  ): Promise<ResponseEntity<PageResult<SavedTalentCard>>> {
    const res = await api.get<ResponseEntity<PageResult<SavedTalentCard>>>(
      "hr/talent-search/saved",
      { params }
    )
    return res.data
  },

  async toggleSaveTalent(
    resumeId: string
  ): Promise<ResponseEntity<ToggleSaveResult>> {
    const res = await api.post<ResponseEntity<ToggleSaveResult>>(
      `hr/talent-search/${resumeId}/save`
    )
    return res.data
  },

  async updateTalentNote(
    resumeId: string,
    note: string | null
  ): Promise<ResponseEntity<SavedTalentNote>> {
    const res = await api.put<ResponseEntity<SavedTalentNote>>(
      `hr/talent-search/${resumeId}/note`,
      { note }
    )
    return res.data
  },
}

export function useTalentSearchQuery(
  params: TalentSearchParams,
  enabled = true
) {
  return useQuery<ResponseEntity<PageResult<TalentCard>>, ApiError>({
    queryKey: talentSearchQueryKeys.list(params),
    queryFn: () => talentSearchApi.searchTalents(params),
    enabled,
    staleTime: 5 * 60 * 1000,
  })
}

export function useTalentDetailQuery(resumeId: string, enabled = true) {
  return useQuery<ResponseEntity<TalentDetail>, ApiError>({
    queryKey: talentSearchQueryKeys.detail(resumeId),
    queryFn: () => talentSearchApi.getTalentDetail(resumeId),
    enabled: enabled && Boolean(resumeId),
    staleTime: 5 * 60 * 1000,
  })
}

export function useSavedTalentsQuery(
  params: TalentSearchParams,
  enabled = true
) {
  return useQuery<ResponseEntity<PageResult<SavedTalentCard>>, ApiError>({
    queryKey: talentSearchQueryKeys.saved(params),
    queryFn: () => talentSearchApi.getSavedTalents(params),
    enabled,
    staleTime: 5 * 60 * 1000,
  })
}

export function useToggleSaveTalentMutation() {
  return useMutation<ResponseEntity<ToggleSaveResult>, ApiError, string>({
    mutationFn: (resumeId) => talentSearchApi.toggleSaveTalent(resumeId),
  })
}

export interface UpdateTalentNoteVariables {
  resumeId: string
  note: string | null
}

export function useUpdateTalentNoteMutation() {
  return useMutation<
    ResponseEntity<SavedTalentNote>,
    ApiError,
    UpdateTalentNoteVariables
  >({
    mutationFn: ({ resumeId, note }) =>
      talentSearchApi.updateTalentNote(resumeId, note),
  })
}

type SavedStatePatch = { isSaved?: boolean; note?: string | null }

// Cập nhật lạc quan trạng thái lưu/ghi chú của 1 resume trong MỌI query list +
// saved + detail đang cache, vì card không biết params của query đang hiển thị.
// Trả về hàm rollback để onError khôi phục nguyên trạng.
export function patchTalentSavedState(
  queryClient: QueryClient,
  resumeId: string,
  patch: SavedStatePatch
) {
  const listSnapshots = queryClient.getQueriesData<
    ResponseEntity<PageResult<TalentCard>>
  >({ queryKey: talentSearchQueryKeys.listRoot })
  const savedSnapshots = queryClient.getQueriesData<
    ResponseEntity<PageResult<SavedTalentCard>>
  >({ queryKey: talentSearchQueryKeys.savedRoot })
  const detailKey = talentSearchQueryKeys.detail(resumeId)
  const detailSnapshot =
    queryClient.getQueryData<ResponseEntity<TalentDetail>>(detailKey)

  const patchPage = <T extends TalentCard>(
    current: ResponseEntity<PageResult<T>> | undefined
  ) => {
    if (!current?.data) return current
    return {
      ...current,
      data: {
        ...current.data,
        items: current.data.items.map((item) =>
          item.resumeId === resumeId ? { ...item, ...patch } : item
        ),
      },
    }
  }

  queryClient.setQueriesData<ResponseEntity<PageResult<TalentCard>>>(
    { queryKey: talentSearchQueryKeys.listRoot },
    patchPage
  )
  queryClient.setQueriesData<ResponseEntity<PageResult<SavedTalentCard>>>(
    { queryKey: talentSearchQueryKeys.savedRoot },
    patchPage
  )
  queryClient.setQueryData<ResponseEntity<TalentDetail>>(
    detailKey,
    (current) =>
      current?.data ? { ...current, data: { ...current.data, ...patch } } : current
  )

  return () => {
    listSnapshots.forEach(([key, value]) => queryClient.setQueryData(key, value))
    savedSnapshots.forEach(([key, value]) =>
      queryClient.setQueryData(key, value)
    )
    queryClient.setQueryData(detailKey, detailSnapshot)
  }
}
