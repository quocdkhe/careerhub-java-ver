import * as React from "react"
import { Calendar, Mail, MapPin, Phone, Users } from "lucide-react"

import type { AnyCvSection, CvStyle, CvTemplate } from "../types"
import { slotOf } from "./config"
import { BulletList, formatRange, resolveTheme, type ResolvedTheme } from "./shared"

const TEXT = "#1f2429"
const MUTED = "#8a8f98"

/**
 * Template "senior": centered header (name, title, single inline contact
 * row with icons) in a serif face, no photo, followed by every other
 * visible section stacked top-to-bottom; each heading is uppercase over a
 * thin rule and dated entries put the date range at the right edge of
 * their title row.
 */
export function SeniorTemplate({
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

  const card = visible.find((s) => s.type === "business_card")
  const contact = visible.find((s) => s.type === "contact_info")
  // No photo slot in this design; avatar sections fall to defaultSlotId but
  // never render (no rendering exists for a "photo-less" heading).
  const body = visible.filter(
    (s) => s.type !== "avatar" && slotOf(template, s.type).id === "body"
  )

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
      {/* Header */}
      <div style={{ textAlign: "center", marginBottom: "1.6em" }}>
        {card && card.type === "business_card" && (
          <div data-section-id={card.id}>
            <div
              style={{
                fontSize: "2.1em",
                fontWeight: 700,
                color: theme.primary,
                letterSpacing: "0.01em",
              }}
            >
              {card.data.fullName}
            </div>
            <div
              style={{
                fontSize: "1.15em",
                margin: "0.35em 0 0.7em",
                color: theme.secondary,
              }}
            >
              {card.data.jobTitle}
            </div>
          </div>
        )}
        {contact && contact.type === "contact_info" && (
          <div
            data-section-id={contact.id}
            style={{
              display: "flex",
              justifyContent: "center",
              flexWrap: "wrap",
              rowGap: "0.4em",
              columnGap: "1.4em",
              fontSize: "0.92em",
            }}
          >
            {contact.data.birthDate && (
              <ContactItem icon={Calendar}>{contact.data.birthDate}</ContactItem>
            )}
            {contact.data.gender && (
              <ContactItem icon={Users}>{contact.data.gender}</ContactItem>
            )}
            {contact.data.phone && (
              <ContactItem icon={Phone}>{contact.data.phone}</ContactItem>
            )}
            {contact.data.email && (
              <ContactItem icon={Mail}>{contact.data.email}</ContactItem>
            )}
            {contact.data.address && (
              <ContactItem icon={MapPin}>{contact.data.address}</ContactItem>
            )}
          </div>
        )}
      </div>

      {/* Body sections */}
      {body.map((section) => (
        <div
          key={section.id}
          data-section-id={section.id}
          style={{ marginBottom: "1.3em" }}
        >
          <div
            style={{
              fontWeight: 700,
              textTransform: "uppercase",
              fontSize: "1.05em",
              paddingBottom: "0.25em",
              borderBottom: `1.5px solid ${theme.primary}`,
              marginBottom: "0.7em",
            }}
          >
            {section.title}
          </div>
          <SectionBody section={section} theme={theme} />
        </div>
      ))}
    </div>
  )
}

function ContactItem({
  icon: Icon,
  italic,
  muted,
  children,
}: {
  icon: React.ElementType
  italic?: boolean
  muted?: boolean
  children: React.ReactNode
}) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "0.4em",
        fontStyle: italic ? "italic" : "normal",
        color: muted ? MUTED : TEXT,
      }}
    >
      <Icon size={13} />
      {children}
    </span>
  )
}

/** Title row: bold title on the left, date range flush right. */
function EntryHeader({
  title,
  range,
}: {
  title: string
  range: string
}) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", gap: "1em" }}>
      <div style={{ fontWeight: 700 }}>{title}</div>
      {range && <div style={{ flexShrink: 0 }}>{range}</div>}
    </div>
  )
}

/** Dated one-line entry (awards/certificates) with a hairline separator. */
function DatedLine({ title, range }: { title: string; range: string }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        gap: "1em",
        padding: "0.5em 0",
        borderBottom: "1px solid #eee",
      }}
    >
      <div>{title}</div>
      {range && <div style={{ flexShrink: 0 }}>{range}</div>}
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
            <div key={e.id} style={{ marginBottom: "0.9em" }}>
              <EntryHeader title={e.school} range={formatRange(e.startDate, e.endDate)} />
              {e.degree && <div>{e.degree}</div>}
              {e.major && <div style={{ color: theme.secondary }}>{e.major}</div>}
            </div>
          ))}
        </div>
      )
    case "work_experience":
      return (
        <div>
          {section.data.entries.map((e) => (
            <div key={e.id} style={{ marginBottom: "0.9em" }}>
              <EntryHeader title={e.company} range={formatRange(e.startDate, e.endDate)} />
              <div style={{ fontWeight: 700 }}>{e.position}</div>
              <BulletList bullets={e.bullets} markerColor={theme.secondary} />
            </div>
          ))}
        </div>
      )
    case "projects":
      return (
        <div>
          {section.data.entries.map((e) => (
            <div key={e.id} style={{ marginBottom: "0.9em" }}>
              <EntryHeader title={e.name} range={formatRange(e.startDate, e.endDate)} />
              <div style={{ fontWeight: 600, color: theme.secondary }}>{e.role}</div>
              <BulletList bullets={e.bullets} markerColor={theme.secondary} />
            </div>
          ))}
        </div>
      )
    case "activities":
      return (
        <div>
          {section.data.entries.map((e) => (
            <div key={e.id} style={{ marginBottom: "0.9em" }}>
              <EntryHeader
                title={e.organization}
                range={formatRange(e.startDate, e.endDate)}
              />
              <div style={{ fontWeight: 700 }}>{e.role}</div>
              <BulletList bullets={e.bullets} markerColor={theme.secondary} />
            </div>
          ))}
        </div>
      )
    case "awards":
    case "certificates":
      return (
        <div>
          {section.data.entries.map((e) => (
            <DatedLine key={e.id} title={e.title} range={e.date} />
          ))}
        </div>
      )
    case "skills":
      return (
        <div>
          {section.data.entries.map((e) => (
            <div
              key={e.id}
              style={{ display: "flex", gap: "1.2em", marginBottom: "0.3em" }}
            >
              <div style={{ width: "10em", flexShrink: 0, fontWeight: 700 }}>
                {e.name}
              </div>
              <div style={{ flex: 1 }}>{e.description}</div>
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
