"use client"

import Link from "next/link"
import type { ColumnDef } from "@tanstack/react-table"
import { BanknoteIcon, MapPinIcon, SettingsIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import SkillBadges from "@/components/common/skill-badges"
import type { JobPosting } from "@/types/job"

import { JobActionCell } from "./job-action-cell"

/** Số thẻ kỹ năng hiển thị trước khi gộp phần còn lại thành "+N". */
const MAX_VISIBLE_TAGS = 5

export const formatDate = (value: string | null | undefined) => {
  if (!value) return "—"

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return value
  }

  return new Intl.DateTimeFormat("vi-VN").format(date)
}

const headerClassName = "text-center font-semibold"

const JobSummaryCell = ({ job }: { job: JobPosting }) => {
  // Backend trả chuỗi rỗng khi tin không khai báo lương, không phải null.
  const hasSalary = Boolean(job.salaryRange?.trim())

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <Link
        href={`/cong-viec/${job.slug ?? job.id}`}
        className="font-medium underline-offset-4 hover:underline"
        target="_blank"
      >
        {job.title}
      </Link>

      {job.branchName ? (
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <MapPinIcon className="size-3.5 shrink-0" />
          {job.branchName}
        </span>
      ) : null}

      {hasSalary ? (
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <BanknoteIcon className="size-3.5 shrink-0" />
          {job.salaryRange}
        </span>
      ) : null}

      {job.tags.length ? (
        <SkillBadges
          skills={job.tags}
          previewCount={MAX_VISIBLE_TAGS}
          className="pt-0.5"
        />
      ) : null}
    </div>
  )
}

const PublishedDateCell = ({ job }: { job: JobPosting }) => {
  const isExpired = new Date(job.expiredAt) <= new Date()

  return (
    <div className="text-center">
      <div className="whitespace-nowrap">
        {formatDate(job.createdAt)} - {formatDate(job.expiredAt)}
      </div>
      {isExpired ? (
        <div className="text-xs text-destructive">Đã hết hạn</div>
      ) : null}
    </div>
  )
}

export const jobPostingColumns: ColumnDef<JobPosting>[] = [
  {
    accessorKey: "title",
    header: () => (
      // Cột này ăn hết phần rộng còn lại, các cột sau co theo nội dung.
      <div className="min-w-[16rem] text-center font-semibold">
        Tin tuyển dụng
      </div>
    ),
    cell: ({ row }) => <JobSummaryCell job={row.original} />,
  },
  {
    id: "actions",
    header: () => (
      <div className="flex justify-center">
        <SettingsIcon className="size-4" />
        <span className="sr-only">Hành động</span>
      </div>
    ),
    cell: ({ row }) => <JobActionCell job={row.original} />,
    enableHiding: false,
  },
  {
    id: "publishedDate",
    header: () => <div className={headerClassName}>Ngày đăng</div>,
    cell: ({ row }) => <PublishedDateCell job={row.original} />,
  },
  {
    accessorKey: "status",
    header: () => <div className={headerClassName}>Trạng thái</div>,
    cell: ({ row }) => {
      const isOpen = row.original.status === "Open"

      return (
        <div className="flex justify-center">
          <Badge variant={isOpen ? "default" : "secondary"}>
            {isOpen ? "Đang mở" : "Đã đóng"}
          </Badge>
        </div>
      )
    },
  },
  {
    accessorKey: "applicantCount",
    header: () => <div className={headerClassName}>Ứng tuyển</div>,
    cell: ({ row }) => (
      <div className="text-center font-medium">{row.original.applicantCount}</div>
    ),
  },
]
