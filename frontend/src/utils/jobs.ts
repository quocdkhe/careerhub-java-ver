import type { JobsListQuery } from "@/data/jobs"

export function formatDaysUntil(expiredAt: string | null) {
  if (!expiredAt) return "Chưa cập nhật hạn"

  const diff = new Date(expiredAt).getTime() - Date.now()
  const days = Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)))

  return days === 0 ? "Hết hạn hôm nay" : `Còn ${days} ngày`
}

export function formatDeadlineDate(expiredAt: string | null) {
  if (!expiredAt) return "Chưa cập nhật"

  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(expiredAt))
}

export function getEmptyJobsQuery(): JobsListQuery {
  return {
    search: "",
    location: "",
    companySlug: "",
    categorySlugs: [],
    subcategorySlugs: [],
    levelSlugs: [],
    workTypes: [],
    page: 1,
  }
}
