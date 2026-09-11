"use client"

import * as React from "react"

import { getTemplate } from "../templates/config"
import { useCv } from "../state/cv-state"
import { CvRenderer } from "./CvRenderer"

/**
 * Right panel: live preview. Renders the SAME sections/style state the editor
 * mutates — purely derived, no separate copy of content. Wraps the pure
 * CvRenderer with editor-only concerns: context and the active-section
 * highlight/scroll driven by `activeSectionId`. PDF export is server-side
 * (see app/api/cv/export-pdf/route.ts) and works off `doc` directly, so this
 * panel no longer needs to expose its DOM node via ref.
 */
export function PreviewPanel() {
  const { doc, activeSectionId } = useCv()
  const template = getTemplate(doc.templateId)

  const rootRef = React.useRef<HTMLDivElement | null>(null)

  // Form → preview only: when a section's form opens, reveal its block.
  React.useEffect(() => {
    if (!activeSectionId || !rootRef.current) return
    rootRef.current
      .querySelector(`[data-section-id="${activeSectionId}"]`)
      ?.scrollIntoView({ behavior: "smooth", block: "nearest" })
  }, [activeSectionId])

  return (
    <>
      {/* Highlight is driven entirely from here so templates only need to
          tag each block with data-section-id. Base rule keeps a transparent
          ring on every block so toggling animates smoothly both ways. */}
      <style>{`
        [data-section-id] {
          border-radius: 4px;
          transition: box-shadow 150ms ease;
          box-shadow: 0 0 0 0 rgba(37, 99, 235, 0);
        }
        ${
          activeSectionId
            ? `[data-section-id="${activeSectionId}"] { box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.9); }`
            : ""
        }
      `}</style>
      <CvRenderer
        ref={rootRef}
        sections={doc.sections}
        style={doc.style}
        template={template}
      />
    </>
  )
}
