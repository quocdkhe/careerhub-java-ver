import { ResponseEntity } from "@/types/base"
import { useMutation, useQuery } from "@tanstack/react-query"
import { AxiosError } from "axios"

import type {
  AnyCvSection,
  CvStyle,
} from "@/app/(user)/create-cv/types"

import api from "./api"

type ApiError = AxiosError<ResponseEntity<null>>

export interface CvRecord {
  id: string
  name: string
  templateId: string
  sections: AnyCvSection[]
  style: CvStyle
  schemaVersion: number
  createdAt: string
  updatedAt: string
}

export interface SaveCvRequest {
  name: string
  templateId: string
  sections: AnyCvSection[]
  style: CvStyle
}

export const cvQueryKeys = {
  list: ["candidate", "cvs"] as const,
  detail: (cvId: string) => ["candidate", "cvs", cvId] as const,
}

export const cvApi = {
  async getCvs(): Promise<ResponseEntity<CvRecord[]>> {
    const res = await api.get<ResponseEntity<CvRecord[]>>("candidate/cvs")
    return res.data
  },

  async getCv(cvId: string): Promise<ResponseEntity<CvRecord>> {
    const res = await api.get<ResponseEntity<CvRecord>>(
      `candidate/cvs/${cvId}`
    )
    return res.data
  },

  async createCv(payload: SaveCvRequest): Promise<ResponseEntity<CvRecord>> {
    const res = await api.post<ResponseEntity<CvRecord>>(
      "candidate/cvs",
      payload
    )
    return res.data
  },

  async updateCv(
    cvId: string,
    payload: SaveCvRequest
  ): Promise<ResponseEntity<CvRecord>> {
    const res = await api.put<ResponseEntity<CvRecord>>(
      `candidate/cvs/${cvId}`,
      payload
    )
    return res.data
  },

  async deleteCv(cvId: string): Promise<ResponseEntity<null>> {
    const res = await api.delete<ResponseEntity<null>>(
      `candidate/cvs/${cvId}`
    )
    return res.data
  },
}

export function useCvsQuery(enabled = true) {
  return useQuery<ResponseEntity<CvRecord[]>, ApiError>({
    queryKey: cvQueryKeys.list,
    queryFn: cvApi.getCvs,
    enabled,
    staleTime: 5 * 60 * 1000,
  })
}

export function useCvQuery(cvId: string | null) {
  return useQuery<ResponseEntity<CvRecord>, ApiError>({
    queryKey: cvQueryKeys.detail(cvId ?? ""),
    queryFn: () => cvApi.getCv(cvId as string),
    enabled: Boolean(cvId),
    staleTime: 0,
  })
}

export function useCreateCvMutation() {
  return useMutation<ResponseEntity<CvRecord>, ApiError, SaveCvRequest>({
    mutationFn: cvApi.createCv,
  })
}

export interface UpdateCvVariables {
  cvId: string
  payload: SaveCvRequest
}

export function useUpdateCvMutation() {
  return useMutation<ResponseEntity<CvRecord>, ApiError, UpdateCvVariables>({
    mutationFn: ({ cvId, payload }) => cvApi.updateCv(cvId, payload),
  })
}

export function useDeleteCvMutation() {
  return useMutation<ResponseEntity<null>, ApiError, string>({
    mutationFn: cvApi.deleteCv,
  })
}
