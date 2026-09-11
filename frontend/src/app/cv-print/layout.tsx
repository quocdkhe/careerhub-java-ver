import { Be_Vietnam_Pro, Lora, Montserrat, Roboto } from "next/font/google"

import { PDF_PAGE_TOP_MARGIN_PX } from "@/lib/server/pdf-page-margin"

// Same four CV fonts as (user)/create-cv/layout.tsx, exposed as the same CSS
// variables — this route renders the same CvRenderer tree but isn't nested
// under (user)/create-cv, so it needs its own copy of this font setup.

const roboto = Roboto({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "700"],
  variable: "--font-cv-roboto",
})

const beVietnam = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cv-be-vietnam",
})

const lora = Lora({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cv-lora",
})

const montserrat = Montserrat({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cv-montserrat",
})

export default function CvPrintLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div
      className={`${roboto.variable} ${beVietnam.variable} ${lora.variable} ${montserrat.variable}`}
    >
      {/* Sections are deliberately allowed to break across a PDF page —
          break-inside:avoid on data-section-id used to force a whole
          overflowing section onto the next page, leaving a large gap. Chrome's
          print engine never slices a single line of text mid-glyph on its
          own (a line box is atomic), so leaving break-inside at its default
          `auto` here already gives "break between lines, never inside one"
          for free, unlike the old html2canvas+jsPDF pixel-slicing export
          which had no line awareness at all. */}
      <style>{`
        html, body { margin: 0; padding: 0; background: #ffffff; }
        /* Cancels page 1's share of the PDF_PAGE_TOP_MARGIN_PX physical page
           margin (see export-pdf/route.ts) — a negative top margin is spent
           once at the start of the document flow, not repeated at each page
           break, so page 1 stays flush while pages 2+ keep the gap above
           whatever section content now starts there. */
        body { margin-top: -${PDF_PAGE_TOP_MARGIN_PX}px; }
        [data-section-id] {
          break-inside: auto;
          page-break-inside: auto;
        }
      `}</style>
      {children}
    </div>
  )
}
