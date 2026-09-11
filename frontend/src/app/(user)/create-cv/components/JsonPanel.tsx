"use client"

import * as React from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"

import { SAMPLE_SECTIONS } from "../sample-cv"
import { useCv } from "../state/cv-state"
import {
  SECTION_TYPES,
  SECTION_TYPE_LABELS,
  type AnyCvSection,
  type SectionType,
} from "../types"

function isSectionType(value: unknown): value is SectionType {
  return (
    typeof value === "string" &&
    (SECTION_TYPES as readonly string[]).includes(value)
  )
}

/**
 * Best-effort normalization: fills in missing envelope fields (id, order,
 * visible, title) so a hand-written or AI-generated JSON snippet — which
 * rarely bothers with those — still loads. Throws a Vietnamese, user-facing
 * message on anything that isn't shaped like a section at all.
 */
function normalizeSections(raw: unknown): AnyCvSection[] {
  if (!Array.isArray(raw)) {
    throw new Error("JSON phải là một mảng các mục (section) CV.")
  }
  return raw.map((item, index) => {
    if (!item || typeof item !== "object") {
      throw new Error(`Mục thứ ${index + 1} không hợp lệ.`)
    }
    const obj = item as Record<string, unknown>
    if (!isSectionType(obj.type)) {
      throw new Error(
        `Mục thứ ${index + 1} có "type" không hợp lệ: ${JSON.stringify(obj.type)}`
      )
    }
    if (!obj.data || typeof obj.data !== "object") {
      throw new Error(`Mục "${obj.type}" thiếu trường "data".`)
    }
    return {
      id: typeof obj.id === "string" && obj.id ? obj.id : `${obj.type}-${index}`,
      type: obj.type,
      order: typeof obj.order === "number" ? obj.order : index,
      visible: typeof obj.visible === "boolean" ? obj.visible : true,
      title:
        typeof obj.title === "string" && obj.title
          ? obj.title
          : SECTION_TYPE_LABELS[obj.type],
      data: obj.data,
    } as AnyCvSection
  })
}

/**
 * Admin-only tool (gated in page.tsx): paste a JSON array shaped like
 * `AnyCvSection[]` (see sample-cv.ts) and apply it in one shot, instead of
 * filling every form field by hand. Meant for quickly seeding a CV while
 * building/testing templates, or from AI-generated content.
 */
export function JsonPanel() {
  const { dispatch } = useCv()
  const [text, setText] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)

  const handleApply = () => {
    setError(null)
    let parsed: unknown
    try {
      parsed = JSON.parse(text)
    } catch {
      setError("JSON không hợp lệ. Vui lòng kiểm tra lại cú pháp.")
      return
    }
    try {
      const sections = normalizeSections(parsed)
      dispatch({ type: "SET_SECTIONS", sections })
      toast.success("Đã áp dụng dữ liệu JSON vào CV")
    } catch (e) {
      setError(e instanceof Error ? e.message : "Dữ liệu JSON không hợp lệ.")
    }
  }

  const handlePasteSample = () => {
    setText(JSON.stringify(SAMPLE_SECTIONS, null, 2))
    setError(null)
  }

  return (
    <div className="space-y-3">
      <p className="text-xs text-muted-foreground">
        Dán một mảng JSON các mục CV (cùng cấu trúc với{" "}
        <code className="rounded bg-muted px-1 py-0.5">AnyCvSection[]</code>{" "}
        trong sample-cv.ts) để điền nhanh toàn bộ form, thay vì nhập tay từng
        mục. Chỉ cần <code className="rounded bg-muted px-1 py-0.5">type</code>{" "}
        và <code className="rounded bg-muted px-1 py-0.5">data</code> —
        các trường còn lại sẽ được tự động điền.
      </p>
      <Textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder='[{"type": "business_card", "data": {"fullName": "...", "jobTitle": "..."}}, ...]'
        className="min-h-64 font-mono text-xs"
      />
      {error && <p className="text-xs text-destructive">{error}</p>}
      <div className="flex gap-2">
        <Button
          type="button"
          size="sm"
          onClick={handleApply}
          disabled={!text.trim()}
        >
          Áp dụng vào CV
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={handlePasteSample}>
          Dán dữ liệu mẫu
        </Button>
      </div>
    </div>
  )
}
