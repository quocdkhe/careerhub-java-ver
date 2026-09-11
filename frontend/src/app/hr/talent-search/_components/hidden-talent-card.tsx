import { EyeOffIcon, StickyNoteIcon } from "lucide-react"

import { Card } from "@/components/ui/card"
import type { SavedTalentCard } from "@/types/talent-search"
import TalentSaveButton from "./talent-save-button"

// Ứng viên đã tắt CV public sau khi HR lưu: BE không trả bất kỳ dữ liệu CV nào
// nữa, chỉ còn ghi chú của HR. Giữ card lại để HR chủ động bỏ lưu.
export default function HiddenTalentCard({
  candidate,
}: {
  candidate: SavedTalentCard
}) {
  return (
    <Card className="gap-0 border-amber-500/20 p-0 shadow-sm ring-1 ring-border">
      <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <EyeOffIcon className="size-5" />
          </div>
          <div className="min-w-0 space-y-1">
            <div className="font-semibold text-foreground">
              {candidate.displayName}
            </div>
            <p className="text-muted-foreground">
              Ứng viên đã gỡ CV khỏi chế độ công khai nên không xem được hồ sơ
              nữa. Ghi chú của bạn vẫn được giữ lại.
            </p>
            {candidate.note ? (
              <div className="flex gap-2 rounded-md bg-muted/50 p-2 text-xs text-muted-foreground">
                <StickyNoteIcon className="mt-0.5 size-3.5 shrink-0" />
                <p className="min-w-0">{candidate.note}</p>
              </div>
            ) : null}
          </div>
        </div>

        <TalentSaveButton
          resumeId={candidate.resumeId}
          isSaved
          size="sm"
          className="shrink-0"
        >
          Bỏ lưu
        </TalentSaveButton>
      </div>
    </Card>
  )
}
