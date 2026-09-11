export type FeedbackTopic =
  | "CvBuilder"
  | "JobSearch"
  | "WebsiteFeature"
  | "JobNotification"
  | "CompanyInfo"
  | "Other"

export type FeedbackSatisfaction =
  | "VeryBad"
  | "Bad"
  | "Neutral"
  | "Good"
  | "Excellent"

export type FeedbackStatus = "Unseen" | "Seen"

export interface Feedback {
  id: string
  topic: FeedbackTopic
  description: string
  phone: string | null
  email: string | null
  satisfaction: FeedbackSatisfaction | null
  status: FeedbackStatus
  createdAt: string | null
}

export const feedbackTopics: FeedbackTopic[] = [
  "CvBuilder",
  "JobSearch",
  "WebsiteFeature",
  "JobNotification",
  "CompanyInfo",
  "Other",
]

export const feedbackTopicLabels: Record<FeedbackTopic, string> = {
  CvBuilder: "Công cụ tạo CV",
  JobSearch: "Công cụ tìm kiếm",
  WebsiteFeature: "Tính năng/Giao diện trang web",
  JobNotification: "Thông báo việc làm",
  CompanyInfo: "Thông tin công ty",
  Other: "Khác",
}

export const feedbackSatisfactions: FeedbackSatisfaction[] = [
  "VeryBad",
  "Bad",
  "Neutral",
  "Good",
  "Excellent",
]

export const feedbackSatisfactionLabels: Record<FeedbackSatisfaction, string> = {
  VeryBad: "Rất tệ",
  Bad: "Tệ",
  Neutral: "Bình thường",
  Good: "Tốt",
  Excellent: "Tuyệt vời",
}

export const feedbackStatusLabels: Record<FeedbackStatus, string> = {
  Unseen: "Chưa xem",
  Seen: "Đã xem",
}
