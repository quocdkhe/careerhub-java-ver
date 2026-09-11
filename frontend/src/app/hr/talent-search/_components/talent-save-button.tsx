"use client"

import { type ComponentProps } from "react"
import { BookmarkIcon } from "lucide-react"
import { useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import {
  patchTalentSavedState,
  talentSearchQueryKeys,
  useToggleSaveTalentMutation,
} from "@/api/talent-search.api"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { getErrorMessage } from "./talent-format"

type TalentSaveButtonProps = Omit<ComponentProps<typeof Button>, "onClick"> & {
  resumeId: string
  isSaved: boolean
}

export default function TalentSaveButton({
  resumeId,
  isSaved,
  className,
  disabled,
  children,
  type = "button",
  variant = "outline",
  ...props
}: TalentSaveButtonProps) {
  const queryClient = useQueryClient()
  const toggleSaveMutation = useToggleSaveTalentMutation()

  return (
    <Button
      type={type}
      variant={variant}
      aria-label={isSaved ? "Bỏ lưu ứng viên" : "Lưu ứng viên"}
      aria-pressed={isSaved}
      className={cn(
        isSaved && (variant === "default" ? "text-white" : "text-primary"),
        className
      )}
      disabled={disabled || toggleSaveMutation.isPending}
      onClick={() => {
        // Lật cờ ngay để bấm có phản hồi tức thì; rollback nếu API lỗi.
        const rollback = patchTalentSavedState(queryClient, resumeId, {
          isSaved: !isSaved,
        })

        toggleSaveMutation.mutate(resumeId, {
          onSuccess: (response) => {
            toast.success(
              response.message ||
                (response.data?.isSaved
                  ? "Đã lưu ứng viên"
                  : "Đã bỏ lưu ứng viên")
            )
          },
          onError: (error) => {
            rollback()
            toast.error(
              getErrorMessage(error, "Không thể cập nhật trạng thái lưu.")
            )
          },
          onSettled: () => {
            queryClient.invalidateQueries({
              queryKey: talentSearchQueryKeys.all,
            })
          },
        })
      }}
      {...props}
    >
      <BookmarkIcon className={cn(isSaved && "fill-current")} />
      {children}
    </Button>
  )
}
