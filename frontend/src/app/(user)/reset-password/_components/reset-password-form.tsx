"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2Icon } from "lucide-react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import * as z from "zod"

import { useResetPassword } from "@/api/auth.api"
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
import { useAppDispatch } from "@/store/hooks"
import { openLoginModal } from "@/store/modal.slice"

const formSchema = z
  .object({
    newPassword: z.string().min(6, "Mật khẩu phải có ít nhất 6 ký tự"),
    confirmPassword: z.string().min(6, "Vui lòng xác nhận mật khẩu"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Mật khẩu không khớp",
    path: ["confirmPassword"],
  })

type FormValues = z.infer<typeof formSchema>

export function ResetPasswordForm() {
  const token = useSearchParams().get("token") ?? ""
  const router = useRouter()
  const dispatch = useAppDispatch()
  const resetMutation = useResetPassword()

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { newPassword: "", confirmPassword: "" },
  })

  if (!token) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="text-xl">Liên kết không hợp lệ</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn. Vui lòng
            thực hiện lại yêu cầu quên mật khẩu.
          </p>
          <Button asChild className="w-full">
            <Link href="/">Về trang chủ</Link>
          </Button>
        </CardContent>
      </Card>
    )
  }

  const onSubmit = (values: FormValues) => {
    form.clearErrors("root")
    resetMutation.mutate(
      { token, newPassword: values.newPassword },
      {
        onSuccess: (res) => {
          toast.success(
            res.message || "Đặt lại mật khẩu thành công. Vui lòng đăng nhập.",
          )
          form.reset()
          router.push("/")
          dispatch(openLoginModal())
        },
        onError: (error) => {
          const message =
            error.response?.data.message ||
            "Đặt lại mật khẩu thất bại. Liên kết có thể đã hết hạn."
          form.setError("root", { message })
          toast.error(message)
        },
      },
    )
  }

  const isSubmitting = resetMutation.isPending

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-xl">Đặt lại mật khẩu</CardTitle>
        <p className="text-sm text-muted-foreground">
          Nhập mật khẩu mới cho tài khoản của bạn.
        </p>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="newPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Mật khẩu mới</FormLabel>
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
                  <FormLabel>Xác nhận mật khẩu</FormLabel>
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

            {form.formState.errors.root?.message ? (
              <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {form.formState.errors.root.message}
              </p>
            ) : null}

            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? <Loader2Icon className="animate-spin" /> : null}
              Đặt lại mật khẩu
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}
