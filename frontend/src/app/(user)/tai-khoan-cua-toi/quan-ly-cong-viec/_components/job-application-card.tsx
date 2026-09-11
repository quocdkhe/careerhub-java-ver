"use client"

import { useRouter } from "next/navigation"
import { CalendarIcon, FileTextIcon, Loader2Icon, Trash2Icon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { getCompanyMark } from "@/utils/company"
import type { UserApplication } from "@/types/candidate"
import {
  APPLICATION_STATUS_STYLES,
  PENDING_STATUS_STYLE,
} from "./application-status-styles"

function formatAppliedDate(isoString: string): string {
  const date = new Date(isoString)
  return date.toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

interface JobApplicationCardProps {
  job: UserApplication
  onWithdraw?: (applicationId: string, jobTitle: string) => void
  isWithdrawing?: boolean
}

export function JobApplicationCard({ job, onWithdraw, isWithdrawing }: JobApplicationCardProps) {
  const status = job.status
    ? APPLICATION_STATUS_STYLES[job.status]
    : PENDING_STATUS_STYLE
  const router = useRouter()
  const canWithdraw = Boolean(onWithdraw) && job.status === null

  return (
    <div
      className="group cursor-pointer rounded-xl border bg-card p-5 text-left transition-colors hover:bg-muted/10"
      onClick={() => router.push(`/cong-viec/${job.slug}`)}
    >
      <div className="flex gap-4">
        {/* Company Logo Initials Placeholder */}
        <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted text-sm text-muted-foreground select-none">
          {job.logoUrl ? (
            <span
              aria-label={`${job.companyName} logo`}
              className="size-full bg-contain bg-center bg-no-repeat"
              role="img"
              style={{ backgroundImage: `url("${job.logoUrl}")` }}
            />
          ) : (
            getCompanyMark(job.companyName)
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="truncate text-base font-semibold transition-colors group-hover:text-primary">
              {job.title}
            </h3>
            {status && (
              <Badge
                variant="outline"
                className={`shrink-0 text-xs ${status.badgeClass}`}
              >
                {status.label}
              </Badge>
            )}
          </div>
          <p className="truncate text-xs text-muted-foreground uppercase font-medium mt-0.5">
            {job.companyName}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <CalendarIcon className="size-3.5" />
              Ứng tuyển: {formatAppliedDate(job.appliedAt)}
            </span>
            {job.cvName && (
              <a
                href={job.cvUrl || undefined}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 hover:text-foreground cursor-pointer"
                onClick={(e) => e.stopPropagation()}
              >
                <FileTextIcon className="size-3.5" />
                {job.cvName}
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Card Action Buttons */}
      {canWithdraw && (
        <div className="mt-4 border-t border-border/60 pt-3 flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={isWithdrawing}
            className="h-8 text-xs font-medium border-border/60 text-muted-foreground hover:text-destructive hover:bg-destructive/5"
            onClick={(e) => {
              e.stopPropagation()
              onWithdraw?.(job.id, job.title)
            }}
          >
            {isWithdrawing ? (
              <Loader2Icon className="mr-1.5 size-3.5 animate-spin" />
            ) : (
              <Trash2Icon className="mr-1.5 size-3.5" />
            )}
            Rút đơn ứng tuyển
          </Button>
        </div>
      )}
    </div>
  )
}
