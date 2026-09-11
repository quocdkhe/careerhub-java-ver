"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { cn } from "@/lib/utils"

import { cvQueryKeys, useCreateCvMutation } from "@/api/cv.api"
import { CvRenderer, CV_PAGE_WIDTH } from "@/app/(user)/create-cv/components/CvRenderer"
import { SAMPLE_CONTENT_PRESETS } from "@/app/(user)/create-cv/sample-cv"
import type { CvTemplate } from "@/app/(user)/create-cv/types"

/** Visual width the scaled CV renders at. */
const PREVIEW_WIDTH = 420
/** The box is a bit wider than the CV itself so the vertical scrollbar has
 * its own gutter instead of overlapping the content. */
const PREVIEW_BOX_WIDTH = PREVIEW_WIDTH + 20
/** Fixed viewport height for the left preview — taller than one A4 page's
 * scaled height so it reads as generous, with overflow-y scroll for CVs
 * that render across multiple pages. */
const PREVIEW_HEIGHT = 640

export function TemplatePreviewModal({
  template,
  open,
  onOpenChange,
}: {
  template: CvTemplate | null
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {template && (
        // Keyed on the template id so switching templates (while the modal
        // stays mounted across opens) always starts from the first preset,
        // without reaching for an effect just to reset state on prop change.
        <TemplatePreviewModalContent
          key={template.id}
          template={template}
          onCreated={() => onOpenChange(false)}
        />
      )}
    </Dialog>
  )
}

function TemplatePreviewModalContent({
  template,
  onCreated,
}: {
  template: CvTemplate
  onCreated: () => void
}) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const createCvMutation = useCreateCvMutation()

  const [presetId, setPresetId] = React.useState(SAMPLE_CONTENT_PRESETS[0].id)
  const preset =
    SAMPLE_CONTENT_PRESETS.find((p) => p.id === presetId) ??
    SAMPLE_CONTENT_PRESETS[0]

  const handleCreate = () => {
    if (createCvMutation.isPending) return
    createCvMutation.mutate(
      {
        name: `CV ${preset.label}`,
        templateId: template.id,
        sections: preset.sections,
        style: template.defaultStyle,
      },
      {
        onSuccess: (res) => {
          const created = res.data
          if (!created) return
          queryClient.invalidateQueries({ queryKey: cvQueryKeys.list })
          onCreated()
          router.push(`/create-cv?cvId=${created.id}`)
        },
        onError: (error) => {
          const message =
            error.response?.data?.message ||
            "Không thể tạo CV. Vui lòng thử lại."
          toast.error(message)
        },
      }
    )
  }

  return (
    <DialogContent className="max-h-[94vh] overflow-y-auto sm:max-w-4xl">
      <DialogHeader>
        <DialogTitle>{template.name}</DialogTitle>
        <DialogDescription>
          Xem trước mẫu với nội dung mẫu, sau đó chọn một nội dung để bắt đầu
          tạo CV.
        </DialogDescription>
      </DialogHeader>

      {/* Left column width must match PREVIEW_BOX_WIDTH above. */}
      <div className="grid grid-cols-1 gap-8 sm:grid-cols-[440px_1fr]">
        {/* Left: live preview, scaled down but scrollable for CVs taller
            than one page. Box is a touch wider than the CV itself so the
            scrollbar gets its own gutter instead of sitting over the
            content; overflow-x-hidden guarantees no horizontal scroll. */}
        <div
          className="mx-auto overflow-y-auto overflow-x-hidden rounded-lg border bg-muted/30"
          style={{ width: PREVIEW_BOX_WIDTH, height: PREVIEW_HEIGHT }}
        >
          <div
            style={{
              width: CV_PAGE_WIDTH,
              transform: `scale(${PREVIEW_WIDTH / CV_PAGE_WIDTH})`,
              transformOrigin: "top left",
            }}
          >
            <CvRenderer
              sections={preset.sections}
              style={template.defaultStyle}
              template={template}
            />
          </div>
        </div>

        {/* Right: sample content picker + create button */}
        <div className="flex flex-col gap-4">
          <div>
            <div className="mb-2 text-sm font-semibold text-foreground">
              Chọn nội dung mẫu
            </div>
            <RadioGroup value={presetId} onValueChange={setPresetId}>
              {SAMPLE_CONTENT_PRESETS.map((p) => (
                <Label
                  key={p.id}
                  htmlFor={`preset-${p.id}`}
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-lg border p-3 font-normal transition-colors",
                    presetId === p.id
                      ? "border-primary bg-primary/5"
                      : "hover:border-border"
                  )}
                >
                  <RadioGroupItem value={p.id} id={`preset-${p.id}`} />
                  {p.label}
                </Label>
              ))}
            </RadioGroup>
          </div>

          <Button
            onClick={handleCreate}
            disabled={createCvMutation.isPending}
            className="mt-auto"
          >
            {createCvMutation.isPending && (
              <Loader2 className="size-4 animate-spin" />
            )}
            Tạo CV
          </Button>
        </div>
      </div>
    </DialogContent>
  )
}
