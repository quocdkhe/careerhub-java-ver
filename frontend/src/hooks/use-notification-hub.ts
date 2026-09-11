import { useEffect } from "react";
import { HubConnectionBuilder } from "@microsoft/signalr";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { chatKeys } from "@/api/chat.api";
import { hrRecruitmentQueryKeys } from "@/api/hr-recruitment.api";
import { jobApplicationQueryKeys } from "@/api/job-application.api";
import { notificationKeys } from "@/api/notification.api";
import { ResponseEntity } from "@/types/base";
import { NotificationDto, NotificationListDto } from "@/types/notification";
import { candidateQueryKeys } from "@/api/candidate.api";

type UseNotificationHubOptions = {
  /** Connect at all. Pass false while there's no authenticated user. */
  enabled: boolean;
  /**
   * When set, also handles the "NewMessage" chat ping (bare event, nothing persisted) by
   * invalidating this role's unread count and conversation list. Unlike useChatHub, this
   * isn't scoped to one open conversation — it fires for every message sent to this user
   * regardless of which (if any) conversation is joined, so it's what keeps the sidebar
   * and unread badge fresh while looking at a different thread or off the chat page.
   */
  chatRole?: "HR" | "Candidate" | null;
};

/** Live push over /hubs/notification: persisted notifications (bell) + bare chat pings. */
export function useNotificationHub({ enabled, chatRole = null }: UseNotificationHubOptions) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!enabled) return;

    const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000/api";
    const hubUrl = baseUrl.replace(/\/api$/, "") + "/hubs/notification";

    const connection = new HubConnectionBuilder()
      .withUrl(hubUrl, { withCredentials: true })
      .withAutomaticReconnect()
      .build();

    connection.on("NewMessage", () => {
      if (!chatRole) return;
      queryClient.invalidateQueries({ queryKey: chatKeys.unreadCount(chatRole) });
      queryClient.invalidateQueries({
        queryKey: chatRole === "HR" ? chatKeys.hrConversationsList() : chatKeys.candidateConversationsList(),
      });
    });

    connection.on("ReceiveNotification", (notification: NotificationDto) => {
      queryClient.setQueriesData<ResponseEntity<NotificationListDto>>(
        { queryKey: notificationKeys.all },
        (old) => {
          if (!old?.data) return old;
          const items = old.data.notifications.items;
          if (items.some((n) => n.id === notification.id)) return old;

          return {
            ...old,
            data: {
              ...old.data,
              unreadCount: old.data.unreadCount + 1,
              notifications: {
                ...old.data.notifications,
                items: [notification, ...items],
                totalCount: old.data.notifications.totalCount + 1,
              },
            },
          };
        },
      );

      toast(notification.title, {
        description: notification.subtitle ?? undefined,
      });

      // NewApplication/ScoreCompleted links already carry "?jobId=..." (added so the
      // click-through can deep-link into that job's candidate list) — reuse it here so
      // an already-open job list / candidate list refreshes without waiting for a click.
      const jobId = notification.link ? new URLSearchParams(notification.link.split("?")[1]).get("jobId") : null;
      if (jobId) {
        queryClient.invalidateQueries({ queryKey: hrRecruitmentQueryKeys.jobs({}) });
        queryClient.invalidateQueries({ queryKey: hrRecruitmentQueryKeys.candidates({ jobId }) });
      }

      if (notification.type === "ApplicationStatusChanged") {
        queryClient.invalidateQueries({ queryKey: jobApplicationQueryKeys.myApplications });
      }
      if(notification.type === "CvParsed") {
        queryClient.invalidateQueries({ queryKey: candidateQueryKeys.resumes });
      }
    });

    let stopped = false;
    const startPromise = connection.start().catch((err) => {
      if (!stopped) console.error("SignalR notification connection error:", err);
    });

    return () => {
      stopped = true;
      connection.off("NewMessage");
      connection.off("ReceiveNotification");
      startPromise.finally(() => {
        connection.stop().catch(() => {});
      });
    };
  }, [enabled, chatRole, queryClient]);
}
