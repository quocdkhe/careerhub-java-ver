import { notFound } from "next/navigation"

import { CvRenderer } from "@/app/(user)/create-cv/components/CvRenderer"
import { getTemplate } from "@/app/(user)/create-cv/templates/config"
import { takePdfDraft } from "@/lib/server/pdf-draft-store"

// This page only ever exists to be screenshotted by Puppeteer immediately
// after the export-pdf route stores the draft — it must never be cached.
export const dynamic = "force-dynamic"

export default async function CvPrintPage({
  params,
}: {
  params: Promise<{ token: string }>
}) {
  const { token } = await params
  const draft = takePdfDraft(token)
  if (!draft) notFound()

  const template = getTemplate(draft.templateId)

  return (
    <div style={{ display: "flex", justifyContent: "center" }}>
      <CvRenderer
        sections={draft.sections}
        style={draft.style}
        template={template}
        withShadow={false}
      />
    </div>
  )
}
