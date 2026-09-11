export enum ApplicationStatus {
  Matched = "Matched",
  NotMatched = "NotMatched",
  Interview = "Interview",
  Offer = "Offer",
  Hired = "Hired",
  Failed = "Failed",
}

/** Lát cắt "chưa xử lý": hồ sơ có status null, chưa được HR sàng lọc. */
export const PENDING_STATUS_SLICE = "Pending" as const

export interface HrRecruitmentJobsParams {
  search?: string
  status?: string
  page?: number
  pageSize?: number
}

export type CandidateScoreSortOrder = "asc" | "desc";

export interface HrRecruitmentCandidatesParams {
  jobId: string
  status?: ApplicationStatus | typeof PENDING_STATUS_SLICE
  page?: number
  pageSize?: number
  sortByScore?: CandidateScoreSortOrder
}

export interface HrScoreWeights {
  semantic: number
  skills: number
  experience: number
  education: number
  location: number
}

export interface HrRecruitmentJobItem {
  id: string
  title: string | null
  slug: string | null
  applicationCount: number
  scoreWeights: HrScoreWeights | null
}

export interface ScoreWeightsUpdateResult {
  scoreWeights: HrScoreWeights
  totalCandidates: number
  rescoredCount: number
  failedCount: number
}

export interface HrRecruitmentWorkExperience {
  company: string | null
  role: string | null
  start: string | null
  end: string | null
  isCurrent: boolean
}

export interface HrRecruitmentEducation {
  institution: string | null
  degree: string | null
  major: string | null
}

export interface HrRecruitmentCandidate {
  applicationId: string
  candidateId: string
  candidateName: string | null
  email: string | null
  phone: string | null
  resumeUrl: string | null
  appliedAt: string | null
  status: ApplicationStatus | null
  matchScore: number | null
  hasCoverLetter: boolean
  /** null = CV chưa được AI phân tích; true/false sau khi parse-cv đã chạy. */
  isResume: boolean | null
  skills: string[] | null
  workExperience: HrRecruitmentWorkExperience[] | null
  education: HrRecruitmentEducation[] | null
}

export interface HrRecruitmentSkillDetail {
  skill: string
  status: string
  weight: number
}

export interface HrRecruitmentApplicationScore {
  totalScore: number
  skillsScore: number
  experienceScore: number
  educationScore: number
  semanticScore: number
  locationScore: number
  skillDetails: HrRecruitmentSkillDetail[]
  missingMustHaveSkills: string[]
  missingPreferredSkills: string[]
  bonusSkills: string[]
  skillMatchRate: number
  experienceDetail: string | null
  educationVerdict: string | null
  isValidCv: boolean
  narrative: string | null
}

export interface HrNarrativeResult {
  narrative: string | null
  isValidCv: boolean
}

export interface HrRecruitmentApplicationDetail {
  applicationId: string
  candidateName: string | null
  phone: string | null
  email: string | null
  coverLetter: string | null
  status: ApplicationStatus | null
  fileUrl: string | null
  candidateLocation: string | null
  candidateEducation: string | null
  score: HrRecruitmentApplicationScore | null
}

export interface UpdateApplicationStatusRequest {
  status: ApplicationStatus
}

export interface HrDashboardSummary {
  /** Chỉ 0 hoặc 1 khi lọc theo một tin — UI đổi sang acceptanceRate. */
  activeJobs: number
  activeJobsDelta: number
  totalApplications: number
  totalApplicationsDelta: number
  pendingApplications: number
  pendingApplicationsDelta: number
  /** Null khi chưa có hồ sơ nào được chấm điểm. */
  averageMatchScore: number | null
  /** Chênh lệch theo điểm phần trăm, không phải phần trăm thay đổi. */
  averageMatchScoreDelta: number | null
  /** Tỉ lệ nhận trên số hồ sơ đã có quyết định. Null khi chưa có quyết định nào. */
  acceptanceRate: number | null
  acceptanceRateDelta: number | null
}

export interface HrDashboardTrendPoint {
  /** Nhãn đã định dạng sẵn: "09:00" | "20/07" | "T7/26". */
  label: string
  bucketStart: string
  applications: number
  accepted: number
}

export type HrDashboardGranularity = "Hour" | "Day" | "Month"

export interface HrDashboardRange {
  from: string
  /** Ngày cuối, inclusive. */
  to: string
  granularity: HrDashboardGranularity
  jobId: string | null
}

export interface HrDashboardStatusSlice {
  status: ApplicationStatus | typeof PENDING_STATUS_SLICE
  label: string
  count: number
}

export interface HrDashboardTopJob {
  id: string
  title: string | null
  slug: string | null
  applicationCount: number
  averageMatchScore: number | null
  /** Do server suy ra từ ExpiredAt; bảng jobs không có cột status. */
  isOpen: boolean
}

export interface HrDashboardRecentApplication {
  applicationId: string
  candidateName: string | null
  email: string | null
  jobTitle: string | null
  appliedAt: string
  status: ApplicationStatus | null
  matchScore: number | null
}

export interface HrDashboard {
  range: HrDashboardRange
  summary: HrDashboardSummary
  applicationTrend: HrDashboardTrendPoint[]
  statusBreakdown: HrDashboardStatusSlice[]
  topJobs: HrDashboardTopJob[]
  recentApplications: HrDashboardRecentApplication[]
}

export interface HrDashboardParams {
  /** "yyyy-MM-dd" theo giờ Việt Nam. Phải truyền cùng lúc với to. */
  from?: string
  /** "yyyy-MM-dd", inclusive. */
  to?: string
  jobId?: string
}

export interface HrJobOption {
  id: string
  title: string | null
}
