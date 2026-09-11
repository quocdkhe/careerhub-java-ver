import * as React from "react"
import {
  Award,
  BookMarked,
  Calendar,
  FileText,
  FolderKanban,
  Info,
  Lightbulb,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Star,
  Target,
  Trophy,
  User,
  Users,
} from "lucide-react"

import type { AnyCvSection, CvStyle, CvTemplate, SectionType } from "../types"
import { lighten } from "../lib/color"
import { slotOf } from "./config"
import { BulletList, formatRange, resolveTheme } from "./shared"

const TEXT = "#1f2429"

const MAIN_ICONS: Partial<Record<SectionType, React.ElementType>> = {
  career_objective: Target,
  education: Lightbulb,
  work_experience: Users,
  projects: FolderKanban,
  awards: Trophy,
  certificates: FileText,
  activities: Star,
  references: BookMarked,
  additional_info: Pencil,
  skills: Award,
  hobbies: Star,
}

/**
 * Template "two-column": colored sidebar (avatar, name/title, contact,
 * skills, hobbies) driven by primaryColor; main column on the right where
 * every section gets an icon-in-circle + heading.
 */
export function TwoColumnTemplate({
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

  const sidebar = visible.filter((s) => slotOf(template, s.type).id === "sidebar")
  const main = visible.filter((s) => slotOf(template, s.type).id !== "sidebar")

  return (
    <div
      style={{
        fontFamily: theme.fontFamily,
        fontSize: theme.basePx,
        lineHeight: theme.lineHeight,
        color: TEXT,
        backgroundColor: "#ffffff",
        display: "flex",
        alignItems: "stretch",
        minHeight: "100%",
      }}
    >
      {/* Sidebar — background driven by primaryColor, never hardcoded */}
      <div
        style={{
          width: "34%",
          flexShrink: 0,
          backgroundColor: theme.primary,
          color: theme.onPrimary,
          padding: "1.6em 1.4em",
        }}
      >
        {sidebar.map((s) => (
          <div key={s.id} data-section-id={s.id}>
            <SidebarSection section={s} theme={theme} />
          </div>
        ))}
      </div>

      {/* Main column */}
      <div style={{ flex: 1, padding: "1.6em 1.8em" }}>
        {main.map((s) => (
          <div
            key={s.id}
            data-section-id={s.id}
            style={{ marginBottom: "1.3em" }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.8em",
                marginBottom: "0.6em",
              }}
            >
              <IconCircle type={s.type} bg={theme.primary} fg={theme.onPrimary} />
              <span
                style={{
                  fontSize: "1.35em",
                  fontWeight: 700,
                  color: TEXT,
                }}
              >
                {s.title}
              </span>
            </div>
            <MainSectionBody section={s} secondary={theme.secondary} />
          </div>
        ))}
      </div>
    </div>
  )
}

function IconCircle({
  type,
  bg,
  fg,
}: {
  type: SectionType
  bg: string
  fg: string
}) {
  const Icon = MAIN_ICONS[type] ?? Info
  return (
    <span
      style={{
        width: "2.4em",
        height: "2.4em",
        borderRadius: "50%",
        backgroundColor: bg,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
      <Icon size={18} color={fg} />
    </span>
  )
}

// ---------------------------------------------------------------------------
// Sidebar
// ---------------------------------------------------------------------------

function SidebarHeading({ children, color }: { children: React.ReactNode; color: string }) {
  return (
    <div
      style={{
        fontSize: "1.25em",
        fontWeight: 700,
        color,
        margin: "1.1em 0 0.5em",
      }}
    >
      {children}
    </div>
  )
}

function SidebarSection({
  section,
  theme,
}: {
  section: AnyCvSection
  theme: ReturnType<typeof resolveTheme>
}) {
  const fg = theme.onPrimary
  switch (section.type) {
    case "avatar":
      return (
        <div style={{ display: "flex", justifyContent: "center", marginBottom: "1em" }}>
          <div
            style={{
              width: "11em",
              height: "11em",
              borderRadius: "50%",
              backgroundColor: "#f0f1ec",
              overflow: "hidden",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {section.data.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={section.data.imageUrl}
                alt="avatar"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            ) : (
              <User size={110} color="#a9aeb6" strokeWidth={1.4} />
            )}
          </div>
        </div>
      )
    case "business_card":
      return (
        <div style={{ textAlign: "center", marginBottom: "1em" }}>
          <div style={{ fontSize: "1.8em", fontWeight: 700, lineHeight: 1.25 }}>
            {section.data.fullName}
          </div>
          <div style={{ opacity: 0.9, marginTop: "0.2em" }}>
            {section.data.jobTitle}
          </div>
        </div>
      )
    case "contact_info": {
      const d = section.data
      const rows: [React.ElementType, string][] = [
        [Phone, d.phone],
        [Mail, d.email],
        [Info, d.website],
        [MapPin, d.address],
        [Calendar, d.birthDate],
        [User, d.gender],
      ]
      return (
        <div
          style={{
            borderTop: `1px solid ${lighten(theme.primary, 0.25)}`,
            paddingTop: "0.9em",
            display: "grid",
            gap: "0.45em",
          }}
        >
          {rows
            .filter(([, v]) => v)
            .map(([Icon, v], i) => (
              <div key={i} style={{ display: "flex", gap: "0.7em", alignItems: "center" }}>
                <Icon size={14} color={fg} style={{ flexShrink: 0 }} />
                <span style={{ wordBreak: "break-word" }}>{v}</span>
              </div>
            ))}
        </div>
      )
    }
    case "career_objective":
      return (
        <div>
          <SidebarHeading color={fg}>{section.title}</SidebarHeading>
          <div style={{ opacity: 0.95 }}>{section.data.text}</div>
        </div>
      )
    case "skills":
      return (
        <div>
          <SidebarHeading color={fg}>{section.title}</SidebarHeading>
          {section.data.entries.map((e) => (
            <div key={e.id} style={{ marginBottom: "0.6em" }}>
              <div style={{ fontWeight: 600 }}>{e.name}</div>
              {e.description && (
                <div style={{ opacity: 0.85, fontSize: "0.92em" }}>
                  {e.description}
                </div>
              )}
            </div>
          ))}
        </div>
      )
    case "hobbies":
      return (
        <div>
          <SidebarHeading color={fg}>{section.title}</SidebarHeading>
          <ul style={{ margin: 0, paddingLeft: "1.1em", listStyle: "disc" }}>
            {section.data.items.map((h, i) => (
              <li key={i} style={{ marginBottom: "0.2em" }}>
                {h}
              </li>
            ))}
          </ul>
        </div>
      )
    default:
      return null
  }
}

// ---------------------------------------------------------------------------
// Main column
// ---------------------------------------------------------------------------

function EntryHeader({
  left,
  range,
}: {
  left: React.ReactNode
  range: string
}) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        gap: "1em",
        alignItems: "baseline",
      }}
    >
      <div style={{ fontWeight: 700 }}>{left}</div>
      <div style={{ flexShrink: 0 }}>{range}</div>
    </div>
  )
}

function MainSectionBody({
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
            <div key={e.id} style={{ marginBottom: "0.7em" }}>
              <EntryHeader left={e.degree} range={formatRange(e.startDate, e.endDate)} />
              <div style={{ fontWeight: 700, color: secondary }}>{e.school}</div>
              <div>{e.major}</div>
            </div>
          ))}
        </div>
      )
    case "work_experience":
      return (
        <div>
          {section.data.entries.map((e) => (
            <div key={e.id} style={{ marginBottom: "0.8em" }}>
              <EntryHeader left={e.position} range={formatRange(e.startDate, e.endDate)} />
              <div style={{ fontWeight: 700, color: secondary, margin: "0.15em 0 0.35em" }}>
                {e.company}
              </div>
              <BulletList bullets={e.bullets} markerColor={secondary} />
            </div>
          ))}
        </div>
      )
    case "projects":
      return (
        <div>
          {section.data.entries.map((e) => (
            <div key={e.id} style={{ marginBottom: "0.7em" }}>
              <EntryHeader left={e.name} range={formatRange(e.startDate, e.endDate)} />
              <div style={{ fontWeight: 600, color: secondary }}>{e.role}</div>
              <BulletList bullets={e.bullets} markerColor={secondary} />
            </div>
          ))}
        </div>
      )
    case "activities":
      return (
        <div>
          {section.data.entries.map((e) => (
            <div key={e.id} style={{ marginBottom: "0.8em" }}>
              <EntryHeader left={e.role} range={formatRange(e.startDate, e.endDate)} />
              <div style={{ fontWeight: 700, color: secondary, margin: "0.15em 0 0.35em" }}>
                {e.organization}
              </div>
              <BulletList bullets={e.bullets} markerColor={secondary} />
            </div>
          ))}
        </div>
      )
    case "awards":
    case "certificates":
      return (
        <div>
          {section.data.entries.map((e) => (
            <div key={e.id} style={{ display: "flex", gap: "1.5em", marginBottom: "0.3em" }}>
              <div style={{ flexShrink: 0, fontWeight: 600 }}>{e.date}</div>
              <div>{e.title}</div>
            </div>
          ))}
        </div>
      )
    // skills & hobbies normally live in the sidebar for this template; render
    // gracefully if a future template variant maps them to main instead.
    case "skills":
      return (
        <div>
          {section.data.entries.map((e) => (
            <div key={e.id} style={{ marginBottom: "0.3em" }}>
              <span style={{ fontWeight: 600 }}>{e.name}</span>
              {e.description ? ` — ${e.description}` : null}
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
