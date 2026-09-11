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
import type { HrDashboardTopJob } from "@/types/hr-recruitment"

import { getErrorMessage } from "./dashboard-state"

const numberFormatter = new Intl.NumberFormat("vi-VN")
const columnCount = 4

type DashboardTopJobsProps = {
  jobs: HrDashboardTopJob[]
  isLoading: boolean
  error: unknown
}

export function DashboardTopJobs({
  jobs,
  isLoading,
  error,
}: DashboardTopJobsProps) {
  return (
    <Card className="gap-4">
      <CardHeader>
        <CardTitle>Tin tuyển dụng nổi bật</CardTitle>
        <CardDescription>Xếp theo số hồ sơ nhận được.</CardDescription>
        <CardAction>
          <Button asChild variant="link" size="sm">
            <Link href="/hr/dang-tin-tuyen-dung">Xem tất cả</Link>
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="px-3">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tin tuyển dụng</TableHead>
              <TableHead className="text-right">Hồ sơ</TableHead>
              <TableHead className="text-right">Điểm TB</TableHead>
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
                  Đang tải tin tuyển dụng...
                </TableCell>
              </TableRow>
            ) : error ? (
              <TableRow>
                <TableCell
                  colSpan={columnCount}
                  className="h-24 text-center text-muted-foreground"
                >
                  {getErrorMessage(
                    error,
                    "Không thể tải danh sách tin tuyển dụng."
                  )}
                </TableCell>
              </TableRow>
            ) : jobs.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={columnCount}
                  className="h-24 text-center text-muted-foreground"
                >
                  Chưa có tin tuyển dụng nào nhận được hồ sơ.
                </TableCell>
              </TableRow>
            ) : (
              jobs.map((job) => (
                <TableRow key={job.id}>
                  <TableCell className="max-w-[22rem] truncate font-medium">
                    {job.title ?? "(Không có tiêu đề)"}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {numberFormatter.format(job.applicationCount)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {job.averageMatchScore === null
                      ? "—"
                      : `${job.averageMatchScore.toLocaleString("vi-VN")}%`}
                  </TableCell>
                  <TableCell className="text-right">
                    {job.isOpen ? (
                      <Badge variant="outline">Đang tuyển</Badge>
                    ) : (
                      <Badge variant="secondary">Đã đóng</Badge>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
