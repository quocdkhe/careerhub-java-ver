import { MessageDto } from "@/types/chat"

export const MESSAGE_GROUP_THRESHOLD_MINUTES = 5

export function formatMessageTime(dateString: string) {
  try {
    const date = new Date(dateString)
    return new Intl.DateTimeFormat("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(date)
  } catch {
    return ""
  }
}

export function formatMessageDate(dateString: string) {
  try {
    const date = new Date(dateString)
    const today = new Date()
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)

    if (date.toDateString() === today.toDateString()) {
      return "Hôm nay"
    } else if (date.toDateString() === yesterday.toDateString()) {
      return "Hôm qua"
    } else {
      return new Intl.DateTimeFormat("vi-VN", {
        day: "numeric",
        month: "numeric",
        year: "numeric",
      }).format(date)
    }
  } catch {
    return ""
  }
}

export function isSameMessageGroup(a: MessageDto, b: MessageDto): boolean {
  if (a.senderId !== b.senderId) return false
  if (!a.createdAt || !b.createdAt) return false

  const dateA = new Date(a.createdAt)
  const dateB = new Date(b.createdAt)
  if (dateA.toDateString() !== dateB.toDateString()) return false

  return Math.abs(dateB.getTime() - dateA.getTime()) / 60000 <= MESSAGE_GROUP_THRESHOLD_MINUTES
}
