"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { UserContainer } from "@/components/user/user-container"

const segmentLabels: Record<string, string> = {
  "cong-viec": "Việc làm",
  "cong-ty": "Công ty",
  "tao-cv": "Tạo CV",
  "dang-ky-hr": "Đăng ký nhà tuyển dụng",
  "tai-khoan-cua-toi": "Tài khoản của tôi",
  "quan-ly-cv": "Quản lí CV",
  "quan-ly-cong-viec": "Quản lí công việc",
  "cong-viec-da-ung-tuyen": "Công việc đã ứng tuyển",
  "cong-viec-da-luu": "Công việc đã lưu",
}

export function UserBreadcrumb() {
  const pathname = usePathname()

  if (
    pathname === "/" ||
    pathname.startsWith("/create-cv") ||
    pathname.startsWith("/dang-ky-hr")
  ) {
    return null
  }

  const segments = pathname.split("/").filter(Boolean)

  const crumbs = segments.map((segment, index) => {
    const href = "/" + segments.slice(0, index + 1).join("/")
    const label = segmentLabels[segment] ?? "Chi tiết"

    return { href, label }
  })

  return (
    <UserContainer className="pt-4">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href="/">Trang chủ</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>

          {crumbs.map((crumb, index) => {
            const isLast = index === crumbs.length - 1

            return (
              <div key={crumb.href} className="contents">
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  {isLast ? (
                    <BreadcrumbPage>{crumb.label}</BreadcrumbPage>
                  ) : (
                    <BreadcrumbLink asChild>
                      <Link href={crumb.href}>{crumb.label}</Link>
                    </BreadcrumbLink>
                  )}
                </BreadcrumbItem>
              </div>
            )
          })}
        </BreadcrumbList>
      </Breadcrumb>
    </UserContainer>
  )
}
