import { ResponseEntity } from "@/types/base";
import { UserApplication } from "@/types/candidate";
import { useMutation, useQuery } from "@tanstack/react-query";
import api from "./api";
import { AxiosError } from "axios";

type ApiError = AxiosError<ResponseEntity<null>>;

export const jobApplicationQueryKeys = {
  myApplications: ["job-applications", "me"] as const,
};

export const jobApplicationApi = {
  async getMyApplications(): Promise<ResponseEntity<UserApplication[]>> {
    const res = await api.get<ResponseEntity<UserApplication[]>>(
      "jobs/applications/me"
    );
    return res.data;
  },

  async withdrawApplication(
    applicationId: string
  ): Promise<ResponseEntity<null>> {
    const res = await api.delete<ResponseEntity<null>>(
      `candidate/applications/${applicationId}`
    );
    return res.data;
  },
};

export function useMyApplicationsQuery(enabled = true) {
  return useQuery<ResponseEntity<UserApplication[]>, ApiError>({
    queryKey: jobApplicationQueryKeys.myApplications,
    queryFn: jobApplicationApi.getMyApplications,
    enabled,
    staleTime: 5 * 60 * 1000,
  });
}

export function useWithdrawApplicationMutation() {
  return useMutation<ResponseEntity<null>, ApiError, string>({
    mutationFn: jobApplicationApi.withdrawApplication,
  });
}
