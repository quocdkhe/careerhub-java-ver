export interface Resume {
  id: string;
  fileName: string | null;
  fileUrl: string | null;
  createdDate: string | null;
  isLookingForJob: boolean;
  /** null = AI chưa phân tích xong; true/false sau khi parse-cv đã chạy. */
  isResume: boolean | null;
}

export interface UpdateResumeStatusRequest {
  isLookingForJob: boolean;
}

export interface ApplyJobRequest {
  resumeId: string;
  jobId: string;
  email: string;
  name: string;
  phone: string;
  coverLetter?: string | null;
}

export interface ApplicationResult {
  id: string;
  jobId: string;
  resumeId: string | null;
  email: string;
  name: string;
  phone: string;
  coverLetter: string | null;
  status: string | null;
  appliedAt: string | null;
}

export interface JobApplicationStatus {
  status: string;
  cvAppliedUrl: string;
  fileName: string | null;
  appliedAt: string | null;
}

/**
 * Trạng thái phía ứng viên. Backend che kết quả sàng lọc nội bộ (Matched/NotMatched)
 * thành "ReceivedCV" — ứng viên chỉ biết CV đã được nhận, không biết có phù hợp hay
 * không. status === null nghĩa là đơn chưa được HR xử lý (có thể rút đơn).
 */
export const ApplicationStatusValues = [
  "ReceivedCV",
  "Interview",
  "Offer",
  "Hired",
  "Failed",
] as const;

export type ApplicationStatusValue = (typeof ApplicationStatusValues)[number];

export interface UserApplication {
  id: string;
  title: string;
  companyId: string;
  companyName: string;
  logoUrl: string | null;
  appliedAt: string;
  cvName: string | null;
  status: ApplicationStatusValue | null;
  slug: string;
  cvId: string | null;
  cvUrl: string | null;
}

export interface LikedJob {
  id: string;
  title: string | null;
  companyName: string;
  logoUrl: string | null;
  salary: string;
  location: string;
  slug: string;
  expiredAt: string | null;
}

