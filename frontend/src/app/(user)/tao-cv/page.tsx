"use client"

import * as React from "react"
import Image from "next/image"
import { FileText } from "lucide-react"

import { UserContainer } from "@/components/user/user-container"
import { TEMPLATES } from "@/app/(user)/create-cv/templates/config"
import type { CvTemplate } from "@/app/(user)/create-cv/types"
import { TemplatePreviewModal } from "./_components/template-preview-modal"

/**
 * CV template gallery: pick a template to open a preview + sample-content
 * picker modal, which creates the CV and lands the user in edit mode. Falls
 * back to a tinted placeholder icon for any template without a thumbnail yet
 * (see TemplatePanel — same fallback).
 */
export default function CvGalleryPage() {
  const [selectedTemplate, setSelectedTemplate] =
    React.useState<CvTemplate | null>(null)

  return (
    <UserContainer className="py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-foreground">Tạo CV</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Chọn một mẫu CV để bắt đầu. Bạn có thể đổi mẫu bất cứ lúc nào trong
          lúc chỉnh sửa mà không mất nội dung đã nhập.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4">
        {TEMPLATES.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSelectedTemplate(t)}
            className="group flex flex-col gap-3 rounded-xl border p-3 text-left transition-colors hover:border-primary hover:bg-primary/5"
          >
            <div
              className="relative flex aspect-210/297 w-full items-center justify-center overflow-hidden rounded-lg border bg-muted"
              style={{ backgroundColor: `${t.defaultStyle.primaryColor}14` }}
            >
              {t.thumbnail ? (
                <Image
                  src={t.thumbnail}
                  alt={t.name}
                  fill
                  sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 22vw"
                  className="object-cover object-top"
                />
              ) : (
                <FileText
                  className="size-10"
                  style={{ color: t.defaultStyle.primaryColor }}
                  strokeWidth={1.5}
                />
              )}
            </div>
            <div className="text-center">
              <div className="font-medium text-foreground group-hover:text-primary">
                {t.name}
              </div>
              <div className="text-xs text-muted-foreground">
                Dùng mẫu này
              </div>
            </div>
          </button>
        ))}
      </div>

      <TemplatePreviewModal
        template={selectedTemplate}
        open={Boolean(selectedTemplate)}
        onOpenChange={(open) => {
          if (!open) setSelectedTemplate(null)
        }}
      />
    </UserContainer>
  )
}
