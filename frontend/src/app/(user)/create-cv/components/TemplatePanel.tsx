"use client"

import Image from "next/image"
import { Check, FileText } from "lucide-react"

import { cn } from "@/lib/utils"

import { TEMPLATES } from "../templates/config"
import { useCv } from "../state/cv-state"

/**
 * Template picker: a thumbnail grid, one card per entry in TEMPLATES.
 * Thumbnails are a placeholder (tinted by the template's default primary
 * color) until real preview images are ready — swap in a `thumbnailUrl`
 * on CvTemplate and render an <img> here when they land.
 */
export function TemplatePanel() {
  const { doc, dispatch } = useCv()

  return (
    <div className="grid grid-cols-2 gap-3">
      {TEMPLATES.map((t) => {
        const isActive = doc.templateId === t.id
        return (
          <button
            key={t.id}
            type="button"
            onClick={() => dispatch({ type: "SET_TEMPLATE", templateId: t.id })}
            className={cn(
              "group flex flex-col gap-2 rounded-lg border-2 p-2 text-left transition-colors",
              isActive
                ? "border-primary bg-primary/5"
                : "border-transparent hover:border-border"
            )}
          >
            <div
              className="relative flex aspect-[210/297] w-full items-center justify-center overflow-hidden rounded-md border bg-muted"
              style={{
                backgroundColor: `${t.defaultStyle.primaryColor}14`,
              }}
            >
              {t.thumbnail ? (
                <Image
                  src={t.thumbnail}
                  alt={t.name}
                  fill
                  sizes="(max-width: 768px) 45vw, 160px"
                  className="object-cover object-top"
                />
              ) : (
                <FileText
                  className="size-8"
                  style={{ color: t.defaultStyle.primaryColor }}
                  strokeWidth={1.5}
                />
              )}
              {isActive && (
                <div className="absolute right-1.5 top-1.5 flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Check className="size-3.5" />
                </div>
              )}
            </div>
            <span
              className={cn(
                "text-center text-sm font-medium",
                isActive ? "text-primary" : "text-foreground"
              )}
            >
              {t.name}
            </span>
          </button>
        )
      })}
    </div>
  )
}
