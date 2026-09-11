"use client"

import { type ComponentProps, type MouseEvent } from "react"

import { Button } from "@/components/ui/button"

export function ScrollToFormButton({
  targetId = "hr-register-form",
  onClick,
  ...props
}: ComponentProps<typeof Button> & { targetId?: string }) {
  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    document
      .getElementById(targetId)
      ?.scrollIntoView({ behavior: "smooth", block: "start" })
    onClick?.(event)
  }

  return <Button onClick={handleClick} {...props} />
}
