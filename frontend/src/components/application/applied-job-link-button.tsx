import { CheckCircle2Icon } from "lucide-react"
import Link from "next/link"
import type { ComponentProps } from "react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export const appliedJobsHref =
  "/tai-khoan-cua-toi/quan-ly-cong-viec/cong-viec-da-ung-tuyen"

type AppliedJobLinkButtonProps = Omit<
  ComponentProps<typeof Button>,
  "asChild" | "children"
>

// Compact "already applied" affordance for job header cards: states the outcome
// and sends the candidate to their applications instead of restating the record.
export function AppliedJobLinkButton({
  className,
  variant = "outline",
  ...props
}: AppliedJobLinkButtonProps) {
  return (
    <Button
      asChild
      variant={variant}
      // min-w-0 keeps the button from widening its grid track, so the action row
      // measures the same whether it holds the skeleton, apply, or applied state.
      className={cn("min-w-0", className)}
      {...props}
    >
      <Link href={appliedJobsHref}>
        <CheckCircle2Icon className="text-primary" />
        <span className="truncate">Đã ứng tuyển · Xem hồ sơ</span>
      </Link>
    </Button>
  )
}
