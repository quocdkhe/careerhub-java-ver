import * as React from "react"

import type { AnyCvSection, CvStyle, CvTemplate } from "../types"
import { ElegantTemplate } from "../templates/ElegantTemplate"
import { ExpertTemplate } from "../templates/ExpertTemplate"
import { OneColumnTemplate } from "../templates/OneColumnTemplate"
import { Senior2Template } from "../templates/Senior2Template"
import { SeniorTemplate } from "../templates/SeniorTemplate"
import { TwoColumnTemplate } from "../templates/TwoColumnTemplate"

/** A4 aspect at 794px wide (~96dpi). */
export const CV_PAGE_WIDTH = 794

/**
 * Pure CV page render: picks the structure component for `template` and
 * hands it `sections`/`style`. No context, no highlight — just the A4 page,
 * exactly CV_PAGE_WIDTH wide (the ref, when forwarded, lands on this exact
 * node — callers like PDF export rely on that for correct capture sizing).
 * Used directly by PreviewPanel (live editor) and by any other caller that
 * needs to render a CV from plain data (e.g. the template gallery's picker
 * preview).
 */
export const CvRenderer = React.forwardRef<
  HTMLDivElement,
  {
    sections: AnyCvSection[]
    style: CvStyle
    template: CvTemplate
    /** Drop the editor's drop-shadow page affordance — used by the /cv-print
     * route so the exported PDF is the bare CV, no on-screen-only chrome. */
    withShadow?: boolean
  }
>(function CvRenderer({ sections, style, template, withShadow = true }, ref) {
  return (
    <div
      ref={ref}
      style={{
        width: CV_PAGE_WIDTH,
        minHeight: CV_PAGE_WIDTH * 1.414,
        backgroundColor: "#ffffff",
        boxShadow: withShadow ? "0 2px 12px rgba(0,0,0,0.18)" : "none",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        {template.structureType === "one-column" ? (
          <OneColumnTemplate sections={sections} style={style} template={template} />
        ) : template.structureType === "two-column" ? (
          <TwoColumnTemplate sections={sections} style={style} template={template} />
        ) : template.structureType === "senior" ? (
          <SeniorTemplate sections={sections} style={style} template={template} />
        ) : template.structureType === "expert" ? (
          <ExpertTemplate sections={sections} style={style} template={template} />
        ) : template.structureType === "senior-2" ? (
          <Senior2Template sections={sections} style={style} template={template} />
        ) : (
          <ElegantTemplate sections={sections} style={style} template={template} />
        )}
      </div>
    </div>
  )
})
