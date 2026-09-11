"use client"

import Link from "next/link"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  ApplicationStatus,
  type HrDashboardRecentApplication,
} from "@/types/hr-recruitment"

import { getErrorMessage } from "./dashboard-state"

const dateFormatter = new Intl.DateTimeFormat("vi-VN", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "Asia/Ho_Chi_Minh",
})

const columnCount = 5

const statusLabels: Record<ApplicationStatus, string> = {
  [ApplicationStatus.Matched]: "Phù hợp",
  [ApplicationStatus.NotMatched]: "Chưa phù hợp",
  [ApplicationStatus.Interview]: "Phỏng vấn",
  [ApplicationStatus.Offer]: "Offer",
  [ApplicationStatus.Hired]: "Đã tuyển",
  [ApplicationStatus.Failed]: "Từ chối",
}
const pendingStatusLabel = "Chờ duyệt"

const statusVariants: Record<
  ApplicationStatus,
  "outline" | "default" | "destructive" | "secondary"
> = {
  [ApplicationStatus.Matched]: "default",
  [ApplicationStatus.NotMatched]: "destructive",
  [ApplicationStatus.Interview]: "secondary",
  [ApplicationStatus.Offer]: "secondary",
  [ApplicationStatus.Hired]: "default",
  [ApplicationStatus.Failed]: "destructive",
}
const pendingStatusVariant = "outline" as const

type DashboardRecentApplicationsProps = {
  applications: HrDashboardRecentApplication[]
  isLoading: boolean
  error: unknown
}

export function DashboardRecentApplications({
  applications,
  isLoading,
  error,
}: DashboardRecentApplicationsProps) {
  return (
    <Card className="gap-4">
      <CardHeader>
        <CardTitle>Hồ sơ ứng tuyển gần đây</CardTitle>
        <CardDescription>
          Các hồ sơ mới nhất trên tất cả tin tuyển dụng.
        </CardDescription>
        <CardAction>
          <Button asChild variant="link" size="sm">
            <Link href="/hr/quan-li-ung-vien">Xem tất cả</Link>
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="px-3">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Ứng viên</TableHead>
              <TableHead>Vị trí ứng tuyển</TableHead>
              <TableHead>Ngày nộp</TableHead>
              <TableHead className="text-right">Điểm phù hợp</TableHead>
              <TableHead className="text-right">Trạng thái</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell
                  colSpan={columnCount}
                  className="h-24 text-center text-muted-foreground"
                >
                  Đang tải hồ sơ ứng tuyển...
                </TableCell>
              </TableRow>
            ) : error ? (
              <TableRow>
                <TableCell
                  colSpan={columnCount}
                  className="h-24 text-center text-muted-foreground"
                >
                  {getErrorMessage(error, "Không thể tải hồ sơ ứng tuyển.")}
                </TableCell>
              </TableRow>
            ) : applications.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={columnCount}
                  className="h-24 text-center text-muted-foreground"
                >
                  Chưa có hồ sơ ứng tuyển nào.
                </TableCell>
              </TableRow>
            ) : (
              applications.map((application) => {
                // Backend coi status null là "Chờ duyệt"; giữ đồng bộ ở đây.
                const status = application.status
                const statusLabel = status
                  ? statusLabels[status]
                  : pendingStatusLabel
                const statusVariant = status
                  ? statusVariants[status]
                  : pendingStatusVariant

                return (
                  <TableRow key={application.applicationId}>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium">
                          {application.candidateName ?? "—"}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {application.email ?? "—"}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="max-w-[18rem] truncate text-muted-foreground">
                      {application.jobTitle ?? "(Không có tiêu đề)"}
                    </TableCell>
                    <TableCell className="text-muted-foreground tabular-nums">
                      {dateFormatter.format(new Date(application.appliedAt))}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {application.matchScore === null
                        ? "—"
                        : `${application.matchScore.toLocaleString("vi-VN")}%`}
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge variant={statusVariant}>{statusLabel}</Badge>
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
