"use client"

import {
  Building2Icon,
  CheckCircle2Icon,
  FileTextIcon,
  Loader2Icon,
  MessageSquareTextIcon,
  UploadIcon,
  UserIcon,
} from "lucide-react"
import { type ReactNode, useRef } from "react"
import { type UseFormReturn } from "react-hook-form"
import { toast } from "sonner"
import * as z from "zod"

import { useUploadErcFileMutation } from "@/api/hrregister.api"
import { HtmlInput } from "@/components/hr/html-input"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { RegisterHrCompanyRequest } from "@/types/company"

const requiredMessage = "Vui lòng nhập thông tin này"

export const teamSizes = [
  "1-100 nhân sự",
  "100 - 1000 nhân sự",
  "1000 - 5000 nhân sự",
  "5000+ nhân sự",
]

export const companyTypes = [
  "Công nghệ thông tin",
  "Tài chính - ngân hàng",
  "Giáo dục",
  "Y tế",
  "Sản xuất",
]

export const countries = [
  "Việt Nam",
  "Singapore",
  "Thái Lan",
  "Nhật Bản",
  "Hoa Kỳ",
]

export const companyRegisterSchema = z
  .object({
    hrName: z.string().trim().min(2, "Họ và tên phải có ít nhất 2 ký tự"),
    email: z
      .string()
      .trim()
      .min(1, requiredMessage)
      .pipe(z.email("Vui lòng nhập địa chỉ email hợp lệ")),
    phone: z
      .string()
      .trim()
      .min(1, requiredMessage)
      .regex(/^\d+$/, "Số điện thoại chỉ được chứa chữ số")
      .min(9, "Số điện thoại phải có ít nhất 9 chữ số")
      .max(11, "Số điện thoại không được vượt quá 11 chữ số"),
    password: z.string().min(6, "Mật khẩu phải có ít nhất 6 ký tự"),
    confirmPassword: z.string().min(6, "Vui lòng xác nhận mật khẩu"),
    companyName: z.string().trim().min(2, "Tên công ty phải có ít nhất 2 ký tự"),
    websiteUrl: z
      .string()
      .trim()
      .optional()
      .refine((value) => !value || /^https?:\/\/.+\..+/.test(value), {
        message: "Website phải là một URL hợp lệ (VD: https://company.com)",
      }),
    taxCode: z
      .string()
      .trim()
      .optional()
      .refine((value) => !value || /^\d{10}(\d{3})?$/.test(value), {
        message: "Mã số thuế phải gồm 10 hoặc 13 chữ số",
      }),
    teamSize: z.string().min(1, requiredMessage),
    country: z.string().min(1, requiredMessage),
    companyType: z.string().min(1, requiredMessage),
    overview: z.string().optional(),
    ercFileUrl: z.string().optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Mật khẩu không khớp",
    path: ["confirmPassword"],
  })

export type CompanyRegisterFormValues = z.infer<typeof companyRegisterSchema>

export const companyRegisterDefaultValues: CompanyRegisterFormValues = {
  hrName: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: "",
  companyName: "",
  websiteUrl: "",
  taxCode: "",
  teamSize: "",
  country: "",
  companyType: "",
  overview: "",
  ercFileUrl: "",
}

/** Maps form values to the API payload (drops confirmPassword). */
export function toRegisterHrCompanyRequest(
  values: CompanyRegisterFormValues
): RegisterHrCompanyRequest {
  return {
    hrName: values.hrName,
    email: values.email,
    phone: values.phone,
    password: values.password,
    companyName: values.companyName,
    websiteUrl: values.websiteUrl,
    taxCode: values.taxCode,
    country: values.country,
    companyType: values.companyType,
    teamSize: values.teamSize,
    overview: values.overview,
    ercFileUrl: values.ercFileUrl,
  }
}

function Section({
  children,
  icon: Icon,
  title,
  description,
}: {
  children: ReactNode
  icon: React.ComponentType<{ className?: string }>
  title: string
  description: string
}) {
  return (
    <Card className="gap-5 py-6">
      <CardHeader className="flex-row items-start gap-3 px-5 pb-0 md:px-6">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground">
          <Icon className="size-4.5" />
        </div>
        <div className="space-y-1">
          <CardTitle className="text-base font-semibold">{title}</CardTitle>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
      </CardHeader>
      <CardContent className="space-y-6 px-5 md:px-6">{children}</CardContent>
    </Card>
  )
}

interface CompanyRegisterFormFieldsProps {
  form: UseFormReturn<CompanyRegisterFormValues>
  isSubmitting?: boolean
}

/**
 * Reusable set of fields for registering a company + HR account.
 * The consumer owns the `useForm` instance and the surrounding
 * `<Form>` / `<form>` / submit controls.
 */
export function CompanyRegisterFormFields({
  form,
  isSubmitting = false,
}: CompanyRegisterFormFieldsProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const uploadErcMutation = useUploadErcFileMutation()

  const ercFileUrl = form.watch("ercFileUrl")

  function handleErcFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file) return

    uploadErcMutation.mutate(file, {
      onSuccess: (response) => {
        form.setValue("ercFileUrl", response.data ?? "")
        toast.success("Tải lên giấy ĐKKD thành công")
      },
      onError: () => {
        toast.error("Tải lên giấy ĐKKD thất bại. Vui lòng thử lại.")
      },
    })
  }

  return (
    <>
      <Section
        icon={UserIcon}
        title="Thông tin cá nhân"
        description="Thông tin tài khoản của người phụ trách tuyển dụng."
      >
        <FormField
          control={form.control}
          name="hrName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                Họ và tên <span className="text-destructive">*</span>
              </FormLabel>
              <FormControl>
                <Input placeholder="Nguyễn Văn A" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid gap-5 md:grid-cols-2 md:gap-6">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Email <span className="text-destructive">*</span>
                </FormLabel>
                <FormControl>
                  <Input
                    type="email"
                    placeholder="example@company.com"
                    autoComplete="email"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Số điện thoại <span className="text-destructive">*</span>
                </FormLabel>
                <FormControl>
                  <Input
                    type="tel"
                    placeholder="0901 234 567"
                    autoComplete="tel"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid gap-5 md:grid-cols-2 md:gap-6">
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Mật khẩu <span className="text-destructive">*</span>
                </FormLabel>
                <FormControl>
                  <Input
                    type="password"
                    autoComplete="new-password"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="confirmPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Xác nhận mật khẩu <span className="text-destructive">*</span>
                </FormLabel>
                <FormControl>
                  <Input
                    type="password"
                    autoComplete="new-password"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      </Section>

      <Section
        icon={Building2Icon}
        title="Thông tin công ty"
        description="Thông tin cơ bản về công ty bạn đại diện."
      >
        <FormField
          control={form.control}
          name="companyName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                Tên công ty <span className="text-destructive">*</span>
              </FormLabel>
              <FormControl>
                <Input placeholder="VD: Acme Technology JSC" {...field} />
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
                <FormLabel>Website</FormLabel>
                <FormControl>
                  <Input
                    type="url"
                    placeholder="https://company.com"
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
                <FormLabel>
                  Quy mô nhân sự <span className="text-destructive">*</span>
                </FormLabel>
                <Select
                  value={field.value}
                  onValueChange={field.onChange}
                  disabled={isSubmitting}
                >
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Chọn quy mô" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {teamSizes.map((size) => (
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
            name="taxCode"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Mã số thuế</FormLabel>
                <FormControl>
                  <Input placeholder="VD: 0312345678" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="country"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Quốc gia <span className="text-destructive">*</span>
                </FormLabel>
                <Select
                  value={field.value}
                  onValueChange={field.onChange}
                  disabled={isSubmitting}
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
        </div>

        <FormField
          control={form.control}
          name="companyType"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                Ngành nghề <span className="text-destructive">*</span>
              </FormLabel>
              <Select
                value={field.value}
                onValueChange={field.onChange}
                disabled={isSubmitting}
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

        <FormField
          control={form.control}
          name="ercFileUrl"
          render={() => (
            <FormItem>
              <FormLabel>Giấy đăng kí chứng nhận doanh nghiệp</FormLabel>
              <FormControl>
                <div className="flex items-center gap-3">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    className="hidden"
                    disabled={isSubmitting || uploadErcMutation.isPending}
                    onChange={handleErcFileChange}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    disabled={isSubmitting || uploadErcMutation.isPending}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    {uploadErcMutation.isPending ? (
                      <Loader2Icon className="animate-spin" />
                    ) : (
                      <UploadIcon />
                    )}
                    {ercFileUrl ? "Tải lại tệp khác" : "Tải lên tệp"}
                  </Button>
                  {ercFileUrl ? (
                    <a
                      href={ercFileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                    >
                      <FileTextIcon className="size-4" />
                      Xem tệp đã tải lên
                      <CheckCircle2Icon className="size-3.5 text-emerald-500" />
                    </a>
                  ) : null}
                </div>
              </FormControl>
              <p className="text-xs text-muted-foreground">
                Định dạng PDF hoặc ảnh. Giúp Admin xét duyệt hồ sơ nhanh hơn.
              </p>
              <FormMessage />
            </FormItem>
          )}
        />
      </Section>

      <Section
        icon={MessageSquareTextIcon}
        title="Giới thiệu chung về công ty"
        description="Mô tả nhu cầu tuyển dụng hoặc lý do đăng ký để được xét duyệt nhanh hơn."
      >
        <FormField
          control={form.control}
          name="overview"
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <HtmlInput
                  value={field.value}
                  disabled={isSubmitting}
                  onBlur={field.onBlur}
                  onValueChange={field.onChange}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </Section>
    </>
  )
}
