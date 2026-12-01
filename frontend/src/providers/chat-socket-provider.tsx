"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Client, type IMessage } from "@stomp/stompjs";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import api, { authEvents, SESSION_EXPIRED_EVENT } from "@/api/api";
import { chatKeys } from "@/api/chat.api";
import { hrRecruitmentQueryKeys } from "@/api/hr-recruitment.api";
import { jobApplicationQueryKeys } from "@/api/job-application.api";
import { notificationKeys } from "@/api/notification.api";
import { useCurrentUser } from "@/hooks/use-current-user";
import { PageResult, ResponseEntity } from "@/types/base";
import { MessageDto } from "@/types/chat";
import { NotificationDto, NotificationListDto } from "@/types/notification";

interface ChatSocketContextValue {
  client: Client | null;
  isConnected: boolean;
}

const ChatSocketContext = createContext<ChatSocketContextValue>({
  client: null,
  isConnected: false,
});

function getWebSocketUrl(): string {
  if (process.env.NEXT_PUBLIC_WS_URL) {
    return process.env.NEXT_PUBLIC_WS_URL;
  }
  const apiBase =
    process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080/api/v1";
  const origin =
    typeof window !== "undefined"
      ? window.location.origin
      : "http://localhost:8080";
  const url = new URL(apiBase, origin);
  const wsProtocol = url.protocol === "https:" ? "wss:" : "ws:";
  return `${wsProtocol}//${url.host}/ws`;
}

export function ChatSocketProvider({ children }: { children: ReactNode }) {
  const { user } = useCurrentUser();
  const queryClient = useQueryClient();

  const [client, setClient] = useState<Client | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  const needsRefreshRef = useRef(false);
  const deactivatingRef = useRef(false);

  const userId = user?.id;
  const userRole =
    user?.role === "HR" || user?.role === "Candidate" ? user.role : null;

  useEffect(() => {
    if (!userId || !userRole) {
      return;
    }

    deactivatingRef.current = false;
    needsRefreshRef.current = false;

    const stompClient = new Client({
      brokerURL: getWebSocketUrl(),
      reconnectDelay: 5000,
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,
      beforeConnect: async () => {
        if (!needsRefreshRef.current) return;
        try {
          await api.post("/auth/refresh");
          needsRefreshRef.current = false;
        } catch {
          // Refresh failed; api.ts will emit SESSION_EXPIRED_EVENT if appropriate.
        }
      },
      onConnect: () => {
        needsRefreshRef.current = false;
        setIsConnected(true);

        stompClient.subscribe(`/topic/users/${userId}/chat-ping`, () => {
          queryClient.invalidateQueries({
            queryKey: chatKeys.unreadCount(userRole),
          });
          queryClient.invalidateQueries({
            queryKey:
              userRole === "HR"
                ? chatKeys.hrConversationsList()
                : chatKeys.candidateConversationsList(),
          });
        });

        stompClient.subscribe(
          `/topic/users/${userId}/notifications`,
          (frame: IMessage) => {
            let incoming: NotificationDto;
            try {
              incoming = JSON.parse(frame.body) as NotificationDto;
            } catch {
              return;
            }

            queryClient.setQueriesData<ResponseEntity<NotificationListDto>>(
              { queryKey: notificationKeys.all },
              (old) => {
                if (!old?.data) return old;
                const existing = old.data.notifications.items;
                if (existing.some((n) => n.id === incoming.id)) {
                  return old;
                }
                return {
                  ...old,
                  data: {
                    ...old.data,
                    unreadCount: old.data.unreadCount + (incoming.isRead ? 0 : 1),
                    notifications: {
                      ...old.data.notifications,
                      items: [incoming, ...existing],
                      totalCount: old.data.notifications.totalCount + 1,
                    },
                  },
                };
              }
            );
            queryClient.invalidateQueries({ queryKey: notificationKeys.all });

            if (incoming.type === "NewApplication") {
              queryClient.invalidateQueries({
                queryKey: hrRecruitmentQueryKeys.all,
              });
            } else if (incoming.type === "ApplicationStatusChanged") {
              queryClient.invalidateQueries({
                queryKey: jobApplicationQueryKeys.myApplications,
              });
            }

            toast.info(incoming.title, {
              description: incoming.subtitle ?? undefined,
            });
          }
        );
      },
      onDisconnect: () => {
        setIsConnected(false);
      },
      onWebSocketClose: () => {
        setIsConnected(false);
        if (!deactivatingRef.current) {
          needsRefreshRef.current = true;
        }
      },
      onStompError: () => {
        if (!deactivatingRef.current) {
          needsRefreshRef.current = true;
        }
      },
    });

    const handleSessionExpired = () => {
      deactivatingRef.current = true;
      setIsConnected(false);
      void stompClient.deactivate();
    };

    authEvents.addEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired);
    stompClient.activate();
    setClient(stompClient);

    return () => {
      authEvents.removeEventListener(
        SESSION_EXPIRED_EVENT,
        handleSessionExpired
      );
      deactivatingRef.current = true;
      setIsConnected(false);
      setClient(null);
      void stompClient.deactivate();
    };
  }, [userId, userRole, queryClient]);

  return (
    <ChatSocketContext.Provider value={{ client, isConnected }}>
      {children}
    </ChatSocketContext.Provider>
  );
}

export function useChatSocket() {
  return useContext(ChatSocketContext);
}

/**
 * Subscribes to live messages for the active conversation and merges incoming
 * frames directly into the React Query message cache (deduplicating by id and
 * replacing any matching optimistic pending message from the current user).
 */
export function useConversationSubscription(
  conversationId: string | null,
  role: "HR" | "Candidate"
) {
  const { client, isConnected } = useChatSocket();
  const { user } = useCurrentUser();
  const queryClient = useQueryClient();
  const currentUserId = user?.id;

  useEffect(() => {
    if (!isConnected || !client || !conversationId) {
      return;
    }

    const messagesKey =
      role === "HR"
        ? chatKeys.hrMessagesList(conversationId)
        : chatKeys.candidateMessagesList(conversationId);

    const conversationsKey =
      role === "HR"
        ? chatKeys.hrConversationsList()
        : chatKeys.candidateConversationsList();

    const subscription = client.subscribe(
      `/topic/conversations/${conversationId}`,
      (frame: IMessage) => {
        let incoming: MessageDto;
        try {
          incoming = JSON.parse(frame.body) as MessageDto;
        } catch {
          return;
        }

        queryClient.setQueriesData<ResponseEntity<PageResult<MessageDto>>>(
          { queryKey: messagesKey },
          (old) => {
            if (!old?.data) return old;
            const existing = old.data.items;
            if (existing.some((m) => m.id === incoming.id)) {
              return old;
            }

            let nextItems = existing;
            if (currentUserId && incoming.senderId === currentUserId) {
              const pendingIdx = existing.findIndex(
                (m) => m.status === "pending" && m.content === incoming.content
              );
              if (pendingIdx !== -1) {
                nextItems = existing.filter((_, idx) => idx !== pendingIdx);
              }
            }

            return {
              ...old,
              data: {
                ...old.data,
                items: [...nextItems, incoming],
                totalCount: old.data.totalCount + 1,
              },
            };
          }
        );

        queryClient.invalidateQueries({ queryKey: conversationsKey });
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, [client, isConnected, conversationId, role, currentUserId, queryClient]);
}
