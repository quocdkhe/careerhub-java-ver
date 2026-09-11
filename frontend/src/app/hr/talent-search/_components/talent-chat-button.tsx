"use client"

import { type ComponentProps } from "react"
import { MessageSquareIcon } from "lucide-react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

import { useStartConversationWithTalent } from "@/api/chat.api"
import { Button } from "@/components/ui/button"
import { getErrorMessage } from "./talent-format"

type TalentChatButtonProps = Omit<ComponentProps<typeof Button>, "onClick"> & {
  resumeId: string
}

export default function TalentChatButton({
  resumeId,
  className,
  disabled,
  children,
  type = "button",
  variant = "outline",
  ...props
}: TalentChatButtonProps) {
  const router = useRouter()
  const startConversationMutation = useStartConversationWithTalent()

  return (
    <Button
      type={type}
      variant={variant}
      aria-label="Nhắn tin"
      className={className}
      disabled={disabled || startConversationMutation.isPending}
      onClick={() => {
        startConversationMutation.mutate(resumeId, {
          onSuccess: (response) => {
            const conversationId = response.data?.id
            if (conversationId) {
              router.push(`/hr/chat?id=${conversationId}`)
            }
          },
          onError: (error) =>
            toast.error(
              getErrorMessage(error, "Không thể mở cuộc trò chuyện.")
            ),
        })
      }}
      {...props}
    >
      <MessageSquareIcon />
      {children}
    </Button>
  )
}
