"use client"

import * as React from "react"
import { Eye, EyeOff } from "lucide-react"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

import { useCv } from "../state/cv-state"
import {
  SECTION_TYPE_LABELS,
  SECTION_TYPE_LABELS_EN,
  type SectionType,
} from "../types"
import { SectionEditor } from "./SectionEditor"

type TitleLang = "vi" | "en"

const TITLE_LANG_MAPS: Record<TitleLang, Record<SectionType, string>> = {
  vi: SECTION_TYPE_LABELS,
  en: SECTION_TYPE_LABELS_EN,
}

/**
 * Content editor: edit each section's fields/entries/bullets, rename
 * headings, hide/show sections. Purely about WHAT the CV says — ordering
 * and placement live in the layout editor.
 */
export function ContentPanel() {
  const { doc, dispatch, activeSectionId, setActiveSectionId } = useCv()
  const [titleLang, setTitleLang] = React.useState<TitleLang>("vi")
  const ordered = [...doc.sections].sort((a, b) => a.order - b.order)

  const toggleTitleLang = () => {
    const next: TitleLang = titleLang === "vi" ? "en" : "vi"
    setTitleLang(next)
    dispatch({ type: "SET_ALL_TITLES", titles: TITLE_LANG_MAPS[next] })
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between rounded-md border px-3 py-2">
        <Label htmlFor="title-lang-toggle" className="text-sm font-normal">
          Tiêu đề mục: {titleLang === "vi" ? "Tiếng Việt" : "English"}
        </Label>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <span>VI</span>
          <Switch
            id="title-lang-toggle"
            checked={titleLang === "en"}
            onCheckedChange={toggleTitleLang}
          />
          <span>EN</span>
        </div>
      </div>
      <Accordion
        type="single"
        collapsible
        value={activeSectionId ?? ""}
        onValueChange={(v) => setActiveSectionId(v || null)}
      >
        {ordered.map((section) => (
          <AccordionItem
            key={section.id}
            value={section.id}
            className={cn(!section.visible && "opacity-50")}
          >
            <AccordionTrigger className="py-2 text-sm hover:no-underline">
              <span className="flex flex-1 items-center justify-between gap-2">
                <span>{SECTION_TYPE_LABELS[section.type]}</span>
                <span
                  role="button"
                  tabIndex={0}
                  aria-label={section.visible ? "Ẩn mục này" : "Hiện mục này"}
                  title={section.visible ? "Ẩn mục này" : "Hiện mục này"}
                  onClick={(e) => {
                    e.stopPropagation()
                    dispatch({ type: "TOGGLE_VISIBLE", sectionId: section.id })
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault()
                      e.stopPropagation()
                      dispatch({ type: "TOGGLE_VISIBLE", sectionId: section.id })
                    }
                  }}
                  className="inline-flex size-6 shrink-0 items-center justify-center rounded-sm text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  {section.visible ? (
                    <Eye className="size-4" />
                  ) : (
                    <EyeOff className="size-4" />
                  )}
                </span>
              </span>
            </AccordionTrigger>
            <AccordionContent className="h-auto space-y-2 pt-1 pb-3">
              <div className="space-y-1">
                <span className="text-xs text-muted-foreground">
                  Tiêu đề mục
                </span>
                <Input
                  value={section.title}
                  onChange={(e) =>
                    dispatch({
                      type: "SET_TITLE",
                      sectionId: section.id,
                      title: e.target.value,
                    })
                  }
                />
              </div>
              <SectionEditor section={section} />
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  )
}
