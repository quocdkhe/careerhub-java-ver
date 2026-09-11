"use client"

import * as React from "react"
import { FileTextIcon } from "lucide-react"
import dynamic from "next/dynamic"
import { useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import {
  patchTalentSavedState,
  talentSearchQueryKeys,
  useTalentDetailQuery,
  useUpdateTalentNoteMutation,
} from "@/api/talent-search.api"
import { Drawer, DrawerContent } from "@/components/ui/drawer"

import { TalentDetailHeader } from "./talent-detail/talent-detail-header"
import { TalentDetailNote } from "./talent-detail/talent-detail-note"
import { TalentDetailParsed } from "./talent-detail/talent-detail-parsed"
import { SectionHeading, SectionSurface, SoftSeparator } from "./talent-detail/talent-detail-sections"
import { TalentDetailSkeleton } from "./talent-detail/talent-detail-skeleton"
import { getErrorMessage } from "./talent-format"

const NOTE_MAX_LENGTH = 2000

const CandidatePdfPreview = dynamic(
  () => import("@/components/cv/candidate-pdf-preview"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full items-center justify-center rounded-lg bg-muted/30 text-xs text-muted-foreground">
        Đang tải trình xem CV...
      </div>
    ),
  }
)

interface TalentDetailDrawerProps {
  resumeId: string | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function TalentDetailDrawer({
  resumeId,
  open,
  onOpenChange,
}: TalentDetailDrawerProps) {
  const { data, error, isFetching, isLoading } = useTalentDetailQuery(
    resumeId ?? "",
    open
  )
  const queryClient = useQueryClient()
  const updateNoteMutation = useUpdateTalentNoteMutation()

  const [noteDraft, setNoteDraft] = React.useState<{
    resumeId: string
    value: string
  } | null>(null)

  const detail = data?.data
  const handleClose = () => onOpenChange(false)

  const savedNote = detail?.note ?? ""
  const noteValue =
    noteDraft && noteDraft.resumeId === resumeId ? noteDraft.value : savedNote
  const hasNoteChange = noteValue !== savedNote

  const handleSaveNote = () => {
    if (!resumeId || !hasNoteChange) return

    const nextNote = noteValue.trim() ? noteValue.trim() : null
    const rollback = patchTalentSavedState(queryClient, resumeId, {
      note: nextNote,
      isSaved: true,
    })

    updateNoteMutation.mutate(
      { resumeId, note: nextNote },
      {
        onSuccess: (response) => {
          setNoteDraft(null)
          toast.success(response.message || "Đã lưu ghi chú")
        },
        onError: (mutationError) => {
          rollback()
          toast.error(getErrorMessage(mutationError, "Không thể lưu ghi chú."))
        },
        onSettled: () => {
          queryClient.invalidateQueries({ queryKey: talentSearchQueryKeys.all })
        },
      }
    )
  }

  return (
    <Drawer direction="right" open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="inset-0 h-svh w-screen max-w-none p-0 before:inset-0 before:rounded-none before:border-0 data-[vaul-drawer-direction=right]:w-screen data-[vaul-drawer-direction=right]:sm:max-w-none">
        <TalentDetailHeader
          detail={detail}
          resumeId={resumeId}
          onClose={handleClose}
        />
        <SoftSeparator />

        <div className="min-h-0 flex-1 px-6 py-4">
          {(isLoading || isFetching) && !detail ? (
            <TalentDetailSkeleton />
          ) : error ? (
            <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
              {getErrorMessage(error, "Không thể tải chi tiết ứng viên.")}
            </div>
          ) : detail ? (
            <div className="grid h-full grid-cols-1 gap-6 min-h-0 lg:grid-cols-2">
              <div className="min-h-0 min-w-0 flex-1">
                <TalentDetailParsed detail={detail} />
              </div>

              <section className="flex min-h-0 min-w-0 flex-1 flex-col gap-2.5">
                <SectionHeading icon={<FileTextIcon />}>
                  CV gốc
                </SectionHeading>
                <SectionSurface className="min-h-0 flex-1 overflow-y-auto">
                  {detail.fileUrl ? (
                    <CandidatePdfPreview
                      key={detail.fileUrl}
                      fileUrl={detail.fileUrl}
                    />
                  ) : (
                    <div className="flex h-full min-h-80 items-center justify-center text-xs text-muted-foreground/70">
                      Không có CV để xem trước.
                    </div>
                  )}
                </SectionSurface>
              </section>
            </div>
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
              Chọn một ứng viên để xem chi tiết.
            </div>
          )}
        </div>

        <SoftSeparator />
        <TalentDetailNote
          noteValue={noteValue}
          maxLength={NOTE_MAX_LENGTH}
          hasNoteChange={hasNoteChange}
          isPending={updateNoteMutation.isPending}
          isDisabled={!detail}
          onChange={(val) => {
            if (!resumeId) return
            setNoteDraft({ resumeId, value: val })
          }}
          onSave={handleSaveNote}
          onClose={handleClose}
        />
      </DrawerContent>
    </Drawer>
  )
}
