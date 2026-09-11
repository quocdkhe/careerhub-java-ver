import type { CvStyle } from "../types"
import { contrastText, deriveSecondary } from "../lib/color"
import { FONT_SIZE_PX } from "./config"

/**
 * Resolved presentation values templates render with. Derived from CvStyle —
 * this is the ONLY interpretation layer; style itself stays a fixed set of
 * named parameters.
 */
export interface ResolvedTheme {
  fontFamily: string
  basePx: number
  lineHeight: number
  primary: string
  /** secondaryColor, or a derived shade of primary when null. */
  secondary: string
  /** Readable text color on a primary-colored background. */
  onPrimary: string
}

export function resolveTheme(style: CvStyle): ResolvedTheme {
  return {
    fontFamily: style.fontFamily,
    basePx: FONT_SIZE_PX[style.fontSize],
    lineHeight: style.lineHeight,
    primary: style.primaryColor,
    secondary: style.secondaryColor ?? deriveSecondary(style.primaryColor),
    onPrimary: contrastText(style.primaryColor),
  }
}

export function formatRange(start: string, end: string): string {
  if (!start && !end) return ""
  return `${start}  -  ${end}`
}

/** Bullet list used by experience/activities in both templates. */
export function BulletList({
  bullets,
  markerColor,
}: {
  bullets: string[]
  markerColor: string
}) {
  return (
    <ul style={{ margin: 0, paddingLeft: "1.1em", listStyle: "none" }}>
      {bullets.map((b, i) => (
        <li key={i} style={{ position: "relative", marginBottom: "0.15em" }}>
          <span
            style={{
              position: "absolute",
              left: "-1em",
              color: markerColor,
              fontWeight: 700,
            }}
          >
            •
          </span>
          {b}
        </li>
      ))}
    </ul>
  )
}
