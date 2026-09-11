"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { useQueryClient } from "@tanstack/react-query"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

import { useGetBranchOption } from "@/api/hrbranch.api"
import {
  useCategoriesQuery,
  useExperienceLevelsQuery,
  useJobPostingDetailQuery,
  useUpdateJobPosting,
} from "@/api/hrjob.api"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import type { JobPostingCategory, JobPostingOption } from "@/types/job"
import {
  defaultFormValues,
  formSchema,
  jobPostingToFormValues,
  JobPostingForm,
  parseSalaryNumber,
  type FormValues,
} from "../../_components/job-posting-form"

const jobPostingListHref = "/hr/dang-tin-tuyen-dung"
const emptyCategories: JobPostingCategory[] = []
const emptyOptions: JobPostingOption[] = []

export default function EditJobPostingPage() {
  const router = useRouter()
  const params = useParams<{ id: string }>()
  const queryClient = useQueryClient()
  const jobId = params.id
  const [hydratedJobId, setHydratedJobId] = useState<string | null>(null)

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: defaultFormValues,
  })

  const categoriesQuery = useCategoriesQuery()
  const branchOptionsQuery = useGetBranchOption()
  const experienceLevelsQuery = useExperienceLevelsQuery()
  const detailQuery = useJobPostingDetailQuery(jobId, Boolean(jobId))
  const updateMutation = useUpdateJobPosting()

  const categories = categoriesQuery.data ?? emptyCategories
  const branchOptions = branchOptionsQuery.data ?? emptyOptions
  const experienceLevelOptions = experienceLevelsQuery.data?.data ?? emptyOptions

  // Bind only once every option list has produced data — matching a select
  // value against options that haven't loaded yet leaves the field blank.
  const areOptionsReady =
    categoriesQuery.data !== undefined &&
    branchOptionsQuery.data !== undefined &&
    experienceLevelsQuery.data !== undefined

  const isOptionsLoading =
    categoriesQuery.isLoading ||
    branchOptionsQuery.isLoading ||
    experienceLevelsQuery.isPending
  const isSubmitting = updateMutation.isPending
  const isFormDisabled =
    isOptionsLoading ||
    detailQuery.isLoading ||
    hydratedJobId !== jobId ||
    isSubmitting

  const jobPosting = detailQuery.data?.data

  useEffect(() => {
    if (!jobPosting || !areOptionsReady || hydratedJobId === jobId) {
      return
    }

    // form.reset() notifies child Controller components, which React
    // disallows during another component's render — must run in an effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHydratedJobId(jobId)
    form.reset(
      jobPostingToFormValues(
        jobPosting,
        categories,
        branchOptions,
        experienceLevelOptions
      )
    )
  }, [
    jobPosting,
    areOptionsReady,
    hydratedJobId,
    jobId,
    form,
    categories,
    branchOptions,
    experienceLevelOptions,
  ])

  function onSubmit(values: FormValues) {
    form.clearErrors("root")

    updateMutation.mutate(
      {
        jobId,
        payload: toJobPostingPayload(values),
      },
      {
        onSuccess: (response) => {
          queryClient.invalidateQueries({ queryKey: ["jobPostings"] })
          queryClient.invalidateQueries({
            queryKey: ["jobPostingDetail", jobId],
          })

          toast.success(
            response.message || "Cập nhật tin tuyển dụng thành công"
          )
        },
        onError: (error) => {
          const message =
            error.response?.data.message || "Không thể cập nhật tin tuyển dụng"

          form.setError("root", { message })
          toast.error(message)
        },
      }
    )
  }

  return (
    <div className="flex w-full flex-1 flex-col">
      <div className="px-4 pt-4 md:px-6 md:pt-6">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href={jobPostingListHref}>Quản lí tin tuyển dụng</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Chỉnh sửa tin</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      {hydratedJobId === jobId ? (
        <JobPostingForm
          mode="edit"
          form={form}
          categories={categories}
          branchOptions={branchOptions}
          experienceLevelOptions={experienceLevelOptions}
          isFormDisabled={isFormDisabled}
          isSubmitting={isSubmitting}
          onSubmit={onSubmit}
          onCancel={() => router.push(jobPostingListHref)}
        />
      ) : (
        // add a loading state while waiting for the form to be hydrated with the job posting data
        <div className="p-6 flex justify-center">
          Đang nạp dữ liệu...
        </div>
      )}
    </div>
  )
}

function toJobPostingPayload(values: FormValues) {
  return {
    name: values.title,
    salaryMin: values.isNegotiable ? null : parseSalaryNumber(values.salaryMin),
    salaryMax: values.isNegotiable ? null : parseSalaryNumber(values.salaryMax),
    currency: values.isNegotiable ? null : (values.currency === "USD" ? 0 : 1),
    isNegotiable: values.isNegotiable,
    education: values.education,
    jobWorkType: values.jobWorkType,
    experiedDate: values.expiredDate,
    category: values.category,
    subCategory: values.subCategory,
    branch: values.branch,
    experienceLevels: values.experienceLevels,
    experienceRequirement: values.experienceYears,
    requiredSkills: values.requiredSkills,
    preferredSkills: values.preferredSkills,
    niceToHave: values.niceToHave,
    responsibilities: values.responsibilities,
    requirements: values.requirements,
    benefits: values.benefits,
  }
}
