"use client"

import { useLayoutEffect, useRef, useState } from "react"
import { FileTextIcon } from "lucide-react"

import { CvRenderer, CV_PAGE_WIDTH } from "@/app/(user)/create-cv/components/CvRenderer"
import { getTemplate } from "@/app/(user)/create-cv/templates/config"
import type { AnyCvSection, CvStyle } from "@/app/(user)/create-cv/types"

const CV_PAGE_HEIGHT = CV_PAGE_WIDTH * 1.414

interface CvThumbnailProps {
  sections: AnyCvSection[]
  style: CvStyle
  templateId: string
}

export function CvThumbnail({ sections, style, templateId }: CvThumbnailProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0)

  useLayoutEffect(() => {
    const el = containerRef.current
    if (!el) return

    // Measure synchronously on mount so the thumbnail appears immediately,
    // then keep it in sync via ResizeObserver (grid/column width can change
    // on window resize).
    setScale(el.getBoundingClientRect().width / CV_PAGE_WIDTH)

    const observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width
      if (width) setScale(width / CV_PAGE_WIDTH)
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  let template
  try {
    template = getTemplate(templateId)
  } catch {
    template = null
  }

  return (
    <div
      ref={containerRef}
      className="relative w-full overflow-hidden rounded-xl border border-border/60 bg-muted/30"
      style={{ aspectRatio: `${CV_PAGE_WIDTH} / ${CV_PAGE_HEIGHT}` }}
    >
      {template && scale > 0 ? (
        <div
          className="pointer-events-none absolute left-0 top-0"
          style={{
            width: CV_PAGE_WIDTH,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
          }}
        >
          <CvRenderer sections={sections} style={style} template={template} />
        </div>
      ) : (
        !template && (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-muted-foreground">
            <FileTextIcon className="size-10" strokeWidth={1.5} />
            <span className="text-xs">Không thể xem trước</span>
          </div>
        )
      )}
    </div>
  )
}
