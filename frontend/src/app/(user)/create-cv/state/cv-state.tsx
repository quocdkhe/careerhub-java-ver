"use client"

import * as React from "react"

import { SAMPLE_SECTIONS } from "../sample-cv"
import { getTemplate, slotOf } from "../templates/config"
import type {
  AnyCvSection,
  CvDocument,
  CvStyle,
  SectionDataMap,
  SectionType,
} from "../types"

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------

type CvAction =
  | { type: "SET_TEMPLATE"; templateId: string }
  | { type: "SET_STYLE"; patch: Partial<CvStyle> }
  | { type: "TOGGLE_VISIBLE"; sectionId: string }
  | { type: "SET_TITLE"; sectionId: string; title: string }
  | { type: "SET_ALL_TITLES"; titles: Record<SectionType, string> }
  | {
      type: "UPDATE_DATA"
      sectionId: string
      data: SectionDataMap[SectionType]
    }
  | { type: "REORDER_IN_SLOT"; activeId: string; overId: string }
  | { type: "SET_NAME"; name: string }
  | { type: "LOAD_DOCUMENT"; doc: CvDocument }
  | { type: "SET_SECTIONS"; sections: AnyCvSection[] }

function sortedByOrder(sections: AnyCvSection[]): AnyCvSection[] {
  return [...sections].sort((a, b) => a.order - b.order)
}

function reducer(state: CvDocument, action: CvAction): CvDocument {
  switch (action.type) {
    case "SET_TEMPLATE": {
      // Presentation-only change: sections are untouched by design.
      const template = getTemplate(action.templateId)
      return {
        ...state,
        templateId: template.id,
        style: template.defaultStyle,
      }
    }
    case "SET_STYLE":
      return { ...state, style: { ...state.style, ...action.patch } }
    case "TOGGLE_VISIBLE":
      return {
        ...state,
        sections: state.sections.map((s) =>
          s.id === action.sectionId ? { ...s, visible: !s.visible } : s
        ),
      }
    case "SET_TITLE":
      return {
        ...state,
        sections: state.sections.map((s) =>
          s.id === action.sectionId ? { ...s, title: action.title } : s
        ),
      }
    case "SET_ALL_TITLES":
      return {
        ...state,
        sections: state.sections.map((s) => ({
          ...s,
          title: action.titles[s.type] ?? s.title,
        })),
      }
    case "UPDATE_DATA":
      return {
        ...state,
        sections: state.sections.map((s) =>
          s.id === action.sectionId
            ? ({ ...s, data: action.data } as AnyCvSection)
            : s
        ),
      }
    case "REORDER_IN_SLOT": {
      // Drag-reorder constrained to a slot of the active layout: both
      // sections must belong to the SAME slot, otherwise the drop is a no-op
      // (moving across slots/rows/columns is fixed by the layout config).
      const template = getTemplate(state.templateId)
      const active = state.sections.find((s) => s.id === action.activeId)
      const over = state.sections.find((s) => s.id === action.overId)
      if (!active || !over || active.id === over.id) return state
      const slot = slotOf(template, active.type)
      if (slotOf(template, over.type).id !== slot.id) return state

      // Reorder within the slot, then write the slot's original `order`
      // values back onto the new arrangement — orders outside the slot (and
      // the interleaving with other slots) stay untouched.
      const inSlot = sortedByOrder(state.sections).filter(
        (s) => slotOf(template, s.type).id === slot.id
      )
      const from = inSlot.findIndex((s) => s.id === active.id)
      const to = inSlot.findIndex((s) => s.id === over.id)
      const orders = inSlot.map((s) => s.order)
      const rearranged = [...inSlot]
      rearranged.splice(to, 0, ...rearranged.splice(from, 1))
      const newOrder = new Map(rearranged.map((s, i) => [s.id, orders[i]]))

      return {
        ...state,
        sections: state.sections.map((s) =>
          newOrder.has(s.id) ? { ...s, order: newOrder.get(s.id)! } : s
        ),
      }
    }
    case "SET_NAME":
      return { ...state, name: action.name }
    case "LOAD_DOCUMENT":
      return action.doc
    case "SET_SECTIONS":
      return { ...state, sections: action.sections }
    default:
      return state
  }
}

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

interface CvContextValue {
  doc: CvDocument
  dispatch: React.Dispatch<CvAction>
  /**
   * The section whose form is open in the editor. Drives the single-open
   * accordion AND the preview highlight — transient editor UI state, kept out
   * of the persistable `CvDocument` on purpose. `null` = nothing open.
   */
  activeSectionId: string | null
  setActiveSectionId: (id: string | null) => void
}

const CvContext = React.createContext<CvContextValue | null>(null)

const INITIAL_DOC: CvDocument = {
  id: null,
  name: "CV chưa đặt tên",
  sections: SAMPLE_SECTIONS,
  templateId: "2-cols-basic",
  style: getTemplate("2-cols-basic").defaultStyle,
}

export function CvProvider({ children }: { children: React.ReactNode }) {
  const [doc, dispatch] = React.useReducer(reducer, INITIAL_DOC)
  const [activeSectionId, setActiveSectionId] = React.useState<string | null>(
    null
  )
  const value = React.useMemo(
    () => ({ doc, dispatch, activeSectionId, setActiveSectionId }),
    [doc, activeSectionId]
  )
  return <CvContext.Provider value={value}>{children}</CvContext.Provider>
}

export function useCv(): CvContextValue {
  const ctx = React.useContext(CvContext)
  if (!ctx) throw new Error("useCv must be used inside <CvProvider>")
  return ctx
}
