"use client"

import { Suspense, useCallback, useEffect, useState } from "react"
import { useSearchParams, useRouter, usePathname } from "next/navigation"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { MessageSquare, Search, Send } from "lucide-react"
import { useQueryClient } from "@tanstack/react-query"

import { useCurrentUser } from "@/hooks/use-current-user"
import {
  chatKeys,
  useHrConversations,
  useHrMessages,
  useSendHrMessage,
  useMarkHrAsRead,
} from "@/api/chat.api"
import { MessageDto } from "@/types/chat"
import { ResponseEntity, PageResult } from "@/types/base"
import { useChatHub } from "@/hooks/use-chat-hub"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Spinner } from "@/components/ui/spinner"
import { Skeleton } from "@/components/ui/skeleton"
import { Form, FormControl, FormField, FormItem } from "@/components/ui/form"
import { formatMessageTime } from "@/utils/chat-time"
import { MessageThread } from "@/components/chat/message-thread"

const composerSchema = z.object({
  content: z.string().trim().min(1),
})

type ComposerValues = z.infer<typeof composerSchema>

function HRChatContainer() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const queryClient = useQueryClient()
  const { user } = useCurrentUser()

  const selectedId = searchParams.get("id")

  const [searchInput, setSearchInput] = useState("")
  const [search, setSearch] = useState("")

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput)
    }, 300)
    return () => clearTimeout(timer)
  }, [searchInput])

  // React Query calls
  const { data: conversationsData, isLoading: isLoadingConvs } = useHrConversations(search)
  const { data: messagesData, isLoading: isLoadingMessages } = useHrMessages(selectedId)
  const sendMutation = useSendHrMessage(selectedId || "", user?.id)
  const { mutate: markAsRead } = useMarkHrAsRead()

  const handleIncomingMessage = useCallback(
    (message: MessageDto) => {
      markAsRead(message.conversationId, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: chatKeys.hrConversationsList() })
          queryClient.invalidateQueries({ queryKey: chatKeys.unreadCount("HR") })
        },
      })
    },
    [markAsRead, queryClient],
  )

  // Real-time hook connection; also marks the open thread read on each live message
  const { isConnected } = useChatHub(selectedId, "HR", handleIncomingMessage)

  // Conversation-list liveness for threads other than the open one comes from
  // useNotificationHub in the HR layout, which wraps this page too.

  const conversations = conversationsData?.data?.items || []
  const messages = messagesData?.data?.items || []
  const activeConversation = conversations.find((c) => c.id === selectedId)

  // Notify the server that this thread is being viewed (mirrors the react.dev
  // "log a visit" pattern: fires whenever the displayed conversation changes,
  // regardless of whether that happened via click, back/forward, or a deep link).
  useEffect(() => {
    if (!selectedId) return
    markAsRead(selectedId, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: chatKeys.hrConversationsList() })
        queryClient.invalidateQueries({ queryKey: chatKeys.unreadCount("HR") })
      },
    })
  }, [selectedId, markAsRead, queryClient])

  // Composer Form
  const form = useForm<ComposerValues>({
    resolver: zodResolver(composerSchema),
    defaultValues: { content: "" },
  })
  const contentValue = useWatch({ control: form.control, name: "content" })

  const onSubmit = (values: ComposerValues) => {
    if (!selectedId) return
    sendMutation.mutate(values.content)
    form.reset()
  }

  const handleRetryMessage = (msg: MessageDto) => {
    if (!selectedId) return
    queryClient.setQueriesData<ResponseEntity<PageResult<MessageDto>>>(
      { queryKey: chatKeys.hrMessagesList(selectedId) },
      (old) => (old?.data ? { ...old, data: { ...old.data, items: old.data.items.filter((m) => m.id !== msg.id) } } : old)
    )
    sendMutation.mutate(msg.content)
  }

  const selectConversation = (id: string) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set("id", id)
    router.push(`${pathname}?${params.toString()}`)
  }

  return (
    <div className="flex h-[calc(100vh-var(--header-height,3.5rem))] w-full overflow-hidden bg-background">
      {/* Left panel - Conversation List */}
      <div className="flex w-80 flex-col border-r bg-background shrink-0 min-h-0">
        <div className="h-[72px] flex items-center p-4 border-b shrink-0">
          <div className="relative w-full">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Tìm kiếm ứng viên..."
              className="pl-8 h-9"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>
        </div>

        <ScrollArea className="flex-1 min-h-0">
          {isLoadingConvs ? (
            <div className="p-4 space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3">
                  <Skeleton className="size-10 rounded-full" />
                  <div className="space-y-1.5 flex-1">
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-3 w-5/6" />
                  </div>
                </div>
              ))}
            </div>
          ) : conversations.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-8 text-center text-muted-foreground">
              <MessageSquare className="size-8 mb-2 opacity-40" />
              <p className="text-sm">Không tìm thấy cuộc trò chuyện nào</p>
            </div>
          ) : (
            <div className="flex flex-col">
              {conversations.map((conv) => {
                const initials = conv.otherPartyName
                  ? conv.otherPartyName.split(" ").slice(-2).map((n) => n[0]).join("").toUpperCase()
                  : "C"
                const isActive = conv.id === selectedId

                return (
                  <button
                    key={conv.id}
                    onClick={() => selectConversation(conv.id)}
                    className={`flex items-start gap-3 p-4 border-b text-left transition-colors cursor-pointer w-full hover:bg-muted/40 ${isActive ? "bg-muted" : ""
                      }`}
                  >
                    <Avatar size="lg">
                      <AvatarImage src={conv.otherPartyAvatar || undefined} alt={conv.otherPartyName} />
                      <AvatarFallback>{initials}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-baseline mb-0.5">
                        <span className="text-sm font-semibold truncate text-foreground pr-2">
                          {conv.otherPartyName}
                        </span>
                        {conv.lastMessageAt && (
                          <span className="text-[10px] text-muted-foreground shrink-0">
                            {formatMessageTime(conv.lastMessageAt)}
                          </span>
                        )}
                      </div>
                      {conv.jobTitle && (
                        <p className="text-xs text-muted-foreground truncate mb-1">
                          Ứng tuyển: {conv.jobTitle}
                        </p>
                      )}
                      {conv.lastMessagePreview && (
                        <p className={`text-xs truncate ${conv.hasUnread ? "font-semibold text-foreground" : "text-muted-foreground"}`}>
                          {conv.lastMessagePreview}
                        </p>
                      )}
                    </div>
                    {conv.hasUnread && (
                      <Badge variant="default" className="size-2 p-0 rounded-full shrink-0 mt-1.5 self-start" />
                    )}
                  </button>
                )
              })}
            </div>
          )}
        </ScrollArea>
      </div>

      {/* Right panel - Message Area */}
      <div className="flex flex-1 flex-col h-full min-h-0 bg-muted/10">
        {!selectedId ? (
          <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
            <div className="bg-background p-4 rounded-full border border-border shadow-sm mb-4">
              <MessageSquare className="size-10 text-muted-foreground opacity-60" />
            </div>
            <h3 className="text-base font-semibold mb-1">Trò chuyện tuyển dụng</h3>
            <p className="text-sm text-muted-foreground max-w-sm">
              Chọn một cuộc hội thoại từ danh sách bên trái để trao đổi chi tiết công việc với ứng viên.
            </p>
          </div>
        ) : (
          <>
            {/* Thread Header */}
            <div className="h-[72px] flex items-center justify-between p-4 border-b bg-background shrink-0">
              <div className="flex items-center gap-3">
                {activeConversation ? (
                  <>
                    <Avatar size="default">
                      <AvatarImage src={activeConversation.otherPartyAvatar || undefined} alt={activeConversation.otherPartyName} />
                      <AvatarFallback>
                        {activeConversation.otherPartyName
                          ? activeConversation.otherPartyName.split(" ").slice(-2).map((n) => n[0]).join("").toUpperCase()
                          : "C"}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h4 className="text-sm font-semibold text-foreground">
                        {activeConversation.otherPartyName}
                      </h4>
                      {activeConversation.jobTitle && (
                        <p className="text-xs text-muted-foreground">
                          Ứng tuyển: {activeConversation.jobTitle}
                        </p>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="space-y-1.5">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-48" />
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2">
                <span className="flex h-2 w-2 rounded-full bg-emerald-500" />
                <span className="text-xs text-muted-foreground">
                  {isConnected ? "Đã kết nối" : "Đang kết nối..."}
                </span>
              </div>
            </div>

            {/* Message History */}
            <MessageThread
              messages={messages}
              isLoading={isLoadingMessages}
              isMine={(msg) => msg.senderRole === "HR"}
              conversationKey={selectedId}
              otherPartyName={activeConversation?.otherPartyName}
              otherPartyAvatar={activeConversation?.otherPartyAvatar}
              onRetry={handleRetryMessage}
            />

            {/* Message Input Composer */}
            <div className="p-4 border-t bg-background shrink-0">
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="flex items-end gap-2">
                  <FormField
                    control={form.control}
                    name="content"
                    render={({ field }) => (
                      <FormItem className="flex-1 space-y-0">
                        <FormControl>
                          <Textarea
                            placeholder="Nhập tin nhắn..."
                            autoComplete="off"
                            rows={1}
                            className="min-h-10 max-h-32 resize-none rounded-2xl px-4 py-2.5 overflow-y-auto"
                            onKeyDown={(e) => {
                              if (e.key === "Enter" && !e.shiftKey) {
                                e.preventDefault()
                                form.handleSubmit(onSubmit)()
                              }
                            }}
                            {...field}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <Button
                    type="submit"
                    size="icon"
                    disabled={!contentValue?.trim()}
                    className="rounded-full h-10 w-10 shrink-0"
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </form>
              </Form>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default function HRChatPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-full w-full items-center justify-center p-8">
          <Spinner className="size-8" />
        </div>
      }
    >
      <HRChatContainer />
    </Suspense>
  )
}
