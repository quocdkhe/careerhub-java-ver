import * as React from "react"
import { Globe, Mail, MapPin, Phone } from "lucide-react"

import type { AnyCvSection, CvStyle, CvTemplate, LayoutSlot } from "../types"
import { BulletList, formatRange, resolveTheme, type ResolvedTheme } from "./shared"

const TEXT = "#1f2429"
const MUTED = "#8a8f98"

/**
 * Template "expert" (Chuyên gia): header row (business card | contact info,
 * no photo), then career objective, work experience and projects stacked
 * full-width, an education | skills pair, and two three-column rows (awards /
 * certificates / references, then activities / hobbies / additional info).
 * Headings, icons, dots and the accent rules all follow the style panel's
 * primary/secondary color; only plain body text stays a fixed near-black.
 */
export function ExpertTemplate({
  sections,
  style,
  template,
}: {
  sections: AnyCvSection[]
  style: CvStyle
  template: CvTemplate
}) {
  const theme = resolveTheme(style)
  // No photo slot in this design; avatar sections never render here.
  const visible = sections
    .filter((s) => s.visible && s.type !== "avatar")
    .sort((a, b) => a.order - b.order)

  const inSlot = (slot: LayoutSlot) =>
    visible.filter((s) => slot.sectionTypes.includes(s.type))

  const headerRow = template.rows.find((r) => r.id === "header")
  const otherRows = template.rows.filter((r) => r.id !== "header")

  const card = headerRow
    ? inSlot(headerRow.slots[0]).find((s) => s.type === "business_card")
    : undefined
  const contact = headerRow
    ? inSlot(headerRow.slots[1]).find((s) => s.type === "contact_info")
    : undefined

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
      {/* Header: business card | contact info */}
      {(card || contact) && (
        <div
          style={{
            display: "flex",
            gap: "1.6em",
            marginBottom: "1.6em",
            alignItems: "flex-start",
          }}
        >
          <div style={{ flex: 2, minWidth: 0 }}>
            {card && card.type === "business_card" && (
              <div data-section-id={card.id}>
                <span
                  style={{
                    display: "inline-block",
                    width: "0.9em",
                    height: "0.9em",
                    backgroundColor: theme.primary,
                    marginBottom: "0.5em",
                  }}
                />
                <div
                  style={{
                    fontSize: "1.85em",
                    fontWeight: 700,
                    color: theme.primary,
                    lineHeight: 1.2,
                  }}
                >
                  {card.data.fullName}
                </div>
                <div style={{ marginTop: "0.3em", fontWeight: 500 }}>
                  {card.data.jobTitle}
                </div>
              </div>
            )}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            {contact && contact.type === "contact_info" && (
              <div
                data-section-id={contact.id}
                style={{ display: "grid", gap: "0.5em" }}
              >
                {[
                  [Phone, contact.data.phone],
                  [Mail, contact.data.email],
                  [Globe, contact.data.website],
                  [MapPin, contact.data.address],
                ]
                  .filter(([, v]) => v)
                  .map(([Icon, v], i) => (
                    <ContactPill
                      key={i}
                      icon={Icon as React.ElementType}
                      theme={theme}
                    >
                      {v as string}
                    </ContactPill>
                  ))}
              </div>
            )}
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
            style={{ display: "flex", gap: "2em", marginBottom: "1.4em" }}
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
                    <SectionBody section={section} theme={theme} />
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

/** Icon circle + border follow the style panel's primary/secondary color. */
function ContactPill({
  icon: Icon,
  theme,
  children,
}: {
  icon: React.ElementType
  theme: ResolvedTheme
  children: React.ReactNode
}) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "0.6em",
        padding: "0.4em 0.7em",
        border: `1px dashed ${theme.secondary}`,
        borderRadius: 4,
      }}
    >
      <span
        style={{
          width: "1.5em",
          height: "1.5em",
          borderRadius: "50%",
          backgroundColor: theme.primary,
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <Icon size={11} color={theme.onPrimary} />
      </span>
      <span style={{ wordBreak: "break-word", fontSize: "0.92em" }}>
        {children}
      </span>
    </div>
  )
}

/** Bold uppercase heading in the primary color, followed by a solid rule
 * in the same color filling the rest of the row. */
function Heading({
  theme,
  children,
}: {
  theme: ResolvedTheme
  children: React.ReactNode
}) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "0.6em",
        marginBottom: "0.7em",
      }}
    >
      <span
        style={{
          fontWeight: 700,
          textTransform: "uppercase",
          fontSize: "1.05em",
          color: theme.primary,
          whiteSpace: "nowrap",
        }}
      >
        {children}
      </span>
      <span style={{ flex: 1, borderTop: `1.5px solid ${theme.primary}` }} />
    </div>
  )
}

/** Timeline entry: primary-colored dot + dotted vertical line down the
 * left edge. */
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
            width: "0.7em",
            height: "0.7em",
            borderRadius: "50%",
            backgroundColor: primary,
            flexShrink: 0,
          }}
        />
        <span
          style={{
            flex: 1,
            width: 0,
            borderLeft: "1.5px dotted #c6c9cd",
          }}
        />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>{children}</div>
    </div>
  )
}

function SectionBody({
  section,
  theme,
}: {
  section: AnyCvSection
  theme: ResolvedTheme
}) {
  switch (section.type) {
    case "career_objective":
    case "references":
    case "additional_info":
      return <div>{section.data.text}</div>
    case "education":
      return (
        <div>
          {section.data.entries.map((e) => (
            <div key={e.id} style={{ marginBottom: "0.7em" }}>
              <div style={{ color: MUTED, fontSize: "0.9em" }}>
                {formatRange(e.startDate, e.endDate)}
              </div>
              <div style={{ fontWeight: 600 }}>{e.degree}</div>
              <div style={{ fontWeight: 700 }}>{e.school}</div>
              {e.major && <div>{e.major}</div>}
            </div>
          ))}
        </div>
      )
    case "skills":
      return (
        <div>
          {section.data.entries.map((e) => (
            <div key={e.id} style={{ marginBottom: "0.6em" }}>
              <div style={{ fontWeight: 600 }}>{e.name}</div>
              {e.description && (
                <div style={{ fontSize: "0.92em" }}>{e.description}</div>
              )}
            </div>
          ))}
        </div>
      )
    case "work_experience":
      return (
        <div>
          {section.data.entries.map((e) => (
            <TimelineSplit
              key={e.id}
              primary={theme.primary}
              left={
                <>
                  <div style={{ fontWeight: 700 }}>{e.company}</div>
                  <div style={{ color: theme.secondary }}>
                    {formatRange(e.startDate, e.endDate)}
                  </div>
                </>
              }
              right={
                <>
                  <div style={{ fontWeight: 700, marginBottom: "0.3em" }}>
                    {e.position}
                  </div>
                  <BulletList
                    bullets={e.bullets}
                    markerColor={theme.secondary}
                  />
                </>
              }
            />
          ))}
        </div>
      )
    case "projects":
      return (
        <div>
          {section.data.entries.map((e) => (
            <TimelineSplit
              key={e.id}
              primary={theme.primary}
              left={
                <>
                  <div style={{ fontWeight: 700 }}>{e.name}</div>
                  <div style={{ color: theme.secondary }}>
                    {formatRange(e.startDate, e.endDate)}
                  </div>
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
          ))}
        </div>
      )
    case "activities":
      return (
        <div>
          {section.data.entries.map((e) => (
            <TimelineEntry key={e.id} primary={theme.primary}>
              <div style={{ color: MUTED }}>
                {formatRange(e.startDate, e.endDate)}
              </div>
              <div style={{ fontWeight: 700 }}>{e.organization}</div>
              <div style={{ fontWeight: 700, marginBottom: "0.3em" }}>
                {e.role}
              </div>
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
            <div key={e.id} style={{ marginBottom: "0.6em" }}>
              <div style={{ color: MUTED, fontSize: "0.9em" }}>{e.date}</div>
              <div style={{ fontWeight: 600 }}>{e.title}</div>
            </div>
          ))}
        </div>
      )
    case "hobbies":
      return <div>{section.data.items.join(", ")}</div>
    default:
      return null
  }
}

/** Entry with a primary-colored dot + dotted line sitting between the
 * left (title/date) column and the right (detail) column. */
function TimelineSplit({
  primary,
  left,
  right,
}: {
  primary: string
  left: React.ReactNode
  right: React.ReactNode
}) {
  return (
    <div style={{ display: "flex", gap: "1.2em", marginBottom: "0.9em" }}>
      <div style={{ width: "13em", flexShrink: 0 }}>{left}</div>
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
            width: "0.7em",
            height: "0.7em",
            borderRadius: "50%",
            backgroundColor: primary,
            flexShrink: 0,
          }}
        />
        <span
          style={{
            flex: 1,
            width: 0,
            borderLeft: "1.5px dotted #c6c9cd",
          }}
        />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>{right}</div>
    </div>
  )
}
