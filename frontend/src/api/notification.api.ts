import { ResponseEntity } from "@/types/base";
import { NotificationListDto } from "@/types/notification";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "./api";

export const notificationKeys = {
  all: ["notifications"] as const,
  list: (page = 1, pageSize = 10) => [...notificationKeys.all, page, pageSize] as const,
};

export const notificationApi = {
  async getNotifications(page = 1, pageSize = 10): Promise<ResponseEntity<NotificationListDto>> {
    const res = await api.get<ResponseEntity<NotificationListDto>>("/notifications", {
      params: { page, pageSize },
    });
    return res.data;
  },
  async markAllAsRead(): Promise<ResponseEntity<null>> {
    const res = await api.post<ResponseEntity<null>>("/notifications/read-all");
    return res.data;
  },
};

export function useNotifications(page = 1, pageSize = 10, options?: { enabled?: boolean }) {
  return useQuery<ResponseEntity<NotificationListDto>>({
    queryKey: notificationKeys.list(page, pageSize),
    queryFn: () => notificationApi.getNotifications(page, pageSize),
    enabled: options?.enabled ?? true,
  });
}

export function useMarkAllNotificationsAsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => notificationApi.markAllAsRead(),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: notificationKeys.all });
      queryClient.setQueriesData<ResponseEntity<NotificationListDto>>(
        { queryKey: notificationKeys.all },
        (old) =>
          old?.data
            ? {
                ...old,
                data: {
                  ...old.data,
                  unreadCount: 0,
                  notifications: {
                    ...old.data.notifications,
                    items: old.data.notifications.items.map((n) => ({ ...n, isRead: true })),
                  },
                },
              }
            : old,
      );
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.all });
    },
  });
}
