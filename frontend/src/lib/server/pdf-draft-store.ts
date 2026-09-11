import "server-only"

import { randomUUID } from "node:crypto"

import type { AnyCvSection, CvStyle } from "@/app/(user)/create-cv/types"

export interface PdfDraft {
  name: string
  templateId: string
  sections: AnyCvSection[]
  style: CvStyle
}

/**
 * Process-wide handoff between the export-pdf API route and the /cv-print
 * page it drives Puppeteer to: the route stores the CV the client just
 * posted under a one-time token, Puppeteer navigates to /cv-print/[token],
 * and the print page reads it back — all within the same always-on Node
 * process, so a plain Map is enough (no Redis / DB round-trip needed).
 *
 * Entries are deleted as soon as they're read, with a TTL as a safety net in
 * case Puppeteer navigation never happens (e.g. it crashes before loading).
 */
const DRAFT_TTL_MS = 60_000

// Stored on `globalThis` rather than a plain module-level variable: Next.js
// dev (Turbopack) compiles the API route and the /cv-print page as separate
// bundles and can re-evaluate a route's module independently of the page's,
// which would silently reset a closured Map to empty between the POST and
// the following GET. `globalThis` is the one thing guaranteed to be the same
// object across every module instance in the process.
const globalForPdfDrafts = globalThis as unknown as {
  __cvPdfDrafts?: Map<string, { draft: PdfDraft; expiresAt: number }>
}
const drafts =
  globalForPdfDrafts.__cvPdfDrafts ??
  (globalForPdfDrafts.__cvPdfDrafts = new Map())

function pruneExpired() {
  const now = Date.now()
  for (const [token, entry] of drafts) {
    if (entry.expiresAt <= now) drafts.delete(token)
  }
}

export function putPdfDraft(draft: PdfDraft): string {
  pruneExpired()
  const token = randomUUID()
  drafts.set(token, { draft, expiresAt: Date.now() + DRAFT_TTL_MS })
  return token
}

/** Reads and immediately deletes the draft — each token is single-use. */
export function takePdfDraft(token: string): PdfDraft | null {
  const entry = drafts.get(token)
  drafts.delete(token)
  if (!entry || entry.expiresAt <= Date.now()) return null
  return entry.draft
}
