"use client"

import { Suspense, useEffect, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { useQueryClient } from "@tanstack/react-query"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { Building2Icon, PlusIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useGetBranchOption } from "@/api/hrbranch.api"
import {
  useCategoriesQuery,
  useCreateJobPosting,
  useExperienceLevelsQuery,
  useJobPostingDetailQuery,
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
} from "../_components/job-posting-form"

const jobPostingListHref = "/hr/dang-tin-tuyen-dung"
const emptyCategories: JobPostingCategory[] = []
const emptyOptions: JobPostingOption[] = []

export default function CreateJobPostingPage() {
  return (
    <Suspense
      fallback={<div className="flex justify-center p-6">Đang tải...</div>}
    >
      <CreateJobPostingPageContent />
    </Suspense>
  )
}

function CreateJobPostingPageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const duplicateFromId = searchParams.get("duplicateFrom")
  const queryClient = useQueryClient()
  const [hydratedDuplicateId, setHydratedDuplicateId] = useState<
    string | null
  >(null)

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: defaultFormValues,
  })

  const categoriesQuery = useCategoriesQuery()
  const branchOptionsQuery = useGetBranchOption()
  const experienceLevelsQuery = useExperienceLevelsQuery()
  const duplicateSourceQuery = useJobPostingDetailQuery(
    duplicateFromId ?? "",
    Boolean(duplicateFromId)
  )
  const createMutation = useCreateJobPosting()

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
  const isDuplicateSourceLoading =
    Boolean(duplicateFromId) &&
    (duplicateSourceQuery.isLoading ||
      hydratedDuplicateId !== duplicateFromId)
  const isSubmitting = createMutation.isPending
  const hasNoBranch = branchOptionsQuery.error?.response?.status === 404
  const isFormDisabled =
    isOptionsLoading || isDuplicateSourceLoading || isSubmitting

  const duplicateSource = duplicateSourceQuery.data?.data

  useEffect(() => {
    if (
      !duplicateFromId ||
      !duplicateSource ||
      !areOptionsReady ||
      hydratedDuplicateId === duplicateFromId
    ) {
      return
    }

    // form.reset() notifies child Controller components, which React
    // disallows during another component's render — must run in an effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHydratedDuplicateId(duplicateFromId)
    form.reset(
      jobPostingToFormValues(
        duplicateSource,
        categories,
        branchOptions,
        experienceLevelOptions
      )
    )
  }, [
    duplicateFromId,
    duplicateSource,
    areOptionsReady,
    hydratedDuplicateId,
    form,
    categories,
    branchOptions,
    experienceLevelOptions,
  ])

  function onSubmit(values: FormValues) {
    form.clearErrors("root")

    createMutation.mutate(toJobPostingPayload(values), {
      onSuccess: (response) => {
        queryClient.invalidateQueries({ queryKey: ["jobPostings"] })
        toast.success(response.message || "Tạo tin tuyển dụng thành công")
        router.push(jobPostingListHref)
      },
      onError: (error) => {
        const message =
          error.response?.data.message || "Không thể tạo tin tuyển dụng"

        form.setError("root", { message })
        toast.error(message)
      },
    })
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
              <BreadcrumbPage>
                {duplicateFromId ? "Nhân bản tin tuyển dụng" : "Tạo tin mới"}
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      {hasNoBranch ? (
        <div className="flex flex-1 items-center justify-center p-4 md:p-6">
          <div className="flex max-w-md flex-col items-center gap-4 rounded-lg border border-dashed p-8 text-center">
            <div className="rounded-full bg-muted p-3">
              <Building2Icon className="size-6 text-muted-foreground" />
            </div>
            <div className="space-y-1">
              <h2 className="text-lg font-semibold">Chưa có chi nhánh nào</h2>
              <p className="text-sm text-muted-foreground">
                Bạn cần tạo ít nhất một chi nhánh trước khi đăng tin tuyển dụng.
              </p>
            </div>
            <Button asChild>
              <Link href="/hr/thong-tin-cong-ty/chi-nhanh">
                <PlusIcon />
                Tạo chi nhánh
              </Link>
            </Button>
          </div>
        </div>
      ) : !duplicateFromId || hydratedDuplicateId === duplicateFromId ? (
        <JobPostingForm
          mode="create"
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
        <div className="flex justify-center p-6">Đang nạp dữ liệu...</div>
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
