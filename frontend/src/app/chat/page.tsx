"use client"

import { Suspense, useEffect, useState, useCallback } from "react"
import { useSearchParams, useRouter, usePathname } from "next/navigation"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { MessageSquare, Search, Send, Building2 } from "lucide-react"
import { useQueryClient } from "@tanstack/react-query"
import Link from "next/link"

import { useCurrentUser } from "@/hooks/use-current-user"
import {
  chatKeys,
  useCandidateConversations,
  useCandidateMessages,
  useSendCandidateMessage,
  useMarkCandidateAsRead,
  useStartCandidateConversation,
} from "@/api/chat.api"
import { useMyApplicationsQuery } from "@/api/job-application.api"
import { useChatHub } from "@/hooks/use-chat-hub"
import { useNotificationHub } from "@/hooks/use-notification-hub"
import { MessageDto } from "@/types/chat"
import { ResponseEntity, PageResult } from "@/types/base"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Spinner } from "@/components/ui/spinner"
import { Skeleton } from "@/components/ui/skeleton"
import { Form, FormControl, FormField, FormItem } from "@/components/ui/form"
import { getCompanyMark } from "@/utils/company"
import { formatMessageTime } from "@/utils/chat-time"
import { MessageThread } from "@/components/chat/message-thread"

const composerSchema = z.object({
  content: z.string().trim().min(1),
})

type ComposerValues = z.infer<typeof composerSchema>

function CandidateChatContainer() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const queryClient = useQueryClient()

  // Make sure candidate is authenticated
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
  const { data: conversationsData, isLoading: isLoadingConvs } = useCandidateConversations(search)
  const { data: messagesData, isLoading: isLoadingMessages } = useCandidateMessages(selectedId)
  const { data: applicationsData, isLoading: isLoadingApps } = useMyApplicationsQuery()
  
  const sendMutation = useSendCandidateMessage(selectedId || "", user?.id)
  const { mutate: markAsRead } = useMarkCandidateAsRead()
  const startConversationMutation = useStartCandidateConversation()

  // Real-time hook with callback to mark as read immediately
  const handleIncomingMessage = useCallback(() => {
    if (selectedId) {
      markAsRead(selectedId, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: chatKeys.candidateConversationsList() })
          queryClient.invalidateQueries({ queryKey: chatKeys.unreadCount("Candidate") })
        },
      })
    }
  }, [selectedId, markAsRead, queryClient])

  const { isConnected } = useChatHub(selectedId, "Candidate", handleIncomingMessage)

  // Keeps the conversation list (and its unread badges) live even for threads that
  // aren't the currently open one — useChatHub only tracks the joined conversation.
  useNotificationHub({ enabled: true, chatRole: "Candidate" })

  const conversations = conversationsData?.data?.items || []
  const messages = messagesData?.data?.items || []
  const activeConversation = conversations.find((c) => c.id === selectedId)
  const applications = applicationsData?.data || []

  // Mark messages as read when active conversation changes or last message changes
  const lastMessage = messages[messages.length - 1]
  const lastMessageId = lastMessage?.id
  const lastMessageSenderRole = lastMessage?.senderRole
  const hasUnread = activeConversation?.hasUnread

  useEffect(() => {
    if (selectedId && lastMessageId && lastMessageSenderRole !== "Candidate" && hasUnread) {
      markAsRead(selectedId, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: chatKeys.candidateConversationsList() })
          queryClient.invalidateQueries({ queryKey: chatKeys.unreadCount("Candidate") })
        },
      })
    }
  }, [selectedId, lastMessageId, lastMessageSenderRole, hasUnread, markAsRead, queryClient])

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
      { queryKey: chatKeys.candidateMessagesList(selectedId) },
      (old) => (old?.data ? { ...old, data: { ...old.data, items: old.data.items.filter((m) => m.id !== msg.id) } } : old)
    )
    sendMutation.mutate(msg.content)
  }

  const selectConversation = (id: string) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set("id", id)
    router.push(`${pathname}?${params.toString()}`)
  }

  const handleStartConversation = (applicationId: string) => {
    startConversationMutation.mutate(applicationId, {
      onSuccess: (res) => {
        queryClient.invalidateQueries({ queryKey: chatKeys.candidateConversationsList() })
        if (res.data?.id) {
          selectConversation(res.data.id)
        }
      },
    })
  }

  return (
    <div className="flex flex-col h-screen w-screen bg-background overflow-hidden">
      {/* Standalone Header */}
      <header className="h-14 border-b flex items-center justify-between px-6 bg-background shrink-0 select-none">
        <div className="flex items-center gap-2">
          <MessageSquare className="size-5 text-primary" />
          <h1 className="font-semibold text-sm">Trò chuyện tuyển dụng</h1>
        </div>
        <div>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/tai-khoan-cua-toi">Quay lại trang cá nhân</Link>
          </Button>
        </div>
      </header>

      {/* Main 3-Column Layout */}
      <div className="flex flex-1 w-full min-h-0 overflow-hidden">
        {/* Column 1 - Conversation List */}
        <div className="flex w-80 flex-col border-r bg-background shrink-0 min-h-0">
          <div className="h-[72px] flex items-center p-4 border-b shrink-0">
            <div className="relative w-full">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Tìm kiếm công ty, nhà tuyển dụng..."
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
                      className={`flex items-start gap-3 p-4 border-b text-left transition-colors cursor-pointer w-full hover:bg-muted/40 ${
                        isActive ? "bg-muted" : ""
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
                        {conv.companyName && (
                          <p className="text-xs text-muted-foreground truncate mb-1">
                            {conv.companyName}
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

        {/* Column 2 - Message Center Panel */}
        <div className="flex flex-1 flex-col h-full min-h-0 bg-muted/10">
          {!selectedId ? (
            <div className="flex flex-1 flex-col items-center justify-center p-8 text-center bg-background">
              <div className="bg-background p-4 rounded-full border border-border shadow-sm mb-4">
                <MessageSquare className="size-10 text-muted-foreground opacity-60" />
              </div>
              <h3 className="text-base font-semibold mb-1">Tin nhắn tuyển dụng</h3>
              <p className="text-sm text-muted-foreground max-w-sm">
                Chọn nhà tuyển dụng từ danh sách bên trái hoặc đơn ứng tuyển bên phải để trao đổi trực tiếp.
              </p>
            </div>
          ) : (
            <>
              {/* Active Conversation Header */}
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
                        {activeConversation.companyName && (
                          <p className="text-xs text-muted-foreground">
                            {activeConversation.companyName}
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
                isMine={(msg) => msg.senderRole === "Candidate"}
                conversationKey={selectedId}
                otherPartyName={activeConversation?.otherPartyName}
                otherPartyAvatar={activeConversation?.otherPartyAvatar}
                onRetry={handleRetryMessage}
              />

              {/* Input Composer */}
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

        {/* Column 3 - Applied Jobs quick panel */}
        <div className="flex w-80 flex-col border-l bg-background shrink-0 min-h-0">
          <div className="h-[72px] flex flex-col justify-center p-4 border-b shrink-0">
            <h3 className="font-semibold text-sm">Việc làm đã ứng tuyển</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Danh sách các vị trí ứng tuyển của bạn</p>
          </div>

          <ScrollArea className="flex-1 min-h-0">
            {isLoadingApps ? (
              <div className="p-4 space-y-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Skeleton className="size-10 rounded-lg" />
                      <div className="space-y-1.5 flex-1">
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-3 w-1/2" />
                      </div>
                    </div>
                    <Skeleton className="h-8 w-full rounded-md" />
                  </div>
                ))}
              </div>
            ) : applications.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-8 text-center text-muted-foreground">
                <Building2 className="size-8 mb-2 opacity-40" />
                <p className="text-sm">Bạn chưa ứng tuyển vị trí nào</p>
              </div>
            ) : (
              <div className="p-4 space-y-4">
                {applications.map((app) => {
                  const existing = conversations.find((c) => c.companyId === app.companyId)
                  const isStarting = startConversationMutation.isPending && startConversationMutation.variables === app.id

                  return (
                    <div key={app.id} className="p-3 border rounded-lg bg-card text-card-foreground shadow-xs space-y-3">
                      <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border bg-background p-1 overflow-hidden">
                          {app.logoUrl ? (
                            <span
                              aria-label={`${app.companyName} logo`}
                              className="size-full bg-contain bg-center bg-no-repeat"
                              role="img"
                              style={{ backgroundImage: `url("${app.logoUrl}")` }}
                            />
                          ) : (
                            getCompanyMark(app.companyName)
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <h4 className="text-sm font-semibold text-foreground truncate leading-snug">
                            {app.title}
                          </h4>
                          <p className="text-xs text-muted-foreground truncate mt-0.5">
                            {app.companyName}
                          </p>
                        </div>
                      </div>

                      {existing ? (
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full text-xs h-8 cursor-pointer"
                          onClick={() => selectConversation(existing.id)}
                        >
                          Mở đoạn chat
                        </Button>
                      ) : (
                        <Button
                          variant="default"
                          size="sm"
                          className="w-full text-xs h-8 cursor-pointer"
                          disabled={startConversationMutation.isPending}
                          onClick={() => handleStartConversation(app.id)}
                        >
                          {isStarting ? (
                            <>
                              <Spinner className="mr-1.5 size-3" />
                              Đang kết nối...
                            </>
                          ) : (
                            "Nhắn tin"
                          )}
                        </Button>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </ScrollArea>
        </div>
      </div>
    </div>
  )
}

export default function CandidateChatPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen w-screen items-center justify-center p-8 bg-background">
          <Spinner className="size-8" />
        </div>
      }
    >
      <CandidateChatContainer />
    </Suspense>
  )
}
