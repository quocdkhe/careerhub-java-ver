/** Small color helpers — hex in, hex out. No external deps. */

function clamp(n: number): number {
  return Math.min(255, Math.max(0, Math.round(n)))
}

export function hexToRgb(hex: string): [number, number, number] {
  let h = hex.replace("#", "")
  if (h.length === 3)
    h = h
      .split("")
      .map((c) => c + c)
      .join("")
  const n = parseInt(h || "000000", 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function rgbToHex(r: number, g: number, b: number): string {
  return (
    "#" +
    [r, g, b].map((v) => clamp(v).toString(16).padStart(2, "0")).join("")
  )
}

/** Mix a color toward white (amount 0..1). */
export function lighten(hex: string, amount: number): string {
  const [r, g, b] = hexToRgb(hex)
  return rgbToHex(
    r + (255 - r) * amount,
    g + (255 - g) * amount,
    b + (255 - b) * amount
  )
}

/** Mix a color toward black (amount 0..1). */
export function darken(hex: string, amount: number): string {
  const [r, g, b] = hexToRgb(hex)
  return rgbToHex(r * (1 - amount), g * (1 - amount), b * (1 - amount))
}

/** WCAG-ish relative luminance, 0 (black) .. 1 (white). */
export function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** Readable text color (near-white or near-black) for a given background. */
export function contrastText(bgHex: string): string {
  return luminance(bgHex) > 0.45 ? "#1f2429" : "#f4f5f0"
}

/**
 * Fallback secondary accent when style.secondaryColor is null: a derived
 * shade of primary that still reads on a white background.
 */
export function deriveSecondary(primaryHex: string): string {
  return luminance(primaryHex) > 0.45
    ? darken(primaryHex, 0.35)
    : lighten(primaryHex, 0.3)
}
