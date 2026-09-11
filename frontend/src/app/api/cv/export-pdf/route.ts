import { NextRequest, NextResponse } from "next/server"

import { getTemplate } from "@/app/(user)/create-cv/templates/config"
import type { AnyCvSection, CvStyle } from "@/app/(user)/create-cv/types"
import { getBrowser } from "@/lib/server/pdf-browser"
import { putPdfDraft } from "@/lib/server/pdf-draft-store"
import { PDF_PAGE_TOP_MARGIN_PX } from "@/lib/server/pdf-page-margin"

interface ExportPdfRequestBody {
  name: string
  templateId: string
  sections: AnyCvSection[]
  style: CvStyle
}

function isValidBody(body: unknown): body is ExportPdfRequestBody {
  if (!body || typeof body !== "object") return false
  const b = body as Record<string, unknown>
  return (
    typeof b.name === "string" &&
    typeof b.templateId === "string" &&
    Array.isArray(b.sections) &&
    !!b.style &&
    typeof b.style === "object"
  )
}

/**
 * Base URL Puppeteer navigates to for /cv-print/[token] — deliberately NOT
 * `request.nextUrl.origin`. In production that's the public
 * https://career-hub.quocdk.id.vn URL behind Cloudflare, and having the
 * container's own headless Chrome call back out through Cloudflare's edge to
 * reach itself is exactly the kind of hop that fails (WAF/bot checks, DNS,
 * egress rules) — it was the actual cause of a 500 that looked like a CORS
 * error in the browser. Puppeteer and the Next.js server run in the same
 * container, so loopback is both correct and faster. Override via
 * PDF_RENDER_BASE_URL if the server ever runs on a non-default port/host.
 */
function internalOrigin(): string {
  return (
    process.env.PDF_RENDER_BASE_URL ||
    `http://127.0.0.1:${process.env.PORT || 3000}`
  )
}

/** RFC 5987-encoded filename for Content-Disposition, since CV names are
 * routinely Vietnamese. Keeps a plain ASCII fallback for older clients. */
function contentDisposition(filename: string): string {
  const ascii = filename.replace(/[^\x20-\x7E]/g, "_")
  return `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(filename)}`
}

/**
 * Renders a CV to PDF server-side via a real headless Chrome (Puppeteer)
 * printing an internal /cv-print/[token] page, instead of the old client-side
 * html2canvas+jsPDF rasterization. Chrome's print engine respects CSS break
 * rules, so sections tagged data-section-id (see cv-print/layout.tsx) never
 * get sliced across a page boundary.
 */
export async function POST(request: NextRequest) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ message: "Invalid JSON body" }, { status: 400 })
  }
  if (!isValidBody(body)) {
    return NextResponse.json({ message: "Invalid CV payload" }, { status: 400 })
  }

  try {
    getTemplate(body.templateId)
  } catch {
    return NextResponse.json(
      { message: `Unknown templateId: ${body.templateId}` },
      { status: 400 }
    )
  }

  const token = putPdfDraft({
    name: body.name,
    templateId: body.templateId,
    sections: body.sections,
    style: body.style,
  })

  const browser = await getBrowser()
  const page = await browser.newPage()
  try {
    await page.goto(`${internalOrigin()}/cv-print/${token}`, {
      waitUntil: "networkidle0",
    })
    const pdfBuffer = await page.pdf({
      format: "a4",
      printBackground: true,
      // top is cancelled out on page 1 by a matching negative margin on
      // <body> in cv-print/layout.tsx — see PDF_PAGE_TOP_MARGIN_PX.
      margin: {
        top: `${PDF_PAGE_TOP_MARGIN_PX}px`,
        right: "0mm",
        bottom: "0mm",
        left: "0mm",
      },
    })

    return new NextResponse(Buffer.from(pdfBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": contentDisposition(`${body.name}.pdf`),
      },
    })
  } catch (err) {
    console.error("[export-pdf] Puppeteer render failed:", err)
    return NextResponse.json(
      { message: "Không thể tạo file PDF từ CV." },
      { status: 500 }
    )
  } finally {
    await page.close()
  }
}
