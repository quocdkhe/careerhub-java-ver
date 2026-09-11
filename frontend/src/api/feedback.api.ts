import { useMutation } from "@tanstack/react-query";
import { AxiosError } from "axios";
import api from "./api";

import { ResponseEntity } from "@/types/base";
import { FeedbackSatisfaction, FeedbackTopic } from "@/types/feedback";

type ApiError = AxiosError<ResponseEntity<string>>;

export interface CreateFeedbackPayload {
  topic: FeedbackTopic;
  description: string;
  phone?: string | null;
  email?: string | null;
  satisfaction?: FeedbackSatisfaction | null;
}

export const feedbackApi = {
  async createFeedback(
    payload: CreateFeedbackPayload,
  ): Promise<ResponseEntity<string>> {
    const res = await api.post<ResponseEntity<string>>("/feedbacks", payload);
    return res.data;
  },
};

// ─── Mutation Hooks ──────────────────────────────────────────

export function useCreateFeedbackMutation() {
  return useMutation<ResponseEntity<string>, ApiError, CreateFeedbackPayload>({
    mutationFn: (payload) => feedbackApi.createFeedback(payload),
  });
}
