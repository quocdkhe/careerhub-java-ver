"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useQueryClient } from "@tanstack/react-query"
import { CheckCircle2Icon, FileTextIcon, Loader2Icon, UploadIcon } from "lucide-react"
import {
  useRef,
  type ChangeEvent,
  type ReactNode,
} from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import * as z from "zod"

import {
  useGetCompanyGeneral,
  useUpdateCompanyCover,
  useUpdateCompanyErc,
  useUpdateCompanyGeneral,
  useUpdateCompanyLogo,
} from "@/api/hrcompany.api"
import { useCurrentUser } from "@/hooks/use-current-user"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const COMPANY_GENERAL_QUERY_KEY = ["companyGeneral"]

const companyGeneralFormSchema = z.object({
  name: z.string().min(2, "Tên công ty phải có ít nhất 2 ký tự"),
  websiteUrl: z.string().url("Vui lòng nhập URL hợp lệ"),
  teamSize: z.string().min(1, "Vui lòng chọn quy mô đội ngũ"),
  country: z.string().min(1, "Vui lòng chọn quốc gia"),
  companyType: z.string().min(1, "Vui lòng chọn loại hình công ty"),
})

type CompanyGeneralFormValues = z.infer<typeof companyGeneralFormSchema>

const companySizes = [
  "1-100 nhân sự",
  "100 - 1000 nhân sự",
  "1000 - 5000 nhân sự",
  "5000+ nhân sự",
]

const companyTypes = [
  "IT Product",
  "IT Outsourcing",
  "IT Service and IT Consulting"
]

const countries = ["Việt Nam", "Singapore", "Thái Lan", "Nhật Bản", "Hoa Kỳ"]

const fallbackImages = {
  logo: "https://images.unsplash.com/photo-1560179707-f14e90ef3623?auto=format&fit=crop&w=800&q=80",
  cover:
    "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1600&q=80",
}

function toCompanyGeneralFormValues(
  companyGeneral: {
    name?: string
    websiteUrl?: string
    teamSize?: string
    country?: string
    companyType?: string
  } | null | undefined
): CompanyGeneralFormValues {
  return {
    name: companyGeneral?.name ?? "",
    websiteUrl: companyGeneral?.websiteUrl ?? "",
    teamSize: companyGeneral?.teamSize ?? "",
    country: companyGeneral?.country ?? "",
    companyType: companyGeneral?.companyType ?? "",
  }
}

function Section({
  children,
  title,
}: {
  children: ReactNode
  title: string
}) {
  return (
    <Card className="gap-5 py-6">
      <CardHeader className="px-5 pb-0 md:px-6">
        <CardTitle className="text-base font-semibold">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6 px-5 md:px-6">{children}</CardContent>
    </Card>
  )
}

function ImageUploadField({
  title,
  hint,
  imageSrc,
  imageAlt,
  className,
  disabled,
  isLoading,
  isUploading,
  onFileChange,
}: {
  title: string
  hint: string
  imageSrc: string
  imageAlt: string
  className?: string
  disabled?: boolean
  isLoading?: boolean
  isUploading?: boolean
  onFileChange: (file: File) => void
}) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const isDisabled = disabled || isLoading || isUploading

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const selectedFile = event.target.files?.[0]

    if (selectedFile) {
      onFileChange(selectedFile)
    }

    event.target.value = ""
  }

  return (
    <div className="space-y-2.5">
      <div className="space-y-1.5">
        <Label>{title}</Label>
        <p className="text-sm text-muted-foreground">{hint}</p>
      </div>
      <button
        type="button"
        aria-label={`Thay ${title.toLowerCase()}`}
        disabled={isDisabled}
        className={[
          "group relative flex min-h-44 w-full overflow-hidden rounded-lg border border-dashed border-border bg-background text-sm font-medium text-muted-foreground transition-colors hover:bg-muted/40 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none",
          "disabled:cursor-not-allowed disabled:opacity-70",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        onClick={() => fileInputRef.current?.click()}
      >
        {isLoading ? (
          <span className="absolute inset-0 flex items-center justify-center bg-muted/60">
            <Loader2Icon className="size-6 animate-spin" />
          </span>
        ) : (
          <>
            <span
              aria-label={imageAlt}
              role="img"
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${imageSrc})` }}
            />
            <span className="absolute inset-0 bg-background/10 transition-colors group-hover:bg-background/25" />
          </>
        )}
        <span className="relative m-auto flex items-center gap-2 rounded-md border bg-background/90 px-3 py-2 shadow-sm">
          {isLoading || isUploading ? (
            <Loader2Icon className="size-4 animate-spin" />
          ) : (
            <UploadIcon className="size-4" />
          )}
          {isLoading ? "Đang tải" : "Thay ảnh"}
        </span>
      </button>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        disabled={isDisabled}
        onChange={handleFileChange}
      />
    </div>
  )
}

function DocumentUploadField({
  title,
  hint,
  fileUrl,
  disabled,
  isUploading,
  readOnly,
  onFileChange,
}: {
  title: string
  hint: string
  fileUrl?: string
  disabled?: boolean
  isUploading?: boolean
  readOnly?: boolean
  onFileChange: (file: File) => void
}) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const isDisabled = disabled || isUploading

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const selectedFile = event.target.files?.[0]

    if (selectedFile) {
      onFileChange(selectedFile)
    }

    event.target.value = ""
  }

  return (
    <div className="space-y-2.5">
      <div className="space-y-1.5">
        <Label>{title}</Label>
        <p className="text-sm text-muted-foreground">{hint}</p>
      </div>
      <div className="flex items-center gap-3">
        {readOnly ? null : (
          <Button
            type="button"
            variant="outline"
            disabled={isDisabled}
            onClick={() => fileInputRef.current?.click()}
          >
            {isUploading ? (
              <Loader2Icon className="animate-spin" />
            ) : (
              <UploadIcon />
            )}
            {fileUrl ? "Tải lại tệp khác" : "Tải lên tệp"}
          </Button>
        )}
        {fileUrl ? (
          <a
            href={fileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
          >
            <FileTextIcon className="size-4" />
            Xem tệp đã tải lên
            <CheckCircle2Icon className="size-3.5 text-emerald-500" />
          </a>
        ) : (
          <span className="text-sm text-muted-foreground">Chưa tải lên</span>
        )}
      </div>
      {readOnly ? null : (
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.jpg,.jpeg,.png"
          className="hidden"
          disabled={isDisabled}
          onChange={handleFileChange}
        />
      )}
    </div>
  )
}

export function CompanyGeneralInformationForm() {
  const { data: companyGeneralResponse, isLoading } = useGetCompanyGeneral()
  const companyGeneral = companyGeneralResponse?.data

  if (isLoading) {
    return (
      <div className="flex w-full flex-1 flex-col gap-6 md:gap-7">
        <Section title="Thông tin chung">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2Icon className="size-4 animate-spin" />
            Đang tải thông tin công ty
          </div>
        </Section>
      </div>
    )
  }

  return (
    <CompanyGeneralInformationFields
      companyGeneral={companyGeneral}
      initialValues={toCompanyGeneralFormValues(companyGeneral)}
    />
  )
}

function CompanyGeneralInformationFields({
  companyGeneral,
  initialValues,
}: {
  companyGeneral: {
    logoUrl?: string
    coverUrl?: string
    ercFileUrl?: string
  } | null | undefined
  initialValues: CompanyGeneralFormValues
}) {
  const { user } = useCurrentUser()
  const isCompanyVerified = user?.isCompanyActive === true

  const queryClient = useQueryClient()
  const updateCompanyGeneral = useUpdateCompanyGeneral()
  const updateCompanyLogo = useUpdateCompanyLogo()
  const updateCompanyCover = useUpdateCompanyCover()
  const updateCompanyErc = useUpdateCompanyErc()
  const isTextFormLoading = updateCompanyGeneral.isPending
  const isUploadingLogo = updateCompanyLogo.isPending
  const isUploadingCover = updateCompanyCover.isPending
  const isUploadingErc = updateCompanyErc.isPending
  const isMediaLoading = isUploadingLogo || isUploadingCover
  const form = useForm<CompanyGeneralFormValues>({
    resolver: zodResolver(companyGeneralFormSchema),
    defaultValues: initialValues,
  })

  function handleSubmit(values: CompanyGeneralFormValues) {
    form.clearErrors("root")
    updateCompanyGeneral.mutate(
      {
        companyData: values,
      },
      {
        onSuccess: (response) => {
          toast.success(
            response.message || "Cập nhật thông tin công ty thành công"
          )
        },
        onError: (error) => {
          const message =
            error.response?.data.message ||
            "Không thể cập nhật thông tin công ty"

          form.setError("root", { message })
          toast.error(message)
        },
      }
    )
  }

  function handleReset() {
    form.reset(initialValues)
  }

  function handleLogoUpload(logoFile: File) {
    updateCompanyLogo.mutate(
      { logoFile },
      {
        onSuccess: (response) => {
          toast.success(response.message || "Cập nhật logo công ty thành công")
          void queryClient.invalidateQueries({
            queryKey: COMPANY_GENERAL_QUERY_KEY,
          })
        },
        onError: (error) => {
          toast.error(
            error.response?.data.message || "Không thể cập nhật logo công ty"
          )
        },
      }
    )
  }

  function handleErcUpload(ercFile: File) {
    updateCompanyErc.mutate(
      { ercFile },
      {
        onSuccess: (response) => {
          toast.success(
            response.message ||
              "Cập nhật giấy đăng kí chứng nhận doanh nghiệp thành công"
          )
          void queryClient.invalidateQueries({
            queryKey: COMPANY_GENERAL_QUERY_KEY,
          })
        },
        onError: (error) => {
          toast.error(
            error.response?.data.message ||
              "Không thể cập nhật giấy đăng kí chứng nhận doanh nghiệp"
          )
        },
      }
    )
  }

  function handleCoverUpload(coverFile: File) {
    updateCompanyCover.mutate(
      { coverFile },
      {
        onSuccess: (response) => {
          toast.success(response.message || "Cập nhật ảnh bìa thành công")
          void queryClient.invalidateQueries({
            queryKey: COMPANY_GENERAL_QUERY_KEY,
          })
        },
        onError: (error) => {
          toast.error(
            error.response?.data.message || "Không thể cập nhật ảnh bìa"
          )
        },
      }
    )
  }

  return (
    <Form {...form}>
      <form
        className="flex w-full flex-1 flex-col gap-6 md:gap-7"
        onSubmit={form.handleSubmit(handleSubmit)}
      >
        <Section title="Thông tin chung">
          <fieldset
            className="space-y-6 disabled:cursor-not-allowed disabled:opacity-70"
            disabled={isTextFormLoading}
          >
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel htmlFor="company-name">Tên công ty</FormLabel>
                  <FormControl>
                    <Input
                      id="company-name"
                      placeholder="VD: Acme Corporation"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid gap-5 md:grid-cols-2 md:gap-6">
              <FormField
                control={form.control}
                name="websiteUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel htmlFor="company-website">Website</FormLabel>
                    <FormControl>
                      <Input
                        id="company-website"
                        type="url"
                        placeholder="https://example.com"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="teamSize"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quy mô</FormLabel>
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                      disabled={isTextFormLoading}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Chọn quy mô" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {companySizes.map((size) => (
                          <SelectItem key={size} value={size}>
                            {size}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid gap-5 md:grid-cols-2 md:gap-6">
              <FormField
                control={form.control}
                name="country"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quốc gia</FormLabel>
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                      disabled={isTextFormLoading}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Chọn quốc gia" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {countries.map((item) => (
                          <SelectItem key={item} value={item}>
                            {item}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="companyType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Ngành nghề</FormLabel>
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                      disabled={isTextFormLoading}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Chọn ngành nghề" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {companyTypes.map((type) => (
                          <SelectItem key={type} value={type}>
                            {type}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {isCompanyVerified ? (
              <Alert className="border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/20 dark:text-emerald-400">
                <CheckCircle2Icon className="text-emerald-500" />
                <AlertTitle>Công ty đã được xác minh</AlertTitle>
                <AlertDescription className="text-emerald-700 dark:text-emerald-400/80">
                  Giấy đăng kí chứng nhận doanh nghiệp đã được Admin xét duyệt
                  và không thể thay đổi.
                </AlertDescription>
              </Alert>
            ) : null}

            <DocumentUploadField
              title="Giấy đăng kí chứng nhận doanh nghiệp"
              hint="Định dạng PDF hoặc ảnh. Hỗ trợ Admin xét duyệt hồ sơ công ty."
              fileUrl={companyGeneral?.ercFileUrl}
              disabled={isUploadingErc}
              isUploading={isUploadingErc}
              readOnly={isCompanyVerified}
              onFileChange={handleErcUpload}
            />

            {form.formState.errors.root?.message ? (
              <Card>
                <CardContent className="p-5 text-sm text-destructive">
                  {form.formState.errors.root.message}
                </CardContent>
              </Card>
            ) : null}
          </fieldset>
        </Section>

        <Section title="Hình ảnh công ty">
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-6">
            <ImageUploadField
              title="Logo công ty"
              hint="Khuyến nghị: 400x400px, PNG/JPG"
              imageSrc={companyGeneral?.logoUrl ?? fallbackImages.logo}
              imageAlt="Logo công ty"
              disabled={isMediaLoading}
              isUploading={isUploadingLogo}
              onFileChange={handleLogoUpload}
            />
            <ImageUploadField
              title="Ảnh bìa"
              hint="Khuyến nghị: 1200x400px, PNG/JPG"
              imageSrc={companyGeneral?.coverUrl ?? fallbackImages.cover}
              imageAlt="Ảnh bìa công ty"
              disabled={isMediaLoading}
              isUploading={isUploadingCover}
              onFileChange={handleCoverUpload}
            />
          </div>
        </Section>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="min-w-24"
            disabled={isTextFormLoading}
            onClick={handleReset}
          >
            Hủy
          </Button>
          <Button
            type="submit"
            size="lg"
            className="min-w-36"
            disabled={isTextFormLoading}
          >
            {isTextFormLoading ? (
              <Loader2Icon className="animate-spin" />
            ) : null}
            Lưu thay đổi
          </Button>
        </div>
      </form>
    </Form>
  )
}
