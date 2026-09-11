import { useEffect, useRef, useState } from "react";
import { HubConnection, HubConnectionBuilder, HubConnectionState } from "@microsoft/signalr";
import { useQueryClient } from "@tanstack/react-query";
import { ResponseEntity, PageResult } from "@/types/base";
import { MessageDto } from "@/types/chat";
import { chatKeys } from "@/api/chat.api";

export function useChatHub(
  conversationId: string | null,
  role: "HR" | "Candidate",
  onMessageForActiveConversation?: (message: MessageDto) => void,
) {
  const queryClient = useQueryClient();
  const connectionRef = useRef<HubConnection | null>(null);
  const conversationIdRef = useRef<string | null>(conversationId);
  const joinedConversationIdRef = useRef<string | null>(null);
  const onMessageRef = useRef(onMessageForActiveConversation);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    conversationIdRef.current = conversationId;
  }, [conversationId]);

  useEffect(() => {
    onMessageRef.current = onMessageForActiveConversation;
  }, [onMessageForActiveConversation]);

  useEffect(() => {
    const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000/api";
    const hubUrl = baseUrl.replace(/\/api$/, "") + "/hubs/chat";

    const connection = new HubConnectionBuilder()
      .withUrl(hubUrl, { withCredentials: true })
      .withAutomaticReconnect()
      .build();

    connectionRef.current = connection;
    let stopped = false;

    const messagesListKey = role === "HR" ? chatKeys.hrMessagesList : chatKeys.candidateMessagesList;

    connection.on("ReceiveMessage", (message: MessageDto) => {
      queryClient.setQueriesData<ResponseEntity<PageResult<MessageDto>>>(
        { queryKey: messagesListKey(message.conversationId) },
        (oldData) => {
          if (!oldData?.data) return oldData;
          const items = oldData.data.items || [];
          if (items.some((m) => m.id === message.id)) return oldData;

          return {
            ...oldData,
            data: {
              ...oldData.data,
              items: [...items, message],
              totalCount: (oldData.data.totalCount || 0) + 1,
            },
          };
        },
      );

      if (message.conversationId === conversationIdRef.current && message.senderRole !== role) {
        onMessageRef.current?.(message);
      }
    });

    connection.onreconnected(() => {
      setIsConnected(true);
      // Automatic reconnect gets a new underlying connection, so any groups
      // joined before the drop are gone server-side — rejoin from scratch.
      const currentId = conversationIdRef.current;
      if (currentId) {
        connection.invoke("JoinConversation", currentId).catch((err) => console.error("Error rejoining conversation group:", err));
      }
      joinedConversationIdRef.current = currentId;
    });
    connection.onreconnecting(() => setIsConnected(false));
    connection.onclose(() => setIsConnected(false));

    // Calling stop() while start() is still negotiating is what makes SignalR
    // log its noisy "connection was stopped during negotiation" error — it
    // logs internally the moment start() rejects, before our own .catch runs,
    // so the fix is to never stop mid-negotiation: cleanup awaits this promise
    // (which never itself rejects, since we catch below) before calling stop().
    const startPromise = connection
      .start()
      .then(() => {
        if (stopped) return;
        setIsConnected(true);
        const currentId = conversationIdRef.current;
        joinedConversationIdRef.current = currentId;
        if (currentId) {
          return connection.invoke("JoinConversation", currentId);
        }
      })
      .catch((err) => {
        if (!stopped) console.error("SignalR connection error:", err);
      });

    return () => {
      stopped = true;
      connection.off("ReceiveMessage");
      startPromise.finally(() => {
        connection.stop().catch(() => {});
      });
    };
  }, [role, queryClient]);

  useEffect(() => {
    const connection = connectionRef.current;
    if (!connection || connection.state !== HubConnectionState.Connected) return;

    const previousId = joinedConversationIdRef.current;
    if (previousId === conversationId) return;

    // Only one conversation group should be joined at a time — leaving the
    // old one before joining the new one keeps the client from silently
    // accumulating group memberships (and receiving stale ReceiveMessage
    // events) as the user switches between conversations in one session.
    if (previousId) {
      connection.invoke("LeaveConversation", previousId).catch((err) => console.error("Error leaving conversation group:", err));
    }
    if (conversationId) {
      connection.invoke("JoinConversation", conversationId).catch((err) => console.error("Error joining conversation group:", err));
    }
    joinedConversationIdRef.current = conversationId;
  }, [conversationId]);

  return { isConnected };
}
