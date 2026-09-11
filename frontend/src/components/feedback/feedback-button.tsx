"use client"

import { MessageSquareQuote } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useAppDispatch } from "@/store/hooks"
import { openFeedbackModal } from "@/store/modal.slice"

export function FeedbackButton() {
  const dispatch = useAppDispatch()

  return (
    <Button
      className="fixed bottom-6 right-6 z-40 h-11 rounded-full px-4 shadow-lg"
      onClick={() => dispatch(openFeedbackModal())}
    >
      <MessageSquareQuote />
      Góp ý
    </Button>
  )
}
