"use client"

import { ChevronsRight } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import { useCurrentUser } from "@/hooks/use-current-user"

export function HrRegisterNavButton() {
  const { user, isLoading } = useCurrentUser()
  const pathname = usePathname()
  const isOnHrRegisterPage = pathname.startsWith("/dang-ky-hr")

  if (isLoading || user || isOnHrRegisterPage) {
    return null
  }

  return (
    <Link
      href="/dang-ky-hr"
      className="group flex flex-col border-l pl-4 leading-tight"
    >
      <span className="text-xs text-muted-foreground">
        Bạn là nhà tuyển dụng?
      </span>
      <span className="flex items-center gap-1 text-sm font-semibold text-foreground">
        Đăng tuyển ngay
        <ChevronsRight className="size-4 transition-transform group-hover:translate-x-0.5" />
      </span>
    </Link>
  )
}
