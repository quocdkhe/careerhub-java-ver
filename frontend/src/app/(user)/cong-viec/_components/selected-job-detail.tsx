import { BriefcaseIcon, Clock3, MapPin, Users } from "lucide-react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import SkillBadges from "@/components/common/skill-badges"
import type { CompanyCard as CompanyCardData } from "@/types/company"
import type { JobDetails } from "@/types/job"
import { getCompanySlug } from "@/utils/company"
import { formatDeadlineDate } from "@/utils/jobs"
import { CompanyMark } from "./company-mark"
import { SelectedJobApplyActions } from "./selected-job-apply-actions"

function getJobSections(job: JobDetails) {
  return [
    {
      title: "Mô tả công việc",
      content: job.responsibilities,
    },
    {
      title: "Yêu cầu",
      content: job.requirements,
    },
    {
      title: "Quyền lợi",
      content: job.benefits,
    },
  ]
}

// Renders a compact company-information block under the job description.
function CompanyInfoSection({
  job,
  company,
}: {
  job: JobDetails
  company: CompanyCardData | null
}) {
  const companySlug =
    company?.slug ?? job.companySlug ?? getCompanySlug(job.companyName)

  const infoItems = [
    { label: "Ngành nghề", value: company?.companyType ?? "Chưa cập nhật" },
    { label: "Quy mô", value: company?.teamSize ?? "Chưa cập nhật" },
    { label: "Quốc gia", value: company?.country ?? "Chưa cập nhật" },
  ]

  return (
    <section>
      <div className="mb-3 flex items-center gap-2">
        <span className="flex size-7 items-center justify-center rounded-md bg-muted text-xs font-semibold text-muted-foreground">
          <Users className="size-3.5" />
        </span>
        <h2 className="text-base font-semibold">Thông tin công ty</h2>
      </div>
      <div className="rounded-lg border p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
          <div className="flex flex-1 items-start gap-3">
            <CompanyMark
              image={company?.logoUrl ?? job.companyImage}
              name={job.companyName}
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold break-words">
                {job.companyName}
              </p>
              <dl className="mt-2 grid grid-cols-1 gap-x-6 gap-y-1.5 text-xs sm:grid-cols-3">
                {infoItems.map((item) => (
                  <div key={item.label}>
                    <dt className="text-muted-foreground">{item.label}</dt>
                    <dd className="font-medium">{item.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
          <Button asChild variant="outline" size="sm" className="shrink-0">
            <Link href={`/cong-ty/${companySlug}`}>Xem công ty</Link>
          </Button>
        </div>
      </div>
    </section>
  )
}

export function SelectedJobDetail({
  job,
  company,
  jobIds,
}: {
  job: JobDetails | null
  company: CompanyCardData | null
  jobIds: string[]
}) {
  const likeStatusJobIds =
    job && !jobIds.includes(job.id) ? [...jobIds, job.id] : jobIds

  return (
    <main className="min-w-0 lg:sticky lg:top-[181px] lg:flex lg:max-h-[calc(100svh-181px)] lg:flex-col lg:overflow-hidden lg:pl-7">
      {job ? (
        <>
          <div className="pt-5 lg:shrink-0">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
              <CompanyMark image={job.companyImage} name={job.companyName} />
              <div className="min-w-0 flex-1">
                <h1 className="text-lg font-semibold sm:text-xl">
                  <Link
                    className="hover:text-primary focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                    href={`/cong-viec/${job.slug}`}
                  >
                    {job.title ?? "Chưa cập nhật tiêu đề"}
                  </Link>
                </h1>
                <Link
                  className="mt-0.5 inline-block text-sm text-muted-foreground hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                  href={`/cong-ty/${job.companySlug ?? getCompanySlug(job.companyName)}`}
                >
                  {job.companyName}
                </Link>
                <p className="mt-2 flex items-center gap-1.5 text-sm">
                  <BriefcaseIcon className="size-4" />
                  {job.salaryRange ?? "Thương lượng"}
                </p>
                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="size-4" />
                    {job.branch?.address ??
                      job.city ??
                      "Chưa cập nhật địa điểm"}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Clock3 className="size-4" />
                    Hạn nộp hồ sơ: {formatDeadlineDate(job.expiredAt)}
                  </span>
                </div>
                <SkillBadges
                  skills={job.requiredSkills}
                  previewCount={5}
                  className="mt-3"
                />
              </div>
            </div>

            {/* Outside the text column so the actions span the full pane width,
                using the empty space beside/below the company logo. */}
            <div className="mt-3">
              <SelectedJobApplyActions
                job={{
                  id: job.id,
                  title: job.title ?? "Chưa cập nhật tiêu đề",
                  companyName: job.companyName,
                }}
                jobIds={likeStatusJobIds}
              />
            </div>

            <Separator className="my-4" />
          </div>

          <div className="pb-5 lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:pr-1">
            <div className="space-y-6">
              {getJobSections(job).map((section, index) => (
                <section key={section.title}>
                  <div className="mb-3 flex items-center gap-2">
                    <span className="flex size-7 items-center justify-center rounded-md bg-muted text-xs font-semibold text-muted-foreground">
                      {index + 1}
                    </span>
                    <h2 className="text-base font-semibold">{section.title}</h2>
                  </div>
                  {section.content ? (
                    <div
                      className="max-w-none text-sm leading-6 [&_a]:text-primary [&_a]:underline [&_li]:mt-1 [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:my-2 [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-5"
                      dangerouslySetInnerHTML={{ __html: section.content }}
                    />
                  ) : (
                    <p className="pl-7 text-sm text-muted-foreground">
                      Chưa cập nhật
                    </p>
                  )}
                </section>
              ))}
            </div>

            <div className="mt-6 border-t pt-6">
              <CompanyInfoSection job={job} company={company} />
            </div>
          </div>
        </>
      ) : (
        <div className="py-5">
          <div className="rounded-lg border p-6 text-sm text-muted-foreground">
            Chọn một việc làm để xem chi tiết.
          </div>
        </div>
      )}
    </main>
  )
}
