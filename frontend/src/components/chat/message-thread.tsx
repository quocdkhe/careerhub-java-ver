import * as React from "react"
import { AlertCircle, ChevronDown, Clock } from "lucide-react"

import { MessageDto } from "@/types/chat"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Skeleton } from "@/components/ui/skeleton"
import { formatMessageDate, formatMessageTime, isSameMessageGroup } from "@/utils/chat-time"

const NEAR_BOTTOM_THRESHOLD_PX = 100

interface MessageThreadProps {
  messages: MessageDto[]
  isLoading: boolean
  isMine: (msg: MessageDto) => boolean
  conversationKey: string | null
  otherPartyName?: string
  otherPartyAvatar?: string | null
  onRetry?: (msg: MessageDto) => void
  className?: string
}

function getInitials(name?: string) {
  if (!name) return "C"
  return name.split(" ").slice(-2).map((n) => n[0]).join("").toUpperCase()
}

// Messenger-style corner rounding: bubbles are generously rounded, except on the
// sender's own side where consecutive bubbles in a group flatten against each other.
// The last bubble of a group closes the group off, so its bottom corner on the
// avatar/sender side returns to the full radius — only mid-group corners stay flat.
function getBubbleRadius(isMine: boolean, groupedWithPrev: boolean, groupedWithNext: boolean) {
  // Literal class strings (no interpolation) so Tailwind can statically extract them.
  if (isMine) {
    const top = groupedWithPrev ? "rounded-tr-[6px]" : "rounded-tr-[18px]"
    const bottom = groupedWithNext ? "rounded-br-[6px]" : "rounded-br-[18px]"
    return `rounded-[18px] ${top} ${bottom}`
  }
  const top = groupedWithPrev ? "rounded-tl-[6px]" : "rounded-tl-[18px]"
  const bottom = groupedWithNext ? "rounded-bl-[6px]" : "rounded-bl-[18px]"
  return `rounded-[18px] ${top} ${bottom}`
}

export function MessageThread({
  messages,
  isLoading,
  isMine,
  conversationKey,
  otherPartyName,
  otherPartyAvatar,
  onRetry,
  className,
}: MessageThreadProps) {
  const viewportRef = React.useRef<HTMLDivElement>(null)
  const bottomRef = React.useRef<HTMLDivElement>(null)
  const isNearBottomRef = React.useRef(true)
  const prevConversationKeyRef = React.useRef(conversationKey)
  const prevLengthRef = React.useRef(messages.length)
  const [newMessageCount, setNewMessageCount] = React.useState(0)

  const scrollToBottom = React.useCallback((behavior: ScrollBehavior) => {
    bottomRef.current?.scrollIntoView({ behavior })
    setNewMessageCount(0)
  }, [])

  // Conversation switched: hard-jump to bottom and reset tracking.
  React.useEffect(() => {
    if (prevConversationKeyRef.current !== conversationKey) {
      prevConversationKeyRef.current = conversationKey
      prevLengthRef.current = messages.length
      isNearBottomRef.current = true
      scrollToBottom("auto")
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversationKey])

  // New message arrived: scroll only if it's mine or the user is already near the bottom.
  React.useEffect(() => {
    if (messages.length > prevLengthRef.current) {
      const lastMessage = messages[messages.length - 1]
      if (lastMessage && (isMine(lastMessage) || isNearBottomRef.current)) {
        scrollToBottom("smooth")
      } else {
        setNewMessageCount((count) => count + (messages.length - prevLengthRef.current))
      }
    }
    prevLengthRef.current = messages.length
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages.length])

  const handleViewportScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget
    const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < NEAR_BOTTOM_THRESHOLD_PX
    isNearBottomRef.current = nearBottom
    if (nearBottom) setNewMessageCount(0)
  }

  return (
    <div className={`relative flex-1 min-h-0 flex flex-col ${className ?? ""}`}>
      <ScrollArea
        className="flex-1 min-h-0 p-4 bg-background"
        viewportRef={viewportRef}
        onViewportScroll={handleViewportScroll}
      >
        {isLoading ? (
          <div className="space-y-4">
            <div className="flex justify-start">
              <Skeleton className="h-10 w-2/3 rounded-[18px]" />
            </div>
            <div className="flex justify-end">
              <Skeleton className="h-12 w-1/2 rounded-[18px]" />
            </div>
            <div className="flex justify-start">
              <Skeleton className="h-8 w-1/3 rounded-[18px]" />
            </div>
          </div>
        ) : (
          <div className="flex flex-col">
            {messages.map((msg, index) => {
              const prev = messages[index - 1]
              const next = messages[index + 1]
              const isMineMsg = isMine(msg)

              const showDateDivider =
                index === 0 ||
                (msg.createdAt &&
                  prev?.createdAt &&
                  new Date(msg.createdAt).toDateString() !== new Date(prev.createdAt).toDateString())

              const isGroupedWithPrev = !showDateDivider && !!prev && isSameMessageGroup(prev, msg)
              const isGroupedWithNext = !!next && isSameMessageGroup(msg, next)

              return (
                <React.Fragment key={msg.id}>
                  {showDateDivider && msg.createdAt && (
                    <div className="sticky top-0 z-10 flex justify-center my-2 py-1">
                      <span className="text-[10px] bg-muted px-2 py-0.5 rounded text-muted-foreground font-medium shadow-sm">
                        {formatMessageDate(msg.createdAt)}
                      </span>
                    </div>
                  )}
                  <div className={index === 0 ? "" : isGroupedWithPrev ? "mt-0.5" : "mt-3"}>
                    {/* Bubble row: only the avatar and the bubble live here, so `items-end`
                        lines the avatar up with the bottom of the bubble itself. */}
                    <div className={`flex items-end gap-2 ${isMineMsg ? "justify-end" : "justify-start"}`}>
                      {!isMineMsg && (
                        <div className="size-6 shrink-0">
                          {!isGroupedWithNext && (
                            <Avatar size="sm">
                              <AvatarImage src={otherPartyAvatar || undefined} alt={otherPartyName} />
                              <AvatarFallback>{getInitials(otherPartyName)}</AvatarFallback>
                            </Avatar>
                          )}
                        </div>
                      )}
                      <div
                        className={`px-3.5 py-2 text-sm leading-snug max-w-[70%] min-w-0 ${getBubbleRadius(
                          isMineMsg,
                          isGroupedWithPrev,
                          isGroupedWithNext,
                        )} ${msg.status === "pending" ? "opacity-70" : ""} ${
                          isMineMsg
                            ? "bg-primary text-primary-foreground shadow-sm"
                            : "bg-muted text-foreground border border-border shadow-xs"
                        }`}
                      >
                        <p className="whitespace-pre-wrap break-words break-all">{msg.content}</p>
                      </div>
                    </div>

                    {/* Meta row, indented past the avatar gutter so it stays under the bubble. */}
                    {msg.status === "failed" ? (
                      <div className={`flex mt-1 ${isMineMsg ? "justify-end" : "justify-start pl-8"}`}>
                        <button
                          type="button"
                          onClick={() => onRetry?.(msg)}
                          className="flex items-center gap-1 text-[9px] text-destructive px-1 cursor-pointer hover:underline"
                        >
                          <AlertCircle className="size-2.5" />
                          Gửi lại thất bại
                        </button>
                      </div>
                    ) : (
                      !isGroupedWithNext &&
                      msg.createdAt && (
                        <div className={`flex mt-1 ${isMineMsg ? "justify-end" : "justify-start pl-8"}`}>
                          <span className="flex items-center gap-1 text-[9px] text-muted-foreground px-1">
                            {msg.status === "pending" && <Clock className="size-2.5" />}
                            {formatMessageTime(msg.createdAt)}
                          </span>
                        </div>
                      )
                    )}
                  </div>
                </React.Fragment>
              )
            })}
            <div ref={bottomRef} />
          </div>
        )}
      </ScrollArea>

      {newMessageCount > 0 && (
        <button
          type="button"
          onClick={() => scrollToBottom("smooth")}
          className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-1 rounded-full bg-primary text-primary-foreground text-xs px-3 py-1.5 shadow-md cursor-pointer hover:opacity-90"
        >
          {newMessageCount} tin nhắn mới
          <ChevronDown className="size-3.5" />
        </button>
      )}
    </div>
  )
}
