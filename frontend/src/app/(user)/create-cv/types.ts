/**
 * CV Creator PoC — core data model.
 *
 * Strict separation of concerns:
 * - `CvSection[]` = CONTENT (what the CV says), independent of any template.
 * - `CvStyle` + `templateId` = PRESENTATION (how it looks).
 * Switching templates must never touch the sections array.
 */

import type { StaticImageData } from "next/image"

/** Closed set of section types for this PoC. Users cannot define new ones. */
export const SECTION_TYPES = [
  "avatar",
  "business_card",
  "contact_info",
  "career_objective",
  "work_experience",
  "education",
  "skills",
  "projects",
  "awards",
  "certificates",
  "activities",
  "references",
  "hobbies",
  "additional_info",
] as const

export type SectionType = (typeof SECTION_TYPES)[number]

/**
 * Fixed Vietnamese display name per section type, used for the editor's own
 * UI (accordion headers, etc.) — independent of `CvSection.title`, which is
 * user-editable and only affects the heading rendered on the CV itself.
 */
export const SECTION_TYPE_LABELS: Record<SectionType, string> = {
  avatar: "Ảnh đại diện",
  business_card: "Danh thiếp",
  contact_info: "Thông tin liên hệ",
  career_objective: "Mục tiêu nghề nghiệp",
  work_experience: "Kinh nghiệm làm việc",
  education: "Học vấn",
  skills: "Kỹ năng",
  projects: "Dự án",
  awards: "Danh hiệu và giải thưởng",
  certificates: "Chứng chỉ",
  activities: "Hoạt động",
  references: "Người giới thiệu",
  hobbies: "Sở thích",
  additional_info: "Thông tin thêm",
}

/**
 * English translation of the same headings, used only to bulk-convert every
 * section's user-editable `title` (the heading rendered on the CV and shown
 * in the "Tiêu đề mục" input) — never the editor's own UI labels above.
 */
export const SECTION_TYPE_LABELS_EN: Record<SectionType, string> = {
  avatar: "Profile Photo",
  business_card: "Business Card",
  contact_info: "Contact Information",
  career_objective: "Career Objective",
  work_experience: "Work Experience",
  education: "Education",
  skills: "Skills",
  projects: "Projects",
  awards: "Awards",
  certificates: "Certificates",
  activities: "Activities",
  references: "References",
  hobbies: "Hobbies",
  additional_info: "Additional Information",
}

// ---------------------------------------------------------------------------
// Per-type data shapes
// ---------------------------------------------------------------------------

export interface AvatarData {
  imageUrl: string | null
}

export interface BusinessCardData {
  fullName: string
  jobTitle: string
}

export interface ContactInfoData {
  birthDate: string
  gender: string
  phone: string
  email: string
  website: string
  address: string
}

export interface FreeTextData {
  text: string
}

export interface WorkExperienceEntry {
  id: string
  position: string
  company: string
  startDate: string
  endDate: string
  bullets: string[]
}
export interface WorkExperienceData {
  entries: WorkExperienceEntry[]
}

export interface EducationEntry {
  id: string
  school: string
  degree: string
  major: string
  startDate: string
  endDate: string
}
export interface EducationData {
  entries: EducationEntry[]
}

export interface SkillEntry {
  id: string
  name: string
  description: string
}
export interface SkillsData {
  entries: SkillEntry[]
}

export interface ProjectEntry {
  id: string
  name: string
  role: string
  startDate: string
  endDate: string
  bullets: string[]
}
export interface ProjectsData {
  entries: ProjectEntry[]
}

export interface DatedLineEntry {
  id: string
  date: string
  title: string
}
/** Used by both awards and certificates (a date + a line of text). */
export interface DatedLinesData {
  entries: DatedLineEntry[]
}

export interface ActivityEntry {
  id: string
  organization: string
  role: string
  startDate: string
  endDate: string
  bullets: string[]
}
export interface ActivitiesData {
  entries: ActivityEntry[]
}

export interface HobbiesData {
  items: string[]
}

/** Maps each section type to its data payload shape. */
export interface SectionDataMap {
  avatar: AvatarData
  business_card: BusinessCardData
  contact_info: ContactInfoData
  career_objective: FreeTextData
  work_experience: WorkExperienceData
  education: EducationData
  skills: SkillsData
  projects: ProjectsData
  awards: DatedLinesData
  certificates: DatedLinesData
  activities: ActivitiesData
  references: FreeTextData
  hobbies: HobbiesData
  additional_info: FreeTextData
}

// ---------------------------------------------------------------------------
// Section envelope
// ---------------------------------------------------------------------------

/**
 * Shared envelope around every content block. `order` is the position within
 * the whole CV; templates decide where a given type is placed, but relative
 * order among sections of the same column is derived from this single field.
 */
export interface CvSection<T extends SectionType = SectionType> {
  id: string
  type: T
  order: number
  visible: boolean
  /** Editable display heading, e.g. "KINH NGHIỆM LÀM VIỆC". */
  title: string
  /** Optional renderer variant hint (unused in PoC, reserved). */
  variant?: string
  data: SectionDataMap[T]
}

/** Union of all concretely-typed sections (enables switch narrowing). */
export type AnyCvSection = {
  [K in SectionType]: CvSection<K>
}[SectionType]

// ---------------------------------------------------------------------------
// Style — a small fixed set of named parameters, NOT a CSS DSL.
// ---------------------------------------------------------------------------

export type CvFontSize = "small" | "medium" | "large" | "xlarge"

export interface CvStyle {
  /** One of the fonts offered by the app (loaded via next/font). */
  fontFamily: string
  fontSize: CvFontSize
  /** Continuous 1.0 – 2.0. */
  lineHeight: number
  /** Main accent: headings, icons, dividers; sidebar bg in two-column. */
  primaryColor: string
  /**
   * Optional supporting accent (sub-headings, bullet markers, dividers).
   * When null, templates derive a shade of primaryColor instead.
   */
  secondaryColor: string | null
}

// ---------------------------------------------------------------------------
// Templates — hard-coded structures; JSON only SELECTS one.
// ---------------------------------------------------------------------------

/** Fixed set of structures, each a hard-coded React component. Never
 * JSON-generated — adding one is a deliberate code change. */
export type StructureType =
  | "one-column"
  | "two-column"
  | "elegant"
  | "senior"
  | "expert"
  | "senior-2"

/**
 * A named slot in a layout's fixed topology. Slots hold section TYPES —
 * which slot a section renders in is decided by the layout config, never by
 * the user (sections can only be reordered WITHIN their slot).
 */
export interface LayoutSlot {
  id: string
  label: string
  sectionTypes: SectionType[]
  /** Relative width of the slot within its row in the layout editor. */
  weight?: number
  /**
   * Visual column count the slot's sections are dealt into (default 1).
   * Drives both the CV rendering and the layout editor's card grid, so the
   * editor mimics the CV: order within the slot decides the cell.
   */
  columns?: number
}

/** One horizontal band of the layout; its slots sit side by side. */
export interface LayoutRow {
  id: string
  slots: LayoutSlot[]
}

export interface CvTemplate {
  id: string
  name: string
  structureType: StructureType
  defaultStyle: CvStyle
  /** Fixed row/slot topology (drives the layout editor + column mapping). */
  rows: LayoutRow[]
  /** Slot for section types not named by any slot (forward compatibility). */
  defaultSlotId: string
  /** Preview image shown in the template picker + gallery. Falls back to a
   * tinted placeholder icon when a template doesn't have one yet. */
  thumbnail?: StaticImageData
}

/** Full editor state. Content and presentation are siblings, never merged. */
export interface CvDocument {
  /** Backend `cvs.id`, or null until the first save. */
  id: string | null
  /** Backend `cvs.name` — the CV's display name, editable in the toolbar. */
  name: string
  sections: AnyCvSection[]
  templateId: string
  style: CvStyle
}
