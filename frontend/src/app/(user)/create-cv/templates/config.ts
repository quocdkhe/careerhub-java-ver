import type {
  CvFontSize,
  CvTemplate,
  LayoutSlot,
  SectionType,
} from "../types"
import thumbnailOneColumnBasic from "../thumbnails/thumbnail-1-col-basic.webp"
import thumbnailTwoColumn from "../thumbnails/thumbnail-2-col.webp"
import thumbnailElegant from "../thumbnails/thumbnail-elegant.webp"
import thumbnailSenior from "../thumbnails/thumbnail-senior.webp"
import thumbnailExpert from "../thumbnails/thumbnail-expert.webp"
import thumbnailSenior2 from "../thumbnails/thumbnail-senior-2.webp"

/** Base body font size in px per named step; everything else scales in em. */
export const FONT_SIZE_PX: Record<CvFontSize, number> = {
  small: 12,
  medium: 13.5,
  large: 15,
  xlarge: 16.5,
}

/** Fonts offered in the style panel (all support Vietnamese). Values are the
 * CSS variables registered by create-cv/layout.tsx via next/font. */
export const FONT_OPTIONS: { label: string; value: string }[] = [
  { label: "Roboto", value: "var(--font-cv-roboto)" },
  { label: "Be Vietnam Pro", value: "var(--font-cv-be-vietnam)" },
  { label: "Lora", value: "var(--font-cv-lora)" },
  { label: "Montserrat", value: "var(--font-cv-montserrat)" },
]

/**
 * Fixed layout topologies, mirroring the reference images in
 * .agents/cv-creator/one-column-basic-1 and .agents/cv-creator/2-cols-basic.
 * Users reorder sections inside a slot; the type→slot mapping itself is
 * fixed per layout for this PoC.
 */
export const TEMPLATES: CvTemplate[] = [
  {
    id: "one-column-basic-1",
    name: "Một cột",
    structureType: "one-column",
    thumbnail: thumbnailOneColumnBasic,
    defaultStyle: {
      fontFamily: "var(--font-cv-roboto)",
      fontSize: "medium",
      lineHeight: 1.4,
      primaryColor: "#000000",
      secondaryColor: null,
    },
    rows: [
      {
        id: "header",
        slots: [
          { id: "photo", label: "Ảnh", sectionTypes: ["avatar"], weight: 1 },
          {
            id: "intro",
            label: "Giới thiệu",
            sectionTypes: ["business_card", "contact_info"],
            weight: 3,
          },
        ],
      },
      {
        id: "body",
        slots: [
          {
            id: "body",
            label: "Nội dung",
            sectionTypes: [
              "career_objective",
              "education",
              "projects",
              "work_experience",
              "activities",
              "certificates",
              "awards",
              "skills",
              "references",
              "hobbies",
              "additional_info",
            ],
          },
        ],
      },
    ],
    defaultSlotId: "body",
  },
  {
    id: "2-cols-basic",
    name: "Hai cột",
    structureType: "two-column",
    thumbnail: thumbnailTwoColumn,
    defaultStyle: {
      fontFamily: "var(--font-cv-be-vietnam)",
      fontSize: "medium",
      lineHeight: 1.5,
      primaryColor: "#3d4636",
      secondaryColor: null,
    },
    rows: [
      {
        id: "columns",
        slots: [
          {
            id: "sidebar",
            label: "Cột trái",
            sectionTypes: [
              "avatar",
              "business_card",
              "contact_info",
              "career_objective",
              "skills",
              "hobbies",
            ],
            weight: 1,
          },
          {
            id: "main",
            label: "Cột phải",
            weight: 2,
            sectionTypes: [
              "education",
              "work_experience",
              "projects",
              "awards",
              "certificates",
              "activities",
              "references",
              "additional_info",
            ],
          },
        ],
      },
    ],
    defaultSlotId: "main",
  },
  {
    id: "elegant",
    name: "Thanh lịch",
    structureType: "elegant",
    thumbnail: thumbnailElegant,
    defaultStyle: {
      fontFamily: "var(--font-cv-be-vietnam)",
      fontSize: "medium",
      lineHeight: 1.5,
      primaryColor: "#a4293a",
      secondaryColor: null,
    },
    rows: [
      {
        id: "header",
        slots: [
          { id: "photo", label: "Ảnh", sectionTypes: ["avatar"], weight: 1 },
          {
            id: "intro",
            label: "Giới thiệu",
            sectionTypes: ["business_card", "career_objective"],
            weight: 3,
          },
        ],
      },
      {
        id: "info",
        slots: [
          {
            id: "info",
            label: "Thông tin – Học vấn – Kỹ năng",
            sectionTypes: ["contact_info", "education", "skills"],
            columns: 3,
          },
        ],
      },
      {
        id: "experience",
        slots: [
          {
            id: "experience",
            label: "Kinh nghiệm",
            sectionTypes: ["work_experience"],
          },
        ],
      },
      {
        id: "projects",
        slots: [
          { id: "projects", label: "Dự án", sectionTypes: ["projects"] },
        ],
      },
      {
        id: "certs-acts",
        slots: [
          {
            id: "certs-acts",
            label: "Chứng chỉ – Hoạt động",
            sectionTypes: ["certificates", "activities"],
            columns: 2,
          },
        ],
      },
      {
        id: "misc",
        slots: [
          {
            id: "misc",
            label: "Các mục khác",
            sectionTypes: [
              "awards",
              "hobbies",
              "additional_info",
              "references",
            ],
            columns: 2,
          },
        ],
      },
    ],
    defaultSlotId: "misc",
  },
  {
    id: "senior",
    name: "Cao cấp",
    structureType: "senior",
    thumbnail: thumbnailSenior,
    defaultStyle: {
      fontFamily: "var(--font-cv-lora)",
      fontSize: "medium",
      lineHeight: 1.5,
      primaryColor: "#000000",
      secondaryColor: null,
    },
    rows: [
      {
        id: "card",
        slots: [
          {
            id: "card",
            label: "Danh thiếp",
            sectionTypes: ["business_card"],
          },
        ],
      },
      {
        id: "contact",
        slots: [
          {
            id: "contact",
            label: "Thông tin cá nhân",
            sectionTypes: ["contact_info"],
          },
        ],
      },
      {
        id: "body",
        slots: [
          {
            id: "body",
            label: "Nội dung",
            sectionTypes: [
              "career_objective",
              "education",
              "work_experience",
              "activities",
              "certificates",
              "awards",
              "skills",
              "references",
              "projects",
              "hobbies",
              "additional_info",
            ],
          },
        ],
      },
    ],
    defaultSlotId: "body",
  },
  {
    id: "expert",
    name: "Chuyên gia",
    structureType: "expert",
    thumbnail: thumbnailExpert,
    defaultStyle: {
      fontFamily: "var(--font-cv-roboto)",
      fontSize: "medium",
      lineHeight: 1.5,
      primaryColor: "#1c4e42",
      secondaryColor: null,
    },
    rows: [
      {
        id: "header",
        slots: [
          {
            id: "card",
            label: "Danh thiếp",
            sectionTypes: ["business_card"],
            weight: 2,
          },
          {
            id: "contact",
            label: "Thông tin cá nhân",
            sectionTypes: ["contact_info"],
            weight: 1,
          },
        ],
      },
      {
        id: "content",
        slots: [
          {
            id: "content",
            label: "Nội dung",
            sectionTypes: ["career_objective", "work_experience", "projects"],
          },
        ],
      },
      {
        id: "edu-skills",
        slots: [
          {
            id: "edu-skills",
            label: "Học vấn – Kỹ năng",
            sectionTypes: ["education", "skills"],
            columns: 2,
          },
        ],
      },
      {
        id: "awards-certs-refs",
        slots: [
          {
            id: "awards-certs-refs",
            label: "Giải thưởng – Chứng chỉ – Người giới thiệu",
            sectionTypes: ["awards", "certificates", "references"],
            columns: 3,
          },
        ],
      },
      {
        id: "activities-hobbies-info",
        slots: [
          {
            id: "activities-hobbies-info",
            label: "Hoạt động – Sở thích – Thông tin thêm",
            sectionTypes: ["activities", "hobbies", "additional_info"],
            columns: 3,
          },
        ],
      },
    ],
    defaultSlotId: "activities-hobbies-info",
  },
  {
    id: "senior-2",
    name: "Cao Cấp 2",
    structureType: "senior-2",
    thumbnail: thumbnailSenior2,
    defaultStyle: {
      fontFamily: "var(--font-cv-lora)",
      fontSize: "medium",
      lineHeight: 1.5,
      primaryColor: "#000000",
      secondaryColor: null,
    },
    rows: [
      {
        id: "card",
        slots: [
          {
            id: "card",
            label: "Danh thiếp",
            sectionTypes: ["business_card"],
          },
        ],
      },
      {
        id: "contact",
        slots: [
          {
            id: "contact",
            label: "Thông tin cá nhân",
            sectionTypes: ["contact_info"],
          },
        ],
      },
      {
        id: "body",
        slots: [
          {
            id: "body",
            label: "Nội dung",
            sectionTypes: [
              "career_objective",
              "education",
              "work_experience",
              "activities",
              "certificates",
              "awards",
              "skills",
              "references",
              "projects",
              "hobbies",
              "additional_info",
            ],
          },
        ],
      },
    ],
    defaultSlotId: "body",
  },
]

export function getTemplate(id: string): CvTemplate {
  const found = TEMPLATES.find((t) => t.id === id)
  if (!found) throw new Error(`Unknown template: ${id}`)
  return found
}

/** The slot a section type belongs to in a given layout. */
export function slotOf(template: CvTemplate, type: SectionType): LayoutSlot {
  for (const row of template.rows) {
    for (const slot of row.slots) {
      if (slot.sectionTypes.includes(type)) return slot
    }
  }
  const fallback = template.rows
    .flatMap((r) => r.slots)
    .find((s) => s.id === template.defaultSlotId)
  if (!fallback) throw new Error(`Missing default slot in ${template.id}`)
  return fallback
}
