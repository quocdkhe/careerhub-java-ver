import { useMutation, useQuery } from "@tanstack/react-query";
import { AxiosError } from "axios";
import api from "./api";

import { ResponseEntity, PageResult } from "@/types/base";
import { Feedback, FeedbackStatus, FeedbackTopic } from "@/types/feedback";

type ApiError = AxiosError<ResponseEntity<string>>;

export interface GetFeedbacksParams {
  topic?: FeedbackTopic;
  status?: FeedbackStatus;
  page?: number;
  limit?: number;
}

export const adminFeedbackApi = {
  async getFeedbacks(
    params: GetFeedbacksParams,
  ): Promise<ResponseEntity<PageResult<Feedback>>> {
    const res = await api.get<ResponseEntity<PageResult<Feedback>>>(
      "/admin/feedbacks",
      { params },
    );
    return res.data;
  },

  async markAsSeen(id: string): Promise<ResponseEntity<string>> {
    const res = await api.patch<ResponseEntity<string>>(
      `/admin/feedbacks/${id}/seen`,
    );
    return res.data;
  },
};

// ─── Query Hooks ─────────────────────────────────────────────

export function useFeedbacksQuery(params: GetFeedbacksParams) {
  return useQuery<ResponseEntity<PageResult<Feedback>>>({
    queryKey: ["admin", "feedbacks", params],
    queryFn: () => adminFeedbackApi.getFeedbacks(params),
    staleTime: 60 * 1000,
  });
}

// ─── Mutation Hooks ──────────────────────────────────────────

export function useMarkFeedbackSeenMutation() {
  return useMutation<ResponseEntity<string>, ApiError, string>({
    mutationFn: (id) => adminFeedbackApi.markAsSeen(id),
  });
}
