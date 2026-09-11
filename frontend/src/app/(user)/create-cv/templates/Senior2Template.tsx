import * as React from "react"
import { Globe, Mail, Phone } from "lucide-react"

import type { AnyCvSection, CvStyle, CvTemplate } from "../types"
import { slotOf } from "./config"
import { BulletList, formatRange, resolveTheme, type ResolvedTheme } from "./shared"

const TEXT = "#1f2429"

/**
 * Template "senior-2": centered header (name, job title, address, then an
 * inline icon row for phone/email/website) in a serif face, no photo, every
 * other visible section stacked in one column. Headings are bold and
 * centered with no rule. Dated entries put a bold title (optionally an
 * italic "- detail" suffix) on the left and the date range flush right on
 * the same line; skills render as a plain name-only list.
 */
export function Senior2Template({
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
      <div style={{ textAlign: "center", marginBottom: "1em" }}>
        {card && card.type === "business_card" && (
          <div data-section-id={card.id}>
            <div
              style={{
                fontSize: "1.9em",
                fontWeight: 700,
                color: theme.primary,
                letterSpacing: "0.01em",
              }}
            >
              {card.data.fullName}
            </div>
            {card.data.jobTitle && (
              <div
                style={{
                  fontSize: "1.05em",
                  margin: "0.3em 0 0",
                  color: theme.secondary,
                }}
              >
                {card.data.jobTitle}
              </div>
            )}
          </div>
        )}
        {contact && contact.type === "contact_info" && (
          <div data-section-id={contact.id} style={{ marginTop: "0.5em" }}>
            {contact.data.address && (
              <div style={{ marginBottom: "0.35em" }}>
                {contact.data.address}
              </div>
            )}
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                flexWrap: "wrap",
                rowGap: "0.4em",
                columnGap: "1.4em",
                fontSize: "0.92em",
              }}
            >
              {contact.data.phone && (
                <ContactItem icon={Phone}>{contact.data.phone}</ContactItem>
              )}
              {contact.data.email && (
                <ContactItem icon={Mail}>{contact.data.email}</ContactItem>
              )}
              {contact.data.website && (
                <ContactItem icon={Globe}>{contact.data.website}</ContactItem>
              )}
            </div>
          </div>
        )}
      </div>

      {(card || contact) && (
        <div
          style={{
            borderTop: `1.5px solid ${theme.primary}`,
            marginBottom: "1.6em",
          }}
        />
      )}

      {/* Body sections, all in one column */}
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
              textAlign: "center",
              fontSize: "1.05em",
              color: theme.primary,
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
  children,
}: {
  icon: React.ElementType
  children: React.ReactNode
}) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "0.4em",
      }}
    >
      <Icon size={13} />
      {children}
    </span>
  )
}

/** Bold title, optional italic "- detail" suffix, date range flush right. */
function DashRow({
  bold,
  italic,
  range,
  theme,
}: {
  bold: string
  italic?: string
  range: string
  theme: ResolvedTheme
}) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", gap: "1em" }}>
      <div>
        <span style={{ fontWeight: 700 }}>{bold}</span>
        {italic && <span style={{ fontStyle: "italic" }}> - {italic}</span>}
      </div>
      {range && (
        <div style={{ flexShrink: 0, color: theme.secondary }}>{range}</div>
      )}
    </div>
  )
}

/** Plain title left, date range flush right — used by awards/certificates. */
function PlainDateRow({
  title,
  range,
  theme,
}: {
  title: string
  range: string
  theme: ResolvedTheme
}) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        gap: "1em",
        marginBottom: "0.3em",
      }}
    >
      <div>{title}</div>
      {range && (
        <div style={{ flexShrink: 0, color: theme.secondary }}>{range}</div>
      )}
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
              <DashRow
                bold={e.school}
                italic={e.degree}
                range={formatRange(e.startDate, e.endDate)}
                theme={theme}
              />
              {e.major && <div>{e.major}</div>}
            </div>
          ))}
        </div>
      )
    case "work_experience":
      return (
        <div>
          {section.data.entries.map((e) => (
            <div key={e.id} style={{ marginBottom: "0.9em" }}>
              <DashRow
                bold={e.company}
                italic={e.position}
                range={formatRange(e.startDate, e.endDate)}
                theme={theme}
              />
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
              <DashRow
                bold={e.name}
                italic={e.role}
                range={formatRange(e.startDate, e.endDate)}
                theme={theme}
              />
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
              <DashRow
                bold={e.organization}
                italic={e.role}
                range={formatRange(e.startDate, e.endDate)}
                theme={theme}
              />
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
            <PlainDateRow key={e.id} title={e.title} range={e.date} theme={theme} />
          ))}
        </div>
      )
    case "skills":
      return (
        <div>
          {section.data.entries.map((e) => (
            <div key={e.id}>{e.name}</div>
          ))}
        </div>
      )
    case "hobbies":
      return <div>{section.data.items.join(", ")}</div>
    default:
      return null
  }
}
