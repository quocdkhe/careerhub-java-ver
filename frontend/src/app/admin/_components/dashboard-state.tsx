import { cn } from "@/lib/utils"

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
