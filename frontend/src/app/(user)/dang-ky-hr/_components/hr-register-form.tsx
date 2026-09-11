"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import {
  CheckCircle2Icon,
  Loader2Icon,
  SparklesIcon,
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

import { useRegisterHrCompanyMutation } from "@/api/hrregister.api"
import {
  CompanyRegisterFormFields,
  companyRegisterDefaultValues,
  companyRegisterSchema,
  toRegisterHrCompanyRequest,
  type CompanyRegisterFormValues,
} from "@/components/company/company-register-form"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Form } from "@/components/ui/form"

const formBenefits = [
  "Sàng lọc và chấm điểm CV tự động bằng AI",
  "Bảng xếp hạng ứng viên theo 5 tiêu chí có trọng số",
  'Đánh giá "Mức độ phù hợp" cho từng hồ sơ',
  "Quản lý tin tuyển dụng tập trung",
]

export function HrRegisterForm() {
  const router = useRouter()
  const registerMutation = useRegisterHrCompanyMutation()

  const form = useForm<CompanyRegisterFormValues>({
    resolver: zodResolver(companyRegisterSchema),
    defaultValues: companyRegisterDefaultValues,
  })

  function handleReset() {
    form.reset(companyRegisterDefaultValues)
  }

  function handleSubmit(values: CompanyRegisterFormValues) {
    form.clearErrors("root")
    registerMutation.mutate(
      toRegisterHrCompanyRequest(values),
      {
        onSuccess: (response) => {
          toast.success(
            response.message ||
              "Gửi yêu cầu đăng ký thành công. Vui lòng chờ xét duyệt từ Admin."
          )
          form.reset(companyRegisterDefaultValues)
          router.push("/")
        },
        onError: (error) => {
          const message =
            error.response?.data.message ||
            "Gửi yêu cầu đăng ký thất bại. Vui lòng thử lại."

          form.setError("root", { message })
          toast.error(message)
        },
      }
    )
  }

  const isSubmitting = registerMutation.isPending

  return (
    <div className="py-10 lg:py-14">
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)] lg:gap-12 xl:gap-16">
        <aside className="space-y-6 lg:sticky lg:top-20">
          <div className="space-y-1.5">
            <h1 className="text-2xl font-bold tracking-tight">
              Đăng ký tài khoản HR
            </h1>
            <p className="text-muted-foreground">
              Điền thông tin để gửi yêu cầu đăng ký. Quản trị viên sẽ xét
              duyệt và kích hoạt tài khoản cho bạn.
            </p>
          </div>

          <Card className="gap-4 border-primary/20 bg-primary/5 py-5">
            <CardHeader className="flex-row items-center gap-2 px-5 pb-0">
              <SparklesIcon className="size-4.5 text-primary" />
              <CardTitle className="text-base font-semibold">
                Bạn sẽ nhận được
              </CardTitle>
            </CardHeader>
            <CardContent className="px-5">
              <ul className="space-y-2.5">
                {formBenefits.map((benefit) => (
                  <li key={benefit} className="flex items-start gap-2.5">
                    <CheckCircle2Icon className="mt-0.5 size-4 shrink-0 text-primary" />
                    <span className="text-sm text-muted-foreground">
                      {benefit}
                    </span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <p className="text-sm text-muted-foreground">
            Cần hỗ trợ? Liên hệ{" "}
            <a
              href="mailto:support@jobhunter.vn"
              className="font-medium text-primary hover:underline"
            >
              support@jobhunter.vn
            </a>
          </p>
        </aside>

        <div className="min-w-0">
          <Form {...form}>
        <form
          className="flex flex-col gap-6 md:gap-7"
          onSubmit={form.handleSubmit(handleSubmit)}
        >
          <fieldset
            className="flex flex-col gap-6 disabled:cursor-not-allowed disabled:opacity-70 md:gap-7"
            disabled={isSubmitting}
          >
            <CompanyRegisterFormFields form={form} isSubmitting={isSubmitting} />

            {form.formState.errors.root?.message ? (
              <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {form.formState.errors.root.message}
              </p>
            ) : null}

            <div className="flex flex-col-reverse items-center justify-between gap-3 sm:flex-row">
              <p className="text-sm text-muted-foreground">
                Đã có tài khoản?{" "}
                <Link
                  href="/"
                  className="font-medium text-primary hover:underline"
                >
                  Về trang chủ
                </Link>
              </p>

              <div className="flex w-full flex-col-reverse gap-3 sm:w-auto sm:flex-row">
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  className="min-w-24"
                  onClick={handleReset}
                >
                  Xóa form
                </Button>
                <Button
                  type="submit"
                  size="lg"
                  className="min-w-44"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <Loader2Icon className="animate-spin" />
                  ) : null}
                  Gửi yêu cầu đăng ký
                </Button>
              </div>
            </div>
          </fieldset>
        </form>
          </Form>
        </div>
      </div>
    </div>
  )
}
