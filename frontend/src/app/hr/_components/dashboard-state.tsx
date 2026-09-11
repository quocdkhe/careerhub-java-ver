import { cn } from "@/lib/utils"

/**
 * Lấy thông điệp lỗi từ response của API, có fallback khi không đọc được.
 * Cùng hình dạng với helper cục bộ ở các trang HR khác, gom về một chỗ vì
 * dashboard có tới 5 khối cùng dùng chung một query.
 */
export function getErrorMessage(error: unknown, fallback: string) {
  if (typeof error === "object" && error !== null && "response" in error) {
    const response = (error as { response?: { data?: { message?: unknown } } })
      .response
    if (typeof response?.data?.message === "string") {
      return response.data.message
    }
  }
  return fallback
}

/** Khối xám nhấp nháy dùng khi đang tải. */
export function PulseBlock({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded bg-muted", className)} />
}

/** Thông báo canh giữa dùng cho trạng thái lỗi / rỗng bên trong một Card. */
export function CardNotice({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        "flex items-center justify-center text-center text-sm text-muted-foreground",
        className
      )}
    >
      {children}
    </div>
  )
}
