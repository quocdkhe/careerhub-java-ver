"use client"

import { TriangleAlertIcon } from "lucide-react"
import Link from "next/link"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { useCurrentUser } from "@/hooks/use-current-user"

export function CompanyNotVerifiedAlert() {
  const { user } = useCurrentUser()

  if (user?.isCompanyActive !== false) return null

  return (
    <Alert variant="destructive">
      <TriangleAlertIcon />
      <AlertTitle>Công ty của bạn chưa được xác minh</AlertTitle>
      <AlertDescription>
        Tin tuyển dụng của bạn sẽ chưa hiển thị với ứng viên cho đến khi công
        ty được Admin xét duyệt. Vui lòng đến{" "}
        <Link href="/hr/thong-tin-cong-ty">Thông tin công ty</Link> để cập
        nhật giấy đăng kí chứng nhận doanh nghiệp.
      </AlertDescription>
    </Alert>
  )
}
