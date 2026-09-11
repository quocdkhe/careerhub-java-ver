import type { ApplicationStatusValue } from "@/types/candidate"

/**
 * Bảng màu trạng thái dùng chung cho badge (job-application-card) và pill lọc
 * (applied-jobs-tab), để hai nơi luôn khớp màu cho cùng một trạng thái.
 */
export const APPLICATION_STATUS_STYLES: Record<
  ApplicationStatusValue,
  { label: string; badgeClass: string; activeClass: string }
> = {
  ReceivedCV: {
    label: "Đã nhận CV",
    badgeClass:
      "border-slate-500/30 bg-slate-500/10 text-slate-600 dark:text-slate-400",
    activeClass: "border-transparent bg-slate-600 text-white hover:bg-slate-600/90",
  },
  Interview: {
    label: "Phỏng vấn",
    badgeClass:
      "border-sky-500/30 bg-sky-500/10 text-sky-600 dark:text-sky-400",
    activeClass: "border-transparent bg-sky-600 text-white hover:bg-sky-600/90",
  },
  Offer: {
    label: "Offer",
    badgeClass:
      "border-violet-500/30 bg-violet-500/10 text-violet-600 dark:text-violet-400",
    activeClass: "border-transparent bg-violet-600 text-white hover:bg-violet-600/90",
  },
  Hired: {
    label: "Đã tuyển",
    badgeClass:
      "border-emerald-600/30 bg-emerald-600/10 text-emerald-700 dark:text-emerald-400",
    activeClass: "border-transparent bg-emerald-600 text-white hover:bg-emerald-600/90",
  },
  Failed: {
    label: "Không đạt",
    badgeClass: "border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400",
    activeClass: "border-transparent bg-red-600 text-white hover:bg-red-600/90",
  },
}

/** Lát "chưa xử lý": status thật của Application là null, không có key enum tương ứng. */
export const PENDING_STATUS_STYLE = {
  label: "Đang chờ",
  badgeClass:
    "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400",
  activeClass: "border-transparent bg-amber-600 text-white hover:bg-amber-600/90",
}
