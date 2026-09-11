"use client"

import * as React from "react"
import { CopyIcon, CheckIcon, MailIcon, PhoneIcon, XIcon } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"
import type { TalentDetail } from "@/types/talent-search"

import TalentSaveButton from "../talent-save-button"
import { getInitials } from "../talent-format"

interface TalentDetailHeaderProps {
  detail: TalentDetail | null | undefined
  resumeId: string | null
  onClose: () => void
}

function HeaderContact({
  icon,
  value,
  href,
  emptyLabel,
}: {
  icon: React.ReactNode
  value: string | null
  href: string
  emptyLabel: string
}) {
  const [copied, setCopied] = React.useState(false)

  const handleCopy = (e: React.MouseEvent) => {
    if (!value) return
    e.preventDefault()
    navigator.clipboard.writeText(value)
    setCopied(true)
    toast.success(`Đã sao chép: ${value}`)
    setTimeout(() => setCopied(false), 1500)
  }

  const content = (
    <>
      <span className="shrink-0 [&_svg]:size-3.5">{icon}</span>
      <span className="truncate">{value ?? emptyLabel}</span>
    </>
  )

  if (!value) {
    return (
      <div className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground/70">
        {content}
      </div>
    )
  }

  return (
    <div className="flex items-center gap-1">
      <a
        href={href}
        className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground hover:underline"
      >
        {content}
      </a>
      <Button
        variant="ghost"
        size="icon"
        className="size-6 text-muted-foreground/60 hover:text-foreground"
        onClick={handleCopy}
        title="Sao chép"
      >
        {copied ? <CheckIcon className="size-3 text-emerald-500" /> : <CopyIcon className="size-3" />}
        <span className="sr-only">Sao chép {value}</span>
      </Button>
    </div>
  )
}

export function TalentDetailHeader({
  detail,
  resumeId,
  onClose,
}: TalentDetailHeaderProps) {
  return (
    <DrawerHeader className="gap-0 bg-muted/20 px-6 py-3.5">
      <div className="flex items-center gap-4">
        <div className="grid min-w-0 flex-1 items-center gap-x-6 gap-y-2 md:grid-cols-2">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-medium text-primary">
              {getInitials(detail?.displayName)}
            </div>
            <div className="min-w-0">
              <DrawerTitle className="truncate text-base font-semibold">
                {detail?.displayName ?? "Chi tiết ứng viên"}
              </DrawerTitle>
              <DrawerDescription className="flex items-center gap-2 text-xs">
                <span>Hồ sơ ứng viên</span>
                {detail?.yearsOfExperience ? (
                  <>
                    <span aria-hidden>·</span>
                    <span className="font-medium text-foreground">
                      {detail.yearsOfExperience} năm kinh nghiệm
                    </span>
                  </>
                ) : null}
              </DrawerDescription>
            </div>
          </div>

          <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1 md:justify-end">
            <HeaderContact
              icon={<MailIcon />}
              value={detail?.email ?? null}
              href={`mailto:${detail?.email ?? ""}`}
              emptyLabel="Chưa có email"
            />
            <HeaderContact
              icon={<PhoneIcon />}
              value={detail?.phone ?? null}
              href={`tel:${detail?.phone ?? ""}`}
              emptyLabel="Chưa có SĐT"
            />
          </div>
        </div>

        {resumeId && detail ? (
          <TalentSaveButton
            resumeId={resumeId}
            isSaved={detail.isSaved}
            variant={detail.isSaved ? "default" : "secondary"}
            className="shrink-0"
          >
            {detail.isSaved ? "Đã lưu" : "Lưu ứng viên"}
          </TalentSaveButton>
        ) : null}

        <Button
          variant="outline"
          size="icon"
          className="size-9 shrink-0"
          onClick={onClose}
        >
          <XIcon className="size-4" />
          <span className="sr-only">Đóng</span>
        </Button>
      </div>
    </DrawerHeader>
  )
}
