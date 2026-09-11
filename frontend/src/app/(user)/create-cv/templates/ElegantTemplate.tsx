import * as React from "react"
import { Globe, Mail, MapPin, Phone, User } from "lucide-react"

import type { AnyCvSection, CvStyle, CvTemplate, LayoutSlot } from "../types"
import { BulletList, formatRange, resolveTheme, type ResolvedTheme } from "./shared"

const TEXT = "#1f2429"

/**
 * Template "elegant" (Thanh lịch): header row (photo | name + title +
 * career objective), a three-slot info row (contact | education | skills),
 * full-width experience and projects, then two half-width rows. Headings are
 * uppercase between two primary-colored rules; dated entries render as a
 * timeline (dot + vertical line).
 */
export function ElegantTemplate({
  sections,
  style,
  template,
}: {
  sections: AnyCvSection[]
  style: CvStyle
  template: CvTemplate
}) {
  const theme = resolveTheme(style)
  const visible = sections
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order)

  const inSlot = (slot: LayoutSlot) =>
    visible.filter((s) => slot.sectionTypes.includes(s.type))

  const headerRow = template.rows.find((r) => r.id === "header")
  const otherRows = template.rows.filter((r) => r.id !== "header")

  return (
    <div
      style={{
        fontFamily: theme.fontFamily,
        fontSize: theme.basePx,
        lineHeight: theme.lineHeight,
        color: TEXT,
        backgroundColor: "#ffffff",
        padding: "28px 32px",
        minHeight: "100%",
      }}
    >
      {/* Header: avatar | name, title, objective */}
      {headerRow && (
        <div style={{ display: "flex", gap: "1.6em", marginBottom: "1.6em" }}>
          {inSlot(headerRow.slots[0]).map((s) =>
            s.type === "avatar" ? (
              <div key={s.id} data-section-id={s.id}>
                <AvatarBox imageUrl={s.data.imageUrl} />
              </div>
            ) : null
          )}
          <div style={{ flex: 1 }}>
            {inSlot(headerRow.slots[1]).map((s) => {
              if (s.type === "business_card") {
                return (
                  <div key={s.id} data-section-id={s.id}>
                    <div
                      style={{
                        fontSize: "1.8em",
                        fontWeight: 700,
                        color: theme.primary,
                        lineHeight: 1.2,
                      }}
                    >
                      {s.data.fullName}
                    </div>
                    <div style={{ margin: "0.35em 0 0.8em", fontWeight: 500 }}>
                      {s.data.jobTitle}
                    </div>
                  </div>
                )
              }
              if (s.type === "career_objective") {
                return (
                  <div
                    key={s.id}
                    data-section-id={s.id}
                    style={{ fontSize: "0.95em" }}
                  >
                    {s.data.text}
                  </div>
                )
              }
              return null
            })}
          </div>
        </div>
      )}

      {/* Remaining rows: one slot each; its sections are distributed
          round-robin into the slot's visual column count, so the user's
          order within the slot decides each section's cell. */}
      {otherRows.map((row) => {
        const ss = row.slots.flatMap(inSlot)
        if (ss.length === 0) return null
        const colCount = Math.min(row.slots[0]?.columns ?? 1, ss.length)
        const columns: AnyCvSection[][] = Array.from(
          { length: colCount },
          () => []
        )
        ss.forEach((section, i) => columns[i % colCount].push(section))
        return (
          <div
            key={row.id}
            style={{ display: "flex", gap: "2.2em", marginBottom: "1.4em" }}
          >
            {columns.map((col, i) => (
              <div key={i} style={{ flex: 1, minWidth: 0 }}>
                {col.map((section) => (
                  <div
                    key={section.id}
                    data-section-id={section.id}
                    style={{ marginBottom: "1.2em" }}
                  >
                    <Heading theme={theme}>{section.title}</Heading>
                    <SectionBody
                      section={section}
                      theme={theme}
                      wide={colCount === 1}
                    />
                  </div>
                ))}
              </div>
            ))}
          </div>
        )
      })}
    </div>
  )
}

/** Uppercase heading between two primary-colored rules. */
function Heading({
  theme,
  children,
}: {
  theme: ResolvedTheme
  children: React.ReactNode
}) {
  return (
    <div style={{ marginBottom: "0.7em" }}>
      <div style={{ borderTop: `2.5px solid ${theme.primary}` }} />
      <div
        style={{
          fontWeight: 700,
          textTransform: "uppercase",
          fontSize: "1.1em",
          padding: "0.3em 0",
        }}
      >
        {children}
      </div>
      <div style={{ borderTop: `2.5px solid ${theme.primary}` }} />
    </div>
  )
}

function AvatarBox({ imageUrl }: { imageUrl: string | null }) {
  return (
    <div
      style={{
        width: 130,
        height: 150,
        backgroundColor: "#e7e8ea",
        borderRadius: 6,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        flexShrink: 0,
      }}
    >
      {imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={imageUrl}
          alt="avatar"
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      ) : (
        <User size={76} color="#adb2ba" strokeWidth={1.5} />
      )}
    </div>
  )
}

/** Timeline entry: primary dot + thin vertical line down the left edge. */
function TimelineEntry({
  primary,
  children,
}: {
  primary: string
  children: React.ReactNode
}) {
  return (
    <div style={{ display: "flex", gap: "1em", marginBottom: "0.9em" }}>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          flexShrink: 0,
          paddingTop: "0.35em",
        }}
      >
        <span
          style={{
            width: "0.75em",
            height: "0.75em",
            borderRadius: "50%",
            backgroundColor: primary,
          }}
        />
        <span style={{ flex: 1, width: 1.5, backgroundColor: "#c6c9cd" }} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>{children}</div>
    </div>
  )
}

function SectionBody({
  section,
  theme,
  wide,
}: {
  section: AnyCvSection
  theme: ResolvedTheme
  wide: boolean
}) {
  switch (section.type) {
    case "contact_info": {
      const d = section.data
      const rows: [React.ElementType, string][] = [
        [Mail, d.email],
        [Phone, d.phone],
        [Globe, d.website],
        [MapPin, d.address],
      ]
      return (
        <div style={{ display: "grid", gap: "0.45em" }}>
          {rows
            .filter(([, v]) => v)
            .map(([Icon, v], i) => (
              <div
                key={i}
                style={{ display: "flex", gap: "0.6em", alignItems: "center" }}
              >
                <span
                  style={{
                    width: "1.5em",
                    height: "1.5em",
                    borderRadius: 3,
                    backgroundColor: theme.primary,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <Icon size={11} color={theme.onPrimary} />
                </span>
                <span style={{ wordBreak: "break-word" }}>{v}</span>
              </div>
            ))}
        </div>
      )
    }
    case "education":
      return (
        <div>
          {section.data.entries.map((e) => (
            <div key={e.id} style={{ marginBottom: "0.6em" }}>
              <div style={{ fontWeight: 700 }}>{e.school}</div>
              <div>{e.degree}</div>
              <div>{formatRange(e.startDate, e.endDate)}</div>
              {e.major && <div style={{ color: theme.secondary }}>{e.major}</div>}
            </div>
          ))}
        </div>
      )
    case "skills":
      return (
        <div>
          {section.data.entries.map((e) => (
            <div key={e.id} style={{ marginBottom: "0.5em" }}>
              <div style={{ fontWeight: 600 }}>{e.name}</div>
              {e.description && <div>{e.description}</div>}
            </div>
          ))}
        </div>
      )
    case "work_experience":
      return (
        <div>
          {section.data.entries.map((e) => (
            <TimelineEntry key={e.id} primary={theme.primary}>
              <SplitOrStack
                wide={wide}
                left={
                  <>
                    <div>{formatRange(e.startDate, e.endDate)}</div>
                    <div style={{ fontWeight: 700 }}>{e.company}</div>
                  </>
                }
                right={
                  <>
                    <div style={{ fontWeight: 700, marginBottom: "0.3em" }}>
                      {e.position}
                    </div>
                    <BulletList bullets={e.bullets} markerColor={theme.secondary} />
                  </>
                }
              />
            </TimelineEntry>
          ))}
        </div>
      )
    case "projects":
      return (
        <div>
          {section.data.entries.map((e) => (
            <TimelineEntry key={e.id} primary={theme.primary}>
              <SplitOrStack
                wide={wide}
                left={
                  <>
                    <div>{formatRange(e.startDate, e.endDate)}</div>
                    <div style={{ fontWeight: 700 }}>{e.name}</div>
                  </>
                }
                right={
                  <>
                    <div style={{ fontWeight: 700, marginBottom: "0.3em" }}>
                      {e.role}
                    </div>
                    <BulletList bullets={e.bullets} markerColor={theme.secondary} />
                  </>
                }
              />
            </TimelineEntry>
          ))}
        </div>
      )
    case "activities":
      return (
        <div>
          {section.data.entries.map((e) => (
            <TimelineEntry key={e.id} primary={theme.primary}>
              <div>{formatRange(e.startDate, e.endDate)}</div>
              <div style={{ fontWeight: 700 }}>{e.organization}</div>
              <div style={{ fontWeight: 700, marginBottom: "0.3em" }}>{e.role}</div>
              <BulletList bullets={e.bullets} markerColor={theme.secondary} />
            </TimelineEntry>
          ))}
        </div>
      )
    case "awards":
    case "certificates":
      return (
        <div>
          {section.data.entries.map((e) => (
            <div key={e.id} style={{ marginBottom: "0.5em" }}>
              <div>{e.date}</div>
              <div>{e.title}</div>
            </div>
          ))}
        </div>
      )
    case "hobbies":
      return <div>{section.data.items.join(", ")}</div>
    case "career_objective":
    case "references":
    case "additional_info":
      return <div>{section.data.text}</div>
    default:
      return null
  }
}

/** Wide rows use a two-column entry (dates/org left, detail right);
 * half-width slots stack the same content vertically. */
function SplitOrStack({
  wide,
  left,
  right,
}: {
  wide: boolean
  left: React.ReactNode
  right: React.ReactNode
}) {
  if (!wide) {
    return (
      <div>
        {left}
        <div style={{ marginTop: "0.3em" }}>{right}</div>
      </div>
    )
  }
  return (
    <div style={{ display: "flex", gap: "1.5em" }}>
      <div style={{ width: "16em", flexShrink: 0 }}>{left}</div>
      <div style={{ flex: 1, minWidth: 0 }}>{right}</div>
    </div>
  )
}
