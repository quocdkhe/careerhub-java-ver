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

import type { AdminTopCompany } from "@/types/admin-dashboard"

const numberFormatter = new Intl.NumberFormat("vi-VN")
const columnCount = 4

type AdminTopCompaniesProps = {
  companies: AdminTopCompany[]
  isLoading: boolean
  isError: boolean
}

export function AdminTopCompanies({
  companies,
  isLoading,
  isError,
}: AdminTopCompaniesProps) {
  return (
    <Card className="gap-4">
      <CardHeader>
        <CardTitle>Công ty nổi bật</CardTitle>
        <CardDescription>Xếp theo số tin đang tuyển.</CardDescription>
        <CardAction>
          <Button asChild variant="link" size="sm">
            <Link href="/admin/quan-li-cong-ty">Xem tất cả</Link>
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="px-3">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Công ty</TableHead>
              <TableHead className="text-right">Tin tuyển</TableHead>
              <TableHead className="text-right">Hồ sơ</TableHead>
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
                  Đang tải công ty...
                </TableCell>
              </TableRow>
            ) : isError ? (
              <TableRow>
                <TableCell
                  colSpan={columnCount}
                  className="h-24 text-center text-muted-foreground"
                >
                  Không thể tải danh sách công ty.
                </TableCell>
              </TableRow>
            ) : companies.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={columnCount}
                  className="h-24 text-center text-muted-foreground"
                >
                  Chưa có công ty nào.
                </TableCell>
              </TableRow>
            ) : (
              companies.map((company) => (
              <TableRow key={company.id}>
                <TableCell className="max-w-[16rem] truncate font-medium">
                  {company.name}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {numberFormatter.format(company.openingVacancies)}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {numberFormatter.format(company.totalApplications)}
                </TableCell>
                <TableCell className="text-right">
                  {company.isApproved ? (
                    <Badge variant="outline">Đã duyệt</Badge>
                  ) : (
                    <Badge variant="secondary">Chờ duyệt</Badge>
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
