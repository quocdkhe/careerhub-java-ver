"use client"

import { useState, type ComponentProps } from "react"
import { Heart } from "lucide-react"
import { useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import {
  candidateQueryKeys,
  useToggleJobLikeMutation,
} from "@/api/candidate.api"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { openLoginModal } from "@/store/modal.slice"

type JobLikeButtonProps = Omit<ComponentProps<typeof Button>, "onClick"> & {
  jobId: string
  isLiked: boolean
  stopPropagation?: boolean
}

export function JobLikeButton({
  jobId,
  isLiked,
  stopPropagation = false,
  className,
  disabled,
  children,
  type = "button",
  variant = "outline",
  "aria-label": ariaLabel = "Lưu công việc",
  onKeyDown,
  ...props
}: JobLikeButtonProps) {
  const queryClient = useQueryClient()
  const dispatch = useAppDispatch()
  const user = useAppSelector((state) => state.auth.user)
  const isCandidate = user?.role === "Candidate"
  const toggleJobLikeMutation = useToggleJobLikeMutation()

  // Show the new state immediately instead of waiting for the invalidated liked
  // status query to come back.
  const [optimisticLiked, setOptimisticLiked] = useState<boolean | null>(null)
  const [lastServerState, setLastServerState] = useState(`${jobId}:${isLiked}`)
  const serverState = `${jobId}:${isLiked}`

  // Drop the optimistic value once the query catches up, or once the button is
  // reused for another job, so it can never disagree with the server for long.
  if (lastServerState !== serverState) {
    setLastServerState(serverState)
    setOptimisticLiked(null)
  }

  const liked = optimisticLiked ?? isLiked

  return (
    <Button
      type={type}
      variant={variant}
      aria-label={ariaLabel}
      aria-pressed={liked}
      className={cn(
        "border-border bg-input/30 hover:bg-input/30 hover:text-current",
        isLiked && "border-primary/30 bg-primary/10 text-primary dark:text-primary",
        className
      )}
      disabled={disabled || toggleJobLikeMutation.isPending}
      onClick={(event) => {
        if (stopPropagation) {
          event.stopPropagation()
        }

        if (!isCandidate) {
          dispatch(openLoginModal())
          toast.info("Đăng nhập là ứng viên để lưu công việc")
          return
        }

        toggleJobLikeMutation.mutate(jobId, {
          onSuccess: (response) => {
            const nextLiked = Boolean(response.data?.isLiked)
            setOptimisticLiked(nextLiked)
            queryClient.invalidateQueries({
              queryKey: candidateQueryKeys.likedJobsStatusRoot,
            })
            queryClient.invalidateQueries({
              queryKey: candidateQueryKeys.likedJobs,
            })
            toast.success(
              nextLiked ? "Đã lưu công việc" : "Đã bỏ lưu công việc"
            )
          },
          onError: () => {
            toast.error("Không thể cập nhật trạng thái lưu. Vui lòng thử lại.")
          },
        })
      }}
      onKeyDown={(event) => {
        if (stopPropagation) {
          event.stopPropagation()
        }

        onKeyDown?.(event)
      }}
      {...props}
    >
      <Heart className={cn(liked && "fill-current")} />
      {children}
    </Button>
  )
}
