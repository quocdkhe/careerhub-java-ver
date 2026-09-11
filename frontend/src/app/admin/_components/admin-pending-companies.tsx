"use client"

import Link from "next/link"
import { Building2Icon } from "lucide-react"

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

import type { AdminPendingCompany } from "@/types/admin-dashboard"

import { CardNotice, PulseBlock } from "./dashboard-state"

function formatDate(value: string | null) {
  if (!value) return "—"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "—"
  return date.toLocaleDateString("vi-VN")
}

type AdminPendingCompaniesProps = {
  companies: AdminPendingCompany[]
  isLoading: boolean
  isError: boolean
}

export function AdminPendingCompanies({
  companies,
  isLoading,
  isError,
}: AdminPendingCompaniesProps) {
  return (
    <Card className="gap-4">
      <CardHeader>
        <CardTitle>Công ty chờ duyệt</CardTitle>
        <CardDescription>
          {isLoading || isError
            ? "Đơn đăng ký đang chờ phê duyệt."
            : `${companies.length} đơn đăng ký đang chờ phê duyệt.`}
        </CardDescription>
        <CardAction>
          <Button asChild variant="link" size="sm">
            <Link href="/admin/quan-li-cong-ty">Xem tất cả</Link>
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            <PulseBlock className="h-12 w-full" />
            <PulseBlock className="h-12 w-full" />
            <PulseBlock className="h-12 w-full" />
          </div>
        ) : isError ? (
          <CardNotice className="h-24">Không thể tải danh sách.</CardNotice>
        ) : companies.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            Không có đơn nào đang chờ.
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {companies.map((company) => (
              <li
                key={company.id}
                className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                  <Building2Icon className="size-4" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{company.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {company.hrName} · {company.hrEmail}
                  </p>
                </div>
                <Badge variant="secondary" className="shrink-0">
                  {formatDate(company.submittedAt)}
                </Badge>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
