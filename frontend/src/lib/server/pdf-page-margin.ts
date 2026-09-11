/**
 * Shared between export-pdf/route.ts (Puppeteer's page.pdf() margin option)
 * and cv-print/layout.tsx (a matching negative CSS margin) to give PDF
 * pages 2+ a little breathing room above their content, now that sections
 * are allowed to break across pages instead of jumping wholesale.
 *
 * Puppeteer applies `margin.top` as blank space at the top of EVERY physical
 * page uniformly, so setting it directly would also push page 1's content
 * down. To keep page 1 flush (matching the template's own top padding), the
 * print layout cancels it with an equal `margin-top: -PDF_PAGE_TOP_MARGIN_PX`
 * on <body> — a negative top margin is "spent" once at the very start of the
 * document flow, not repeated at each page break, so it exactly offsets
 * page 1's share of the physical margin while leaving pages 2+ untouched.
 * Kept in px (not mm) so the CSS negative margin and the PDF margin convert
 * through the same 96px-per-inch ratio with no rounding drift between them.
 */
export const PDF_PAGE_TOP_MARGIN_PX = 24
