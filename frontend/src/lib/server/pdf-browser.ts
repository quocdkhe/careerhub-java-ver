import "server-only"

import puppeteer, { type Browser } from "puppeteer"

/**
 * Process-wide singleton Chromium instance. Launching Chromium per request
 * costs ~200-500ms and a chunk of RAM — since this app runs on a persistent
 * Next.js server (not serverless), we launch once and reuse it for every PDF
 * export, opening/closing only a `Page` per request.
 */
// Stored on `globalThis` for the same reason as pdf-draft-store.ts: Next.js
// dev (Turbopack) can re-evaluate this module per route bundle, and a plain
// module-level variable would launch a fresh Chromium per export instead of
// reusing one process-wide instance.
const globalForPdfBrowser = globalThis as unknown as {
  __cvPdfBrowser?: Promise<Browser> | null
}

async function launchBrowser(): Promise<Browser> {
  const browser = await puppeteer.launch({
    headless: true,
    // In Docker (see Dockerfile) PUPPETEER_SKIP_DOWNLOAD skips Puppeteer's
    // own bundled Chromium and PUPPETEER_EXECUTABLE_PATH points at the
    // system `chromium` package instead; unset locally, where Puppeteer's
    // own downloaded build (~/.cache/puppeteer) is used.
    executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || undefined,
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      // Chrome's crashpad handler needs a writable database dir under $HOME
      // and fails to launch at all without one — the container's non-root
      // user has no home directory, so crash reporting is disabled instead
      // (nothing here depends on it; a dead browser is just relaunched).
      "--disable-crash-reporter",
    ],
  })
  // If Chromium crashes or is killed, drop the cached promise so the next
  // export call launches a fresh instance instead of reusing a dead one.
  browser.once("disconnected", () => {
    globalForPdfBrowser.__cvPdfBrowser = null
  })
  return browser
}

export function getBrowser(): Promise<Browser> {
  if (!globalForPdfBrowser.__cvPdfBrowser) {
    globalForPdfBrowser.__cvPdfBrowser = launchBrowser()
  }
  return globalForPdfBrowser.__cvPdfBrowser
}
