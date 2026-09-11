import type { FeedbackTopic } from "@/types/feedback"

/**
 * Hình dạng payload của Admin Dashboard — khớp DTO backend trả về ở
 * `GET /api/admin/dashboard` (xem `DTOs/Admin/AdminDashboard*.cs`). Tách khỏi
 * component để cả API hook lẫn mock cùng dùng một nguồn kiểu.
 */

export type AdminStatDelta = {
  /** % thay đổi so với kỳ trước; null khi chưa đủ dữ liệu. */
  value: number | null
  /** true khi tăng là tín hiệu tốt (feedback tồn đọng tăng thì không tốt). */
  upIsGood: boolean
}

export type AdminSummary = {
  totalUsers: number
  candidateCount: number
  hrCount: number
  usersDelta: AdminStatDelta

  totalCompanies: number
  pendingCompanies: number
  companiesDelta: AdminStatDelta

  totalJobs: number
  activeJobs: number
  jobsDelta: AdminStatDelta

  totalApplications: number
  applicationsDelta: AdminStatDelta

  unseenFeedback: number
}

export type AdminTrendPoint = {
  label: string
  bucketStart?: string
  newUsers: number
  newJobs: number
  applications: number
}

export type AdminApplicationStatus =
  | "Pending"
  | "Matched"
  | "NotMatched"
  | "Interview"
  | "Offer"
  | "Hired"
  | "Failed"

export type AdminStatusSlice = {
  status: AdminApplicationStatus
  label: string
  count: number
}

export type AdminTopCompany = {
  id: string
  name: string | null
  slug: string | null
  openingVacancies: number
  totalApplications: number
  isApproved: boolean
}

export type AdminPendingCompany = {
  id: string
  name: string | null
  hrName: string | null
  hrEmail: string | null
  submittedAt: string | null
}

export type AdminRecentFeedback = {
  id: string
  topic: FeedbackTopic
  description: string | null
  email: string | null
  createdAt: string | null
  seen: boolean
}

export type AdminDashboardRange = {
  from: string
  /** inclusive */
  to: string
  granularity: "Hour" | "Day" | "Month"
}

export type AdminDashboard = {
  range: AdminDashboardRange
  summary: AdminSummary
  activityTrend: AdminTrendPoint[]
  statusBreakdown: AdminStatusSlice[]
  topCompanies: AdminTopCompany[]
  pendingCompanies: AdminPendingCompany[]
  recentFeedback: AdminRecentFeedback[]
}

export type AdminDashboardParams = {
  from?: string
  to?: string
}
