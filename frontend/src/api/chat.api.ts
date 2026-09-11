import { ResponseEntity, PageResult } from "@/types/base";
import { ConversationSummaryDto, MessageDto } from "@/types/chat";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "./api";
import { AxiosError } from "axios";

type ApiError = AxiosError<ResponseEntity<null>>;

export const chatKeys = {
  all: ["chat"] as const,
  hrConversationsList: () => [...chatKeys.all, "hrConversations"] as const,
  hrConversations: (search?: string, page = 1, pageSize = 10) =>
    [...chatKeys.hrConversationsList(), search, page, pageSize] as const,
  hrMessagesList: (conversationId: string | null) => [...chatKeys.all, "hrMessages", conversationId] as const,
  hrMessages: (conversationId: string | null, page = 1, pageSize = 20) =>
    [...chatKeys.hrMessagesList(conversationId), page, pageSize] as const,
  candidateConversationsList: () => [...chatKeys.all, "candidateConversations"] as const,
  candidateConversations: (search?: string, page = 1, pageSize = 10) =>
    [...chatKeys.candidateConversationsList(), search, page, pageSize] as const,
  candidateMessagesList: (conversationId: string | null) => [...chatKeys.all, "candidateMessages", conversationId] as const,
  candidateMessages: (conversationId: string | null, page = 1, pageSize = 20) =>
    [...chatKeys.candidateMessagesList(conversationId), page, pageSize] as const,
  unreadCount: (role: "HR" | "Candidate") => [...chatKeys.all, "unreadCount", role] as const,
};

export const chatApi = {
  // HR APIs
  async startConversation(applicationId: string): Promise<ResponseEntity<ConversationSummaryDto>> {
    const res = await api.post<ResponseEntity<ConversationSummaryDto>>(`/hr/applications/${applicationId}/conversation`);
    return res.data;
  },
  // Khởi tạo (hoặc lấy lại) hội thoại với ứng viên tìm thấy qua Talent Search —
  // chưa có application, khác endpoint startConversation ở trên.
  async startConversationWithTalent(resumeId: string): Promise<ResponseEntity<ConversationSummaryDto>> {
    const res = await api.post<ResponseEntity<ConversationSummaryDto>>(`/hr/talent-search/${resumeId}/conversation`);
    return res.data;
  },
  async getHrConversations(search?: string, page = 1, pageSize = 10): Promise<ResponseEntity<PageResult<ConversationSummaryDto>>> {
    const res = await api.get<ResponseEntity<PageResult<ConversationSummaryDto>>>("/hr/conversations", {
      params: { search, page, pageSize },
    });
    return res.data;
  },
  async getHrMessages(conversationId: string, page = 1, pageSize = 20): Promise<ResponseEntity<PageResult<MessageDto>>> {
    const res = await api.get<ResponseEntity<PageResult<MessageDto>>>(`/hr/conversations/${conversationId}/messages`, {
      params: { page, pageSize },
    });
    return res.data;
  },
  async sendHrMessage(conversationId: string, content: string): Promise<ResponseEntity<MessageDto>> {
    const res = await api.post<ResponseEntity<MessageDto>>(`/hr/conversations/${conversationId}/messages`, { content });
    return res.data;
  },
  async markHrAsRead(conversationId: string): Promise<ResponseEntity<null>> {
    const res = await api.post<ResponseEntity<null>>(`/hr/conversations/${conversationId}/read`);
    return res.data;
  },

  // Candidate APIs
  async getCandidateConversations(search?: string, page = 1, pageSize = 10): Promise<ResponseEntity<PageResult<ConversationSummaryDto>>> {
    const res = await api.get<ResponseEntity<PageResult<ConversationSummaryDto>>>("/candidate/conversations", {
      params: { search, page, pageSize },
    });
    return res.data;
  },
  async getCandidateMessages(conversationId: string, page = 1, pageSize = 20): Promise<ResponseEntity<PageResult<MessageDto>>> {
    const res = await api.get<ResponseEntity<PageResult<MessageDto>>>(`/candidate/conversations/${conversationId}/messages`, {
      params: { page, pageSize },
    });
    return res.data;
  },
  async sendCandidateMessage(conversationId: string, content: string): Promise<ResponseEntity<MessageDto>> {
    const res = await api.post<ResponseEntity<MessageDto>>(`/candidate/conversations/${conversationId}/messages`, { content });
    return res.data;
  },
  async markCandidateAsRead(conversationId: string): Promise<ResponseEntity<null>> {
    const res = await api.post<ResponseEntity<null>>(`/candidate/conversations/${conversationId}/read`);
    return res.data;
  },
  async startCandidateConversation(applicationId: string): Promise<ResponseEntity<ConversationSummaryDto>> {
    const res = await api.post<ResponseEntity<ConversationSummaryDto>>(`/candidate/applications/${applicationId}/conversation`);
    return res.data;
  },

  async getUnreadCount(role: "HR" | "Candidate"): Promise<ResponseEntity<number>> {
    const path = role === "HR" ? "/hr/conversations/unread-count" : "/candidate/conversations/unread-count";
    const res = await api.get<ResponseEntity<number>>(path);
    return res.data;
  },
};

// React Query Hooks
export function useStartConversation() {
  return useMutation<ResponseEntity<ConversationSummaryDto>, ApiError, string>({
    mutationFn: (applicationId) => chatApi.startConversation(applicationId),
  });
}

export function useStartConversationWithTalent() {
  return useMutation<ResponseEntity<ConversationSummaryDto>, ApiError, string>({
    mutationFn: (resumeId) => chatApi.startConversationWithTalent(resumeId),
  });
}

export function useHrConversations(search?: string, page = 1, pageSize = 10) {
  return useQuery<ResponseEntity<PageResult<ConversationSummaryDto>>, ApiError>({
    queryKey: chatKeys.hrConversations(search, page, pageSize),
    queryFn: () => chatApi.getHrConversations(search, page, pageSize),
  });
}

export function useHrMessages(conversationId: string | null, page = 1, pageSize = 20) {
  return useQuery<ResponseEntity<PageResult<MessageDto>>, ApiError>({
    queryKey: chatKeys.hrMessages(conversationId, page, pageSize),
    queryFn: () => chatApi.getHrMessages(conversationId!, page, pageSize),
    enabled: !!conversationId,
  });
}

export function useSendHrMessage(conversationId: string, currentUserId?: string) {
  const queryClient = useQueryClient();
  const key = chatKeys.hrMessagesList(conversationId);

  return useMutation<ResponseEntity<MessageDto>, ApiError, string, { tempId: string }>({
    mutationFn: (content) => chatApi.sendHrMessage(conversationId, content),
    onMutate: async (content) => {
      await queryClient.cancelQueries({ queryKey: key });
      const tempId = `temp-${crypto.randomUUID()}`;
      const optimisticMessage: MessageDto = {
        id: tempId,
        conversationId,
        senderId: currentUserId ?? tempId,
        senderRole: "HR",
        content,
        createdAt: new Date().toISOString(),
        status: "pending",
      };
      queryClient.setQueriesData<ResponseEntity<PageResult<MessageDto>>>({ queryKey: key }, (old) =>
        old?.data ? { ...old, data: { ...old.data, items: [...old.data.items, optimisticMessage] } } : old
      );
      return { tempId };
    },
    onError: (_err, _content, context) => {
      if (!context) return;
      queryClient.setQueriesData<ResponseEntity<PageResult<MessageDto>>>({ queryKey: key }, (old) =>
        old?.data
          ? {
              ...old,
              data: {
                ...old.data,
                items: old.data.items.map((m) => (m.id === context.tempId ? { ...m, status: "failed" as const } : m)),
              },
            }
          : old
      );
    },
    onSuccess: (res, _content, context) => {
      const real = res.data;
      queryClient.setQueriesData<ResponseEntity<PageResult<MessageDto>>>({ queryKey: key }, (old) => {
        if (!old?.data) return old;
        const items = context ? old.data.items.filter((m) => m.id !== context.tempId) : old.data.items;
        const alreadyPresent = real ? items.some((m) => m.id === real.id) : true;
        return { ...old, data: { ...old.data, items: alreadyPresent || !real ? items : [...items, real] } };
      });
    },
  });
}

export function useMarkHrAsRead() {
  return useMutation<ResponseEntity<null>, ApiError, string>({
    mutationFn: (conversationId) => chatApi.markHrAsRead(conversationId),
  });
}

export function useCandidateConversations(search?: string, page = 1, pageSize = 10) {
  return useQuery<ResponseEntity<PageResult<ConversationSummaryDto>>, ApiError>({
    queryKey: chatKeys.candidateConversations(search, page, pageSize),
    queryFn: () => chatApi.getCandidateConversations(search, page, pageSize),
  });
}

export function useCandidateMessages(conversationId: string | null, page = 1, pageSize = 20) {
  return useQuery<ResponseEntity<PageResult<MessageDto>>, ApiError>({
    queryKey: chatKeys.candidateMessages(conversationId, page, pageSize),
    queryFn: () => chatApi.getCandidateMessages(conversationId!, page, pageSize),
    enabled: !!conversationId,
  });
}

export function useSendCandidateMessage(conversationId: string, currentUserId?: string) {
  const queryClient = useQueryClient();
  const key = chatKeys.candidateMessagesList(conversationId);

  return useMutation<ResponseEntity<MessageDto>, ApiError, string, { tempId: string }>({
    mutationFn: (content) => chatApi.sendCandidateMessage(conversationId, content),
    onMutate: async (content) => {
      await queryClient.cancelQueries({ queryKey: key });
      const tempId = `temp-${crypto.randomUUID()}`;
      const optimisticMessage: MessageDto = {
        id: tempId,
        conversationId,
        senderId: currentUserId ?? tempId,
        senderRole: "Candidate",
        content,
        createdAt: new Date().toISOString(),
        status: "pending",
      };
      queryClient.setQueriesData<ResponseEntity<PageResult<MessageDto>>>({ queryKey: key }, (old) =>
        old?.data ? { ...old, data: { ...old.data, items: [...old.data.items, optimisticMessage] } } : old
      );
      return { tempId };
    },
    onError: (_err, _content, context) => {
      if (!context) return;
      queryClient.setQueriesData<ResponseEntity<PageResult<MessageDto>>>({ queryKey: key }, (old) =>
        old?.data
          ? {
              ...old,
              data: {
                ...old.data,
                items: old.data.items.map((m) => (m.id === context.tempId ? { ...m, status: "failed" as const } : m)),
              },
            }
          : old
      );
    },
    onSuccess: (res, _content, context) => {
      const real = res.data;
      queryClient.setQueriesData<ResponseEntity<PageResult<MessageDto>>>({ queryKey: key }, (old) => {
        if (!old?.data) return old;
        const items = context ? old.data.items.filter((m) => m.id !== context.tempId) : old.data.items;
        const alreadyPresent = real ? items.some((m) => m.id === real.id) : true;
        return { ...old, data: { ...old.data, items: alreadyPresent || !real ? items : [...items, real] } };
      });
    },
  });
}

export function useMarkCandidateAsRead() {
  return useMutation<ResponseEntity<null>, ApiError, string>({
    mutationFn: (conversationId) => chatApi.markCandidateAsRead(conversationId),
  });
}

export function useStartCandidateConversation() {
  return useMutation<ResponseEntity<ConversationSummaryDto>, ApiError, string>({
    mutationFn: (applicationId) => chatApi.startCandidateConversation(applicationId),
  });
}

export function useChatUnreadCount(role: "HR" | "Candidate" | null) {
  return useQuery<ResponseEntity<number>, ApiError>({
    queryKey: chatKeys.unreadCount(role ?? "Candidate"),
    queryFn: () => chatApi.getUnreadCount(role!),
    enabled: !!role,
    refetchInterval: 30_000,
    refetchOnWindowFocus: true,
  });
}
