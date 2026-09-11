import * as React from "react"
import { User } from "lucide-react"

import type { AnyCvSection, CvStyle, CvTemplate } from "../types"
import { slotOf } from "./config"
import { BulletList, formatRange, resolveTheme } from "./shared"

const TEXT = "#1f2429"

/**
 * Template "one-column": header block (avatar | name, title, contact rows)
 * followed by every other visible section stacked top-to-bottom, each with an
 * uppercase heading over a horizontal rule; entries use a left date column.
 */
export function OneColumnTemplate({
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

  const avatar = visible.find((s) => s.type === "avatar")
  const card = visible.find((s) => s.type === "business_card")
  const contact = visible.find((s) => s.type === "contact_info")
  const body = visible.filter((s) => slotOf(template, s.type).id === "body")

  const contactRow = (label: string, value: string) =>
    value ? (
      <div style={{ display: "flex", gap: "0.4em" }}>
        <span style={{ fontWeight: 700 }}>{label}:</span>
        <span>{value}</span>
      </div>
    ) : null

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
      <div style={{ display: "flex", gap: "1.5em", marginBottom: "1.5em" }}>
        {avatar && avatar.type === "avatar" && (
          <div data-section-id={avatar.id}>
            <AvatarBox imageUrl={avatar.data.imageUrl} />
          </div>
        )}
        <div style={{ flex: 1 }}>
          {card && card.type === "business_card" && (
            <div data-section-id={card.id}>
              <div
                style={{
                  fontSize: "1.9em",
                  fontWeight: 700,
                  color: theme.primary,
                  lineHeight: 1.2,
                }}
              >
                {card.data.fullName}
              </div>
              <div
                style={{
                  color: theme.secondary,
                  fontWeight: 500,
                  marginBottom: "0.5em",
                }}
              >
                {card.data.jobTitle}
              </div>
            </div>
          )}
          {contact && contact.type === "contact_info" && (
            <div data-section-id={contact.id} style={{ display: "grid", gap: "0.1em" }}>
              {contactRow("Ngày sinh", contact.data.birthDate)}
              {contactRow("Giới tính", contact.data.gender)}
              {contactRow("Số điện thoại", contact.data.phone)}
              {contactRow("Email", contact.data.email)}
              {contactRow("Website", contact.data.website)}
              {contactRow("Địa chỉ", contact.data.address)}
            </div>
          )}
        </div>
      </div>

      {/* Body sections */}
      {body.map((section) => (
        <div
          key={section.id}
          data-section-id={section.id}
          style={{ marginBottom: "1.2em" }}
        >
          <div
            style={{
              fontWeight: 700,
              textTransform: "uppercase",
              color: theme.primary,
              paddingBottom: "0.25em",
              borderBottom: `2px solid ${theme.primary}`,
              marginBottom: "0.6em",
              fontSize: "1.05em",
            }}
          >
            {section.title}
          </div>
          <SectionBody
            section={section}
            secondary={theme.secondary}
          />
        </div>
      ))}
    </div>
  )
}

function AvatarBox({ imageUrl }: { imageUrl: string | null }) {
  return (
    <div
      style={{
        width: 110,
        height: 130,
        backgroundColor: "#e7e8ea",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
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
        <User size={64} color="#adb2ba" strokeWidth={1.5} />
      )}
    </div>
  )
}

/** Entry row: date range in a fixed left column, content on the right. */
function DatedRow({
  range,
  children,
}: {
  range: string
  children: React.ReactNode
}) {
  return (
    <div style={{ display: "flex", gap: "1.2em", marginBottom: "0.7em" }}>
      <div style={{ width: "7.5em", flexShrink: 0 }}>{range}</div>
      <div style={{ flex: 1 }}>{children}</div>
    </div>
  )
}

function SectionBody({
  section,
  secondary,
}: {
  section: AnyCvSection
  secondary: string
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
            <DatedRow key={e.id} range={formatRange(e.startDate, e.endDate)}>
              <div style={{ fontWeight: 700 }}>{e.school}</div>
              <div>{e.degree}</div>
              <div>{e.major}</div>
            </DatedRow>
          ))}
        </div>
      )
    case "work_experience":
      return (
        <div>
          {section.data.entries.map((e) => (
            <DatedRow key={e.id} range={formatRange(e.startDate, e.endDate)}>
              <div style={{ fontWeight: 700 }}>{e.company}</div>
              <div style={{ fontWeight: 700 }}>{e.position}</div>
              <BulletList bullets={e.bullets} markerColor={secondary} />
            </DatedRow>
          ))}
        </div>
      )
    case "projects":
      return (
        <div>
          {section.data.entries.map((e) => (
            <DatedRow key={e.id} range={formatRange(e.startDate, e.endDate)}>
              <div style={{ fontWeight: 700 }}>{e.name}</div>
              <div style={{ fontWeight: 600, color: secondary }}>{e.role}</div>
              <BulletList bullets={e.bullets} markerColor={secondary} />
            </DatedRow>
          ))}
        </div>
      )
    case "activities":
      return (
        <div>
          {section.data.entries.map((e) => (
            <DatedRow key={e.id} range={formatRange(e.startDate, e.endDate)}>
              <div style={{ fontWeight: 700 }}>{e.organization}</div>
              <div style={{ fontWeight: 700 }}>{e.role}</div>
              <BulletList bullets={e.bullets} markerColor={secondary} />
            </DatedRow>
          ))}
        </div>
      )
    case "awards":
    case "certificates":
      return (
        <div>
          {section.data.entries.map((e) => (
            <DatedRow key={e.id} range={e.date}>
              <div>{e.title}</div>
            </DatedRow>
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
              <div style={{ width: "10em", flexShrink: 0, fontWeight: 600 }}>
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
