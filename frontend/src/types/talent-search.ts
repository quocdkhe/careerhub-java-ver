// Talent Search (HR tìm ứng viên qua CV public).
// Phân trang + lọc theo khoảng số năm kinh nghiệm, theo skill, bằng cấp và thành phố.

export interface TalentSearchParams {
  page?: number
  pageSize?: number
  // Bỏ trống = không giới hạn đầu tương ứng. BE tính số năm KN runtime từ
  // parsed_cv nên đây là 2 số thực, không phải khoảng dựng sẵn.
  minYears?: number
  maxYears?: number
  // Ứng viên phải có ĐỦ mọi skill (AND). BE so khớp không phân biệt hoa thường.
  skills?: string[]
  // Ứng viên chỉ cần khớp ÍT NHẤT 1 mức (OR) — một người thường chỉ có 1 bằng
  // cao nhất nên "phải có đủ mọi mức" không hợp lý như skills.
  degrees?: string[]
  // Ứng viên chỉ cần khớp ÍT NHẤT 1 thành phố (OR) — candidate_location.city
  // trong parsed_cv là scalar, mỗi CV chỉ có 1 giá trị.
  cities?: string[]
}

export interface TalentCardExperience {
  role: string | null
  company: string | null
  start: string | null
  end: string | null
  isCurrent: boolean
}

export interface TalentCardEducation {
  institution: string | null
  degree: string | null
  major: string | null
}

export interface TalentCard {
  resumeId: string
  displayName: string
  location: string | null
  summary: string | null
  yearsOfExperience: number
  experiences: TalentCardExperience[]
  education: TalentCardEducation[]
  topSkills: string[]
  languages: string[]
  // Dữ liệu riêng của HR đang đăng nhập, không thuộc về CV.
  isSaved: boolean
  note: string | null
}

// Chi tiết ứng viên cho drawer "Xem chi tiết": full parsed CV (có thêm
// projects / techStack / degreeRaw so với card) + fileUrl để xem CV gốc.
export interface TalentDetailExperience {
  role: string | null
  company: string | null
  start: string | null
  end: string | null
  isCurrent: boolean
  months: number | null
  techStack: string[]
}

export interface TalentDetailProject {
  name: string | null
  techStack: string[]
  description: string | null
}

export interface TalentDetailEducation {
  institution: string | null
  degree: string | null
  degreeRaw: string | null
  major: string | null
}

export interface TalentDetail {
  resumeId: string
  displayName: string
  email: string | null
  phone: string | null
  fileUrl: string | null
  summary: string | null
  location: string | null
  willingToRelocate: boolean | null
  yearsOfExperience: number
  skills: string[]
  languages: string[]
  experiences: TalentDetailExperience[]
  projects: TalentDetailProject[]
  education: TalentDetailEducation[]
  isSaved: boolean
  note: string | null
}

// Lưu ứng viên + ghi chú. Row tồn tại = đã lưu; note nullable (lưu mà chưa ghi).
export interface ToggleSaveResult {
  isSaved: boolean
}

export interface SavedTalentNote {
  resumeId: string
  isSaved: boolean
  note: string | null
  savedAt: string | null
}

// Card trong tab "Đã lưu". Ứng viên tắt CV public sau khi bị lưu:
// isAvailable = false và mọi field parsed bị bỏ trống (chỉ còn note).
export interface SavedTalentCard extends TalentCard {
  savedAt: string | null
  isAvailable: boolean
}

// Danh sách city/ngôn ngữ cố định — dùng khi ráp filter (Phần B). Giữ sẵn để
// FE và BE tham chiếu cùng nguồn.
export const LOCATION_OPTIONS = [
  "Ho Chi Minh City",
  "Ha Noi",
  "Da Nang",
  "Can Tho",
  "Hai Phong",
] as const

export const LANGUAGE_OPTIONS = [
  "English",
  "Vietnamese",
  "Japanese",
  "Korean",
  "Chinese",
  "French",
  "German",
] as const

// Enum cố định do AI parser chuẩn hoá — xem AI_Service_API.md#enum-degreerevel.
export const DEGREE_LEVELS: { value: string; label: string }[] = [
  { value: "high_school", label: "Trung học" },
  { value: "associate", label: "Cao đẳng" },
  { value: "bachelor", label: "Đại học" },
  { value: "master", label: "Thạc sĩ" },
  { value: "phd", label: "Tiến sĩ" },
  { value: "other", label: "Khác" },
]

// 3 thành phố cố định cho filter — value trùng với candidate_location.city đã
// chuẩn hoá trong parsed_cv nên dùng thẳng làm cả value lẫn label.
export const CITY_OPTIONS: { value: string; label: string }[] = [
  { value: "Ha Noi", label: "Ha Noi" },
  { value: "Ho Chi Minh", label: "Ho Chi Minh" },
  { value: "Da Nang", label: "Da Nang" },
]
