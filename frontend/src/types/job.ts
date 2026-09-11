export type JobWorkType = "Onsite" | "Remote" | "Hybrid" | "Oversea"

export type CompanyBranchResponse = {
  id: string
  companyId: string
  name: string | null
  address: string | null
  city: string | null
  citySlug: string | null
}

export interface JobCard {
  id: string
  title: string | null
  companyName: string
  companySlug: string | null
  companyImage: string | null
  salaryRange: string | null
  experienceRequirement: string | null
  workType: JobWorkType | null
  expiredAt: string | null
  requiredSkills: string[]
  slug: string
  city: string
  jobLevels: string[]
}

export interface JobDetails extends JobCard {
  companyId: string
  branchId: string | null
  subcategoryId: string | null
  subcategorySlug?: string | null
  applicants: number
  responsibilities: string | null
  requirements: string | null
  benefits: string | null
  branch: CompanyBranchResponse | null
  preferredSkills: string[]
  niceToHave: string[]
}

export type SlugOption = {
  name: string
  slug: string
}

export type JobCategoryOption = SlugOption & {
  subcategories: SlugOption[]
}

export type JobFilterOptions = {
  categories: JobCategoryOption[]
  levels: SlugOption[]
  workTypes: string[]
  locations: string[]
}

export type JobsSearchState = {
  search: string
  location: string
  categorySlugs: string[]
  subcategorySlugs: string[]
  levelSlugs: string[]
  workTypes: string[]
  salaryMin?: number
  salaryMax?: number
  negotiable?: boolean
}

export type JobsResult = {
  items: JobDetails[]
  page: number
  pageSize: number
  totalCount: number
  totalPage: number
}
export interface JobPosting {
  id: string;
  title: string;
  /** Slug trỏ sang trang tin công khai; rơi về id khi tin chưa có slug. */
  slug: string | null;
  createdAt: string;
  expiredAt: string;
  updatedAt: string;
  status: "Open" | "Closed";
  applicantCount: number;
  /** Tên chi nhánh, dùng làm địa điểm hiển thị. */
  branchName: string | null;
  /** Mức lương đã định dạng sẵn từ backend; chuỗi rỗng nghĩa là không khai báo. */
  salaryRange: string | null;
  tags: string[];
}

export interface JobPostDetail {
  name: string;
  salaryMin: number | null;
  salaryMax: number | null;
  currency: number | null;
  isNegotiable: boolean;
  education: string[];
  jobWorkType: string;
  experiedDate?: string;
  expiredDate?: string;
  category: string;
  subCategory: string;
  branch: string;
  experienceLevels: string[];
  experienceRequirement?: string;
  requiredSkills: string[];
  preferredSkills: string[];
  niceToHave: string[];
  responsibilities?: string;
  requirements: string;
  benefits: string;
}

export type UpdateJobPostRequest = JobPostDetail;

export interface JobPostingOption {
  id: string;
  name: string;
}

export type ExperienceLevel = JobPostingOption;
export type BranchOption = JobPostingOption;

export interface JobPostingCategory extends JobPostingOption {
  subcategories: JobPostingOption[];
}
