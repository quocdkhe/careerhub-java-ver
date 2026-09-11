"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2Icon } from "lucide-react"
import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import * as z from "zod"

import { useUpdateUserMutation } from "@/api/user.api"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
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
import { useCurrentUser } from "@/hooks/use-current-user"
import { setUser } from "@/store/auth.slice"
import { useAppDispatch } from "@/store/hooks"
import { useQueryClient } from "@tanstack/react-query"

const formSchema = z
  .object({
    fullName: z.string().min(2, "Họ và tên phải có ít nhất 2 ký tự"),
    email: z.email("Vui lòng nhập địa chỉ email hợp lệ"),
    phoneNumber: z.string().min(10, "Số điện thoại phải có ít nhất 10 ký tự"),
    password: z.string(),
    confirmPassword: z.string(),
  })
  .superRefine((data, ctx) => {
    const shouldValidatePassword =
      data.password.length > 0 || data.confirmPassword.length > 0

    if (!shouldValidatePassword) {
      return
    }

    if (data.password.length < 6) {
      ctx.addIssue({
        code: "custom",
        message: "Mật khẩu phải có ít nhất 6 ký tự",
        path: ["password"],
      })
    }

    if (data.confirmPassword.length < 6) {
      ctx.addIssue({
        code: "custom",
        message: "Vui lòng xác nhận mật khẩu",
        path: ["confirmPassword"],
      })
    }

    if (data.password !== data.confirmPassword) {
      ctx.addIssue({
        code: "custom",
        message: "Mật khẩu không khớp",
        path: ["confirmPassword"],
      })
    }
  })

type FormValues = z.infer<typeof formSchema>

export function UserInformationForm() {
  const { user } = useCurrentUser()
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  const updateUserMutation = useUpdateUserMutation()

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phoneNumber: "",
      password: "",
      confirmPassword: "",
    },
  })

  useEffect(() => {
    if (!user) {
      return
    }

    form.reset({
      fullName: user.name,
      email: user.email,
      phoneNumber: user.phone ?? "",
      password: "",
      confirmPassword: "",
    })
  }, [form, user])

  const onSubmit = (values: FormValues) => {
    form.clearErrors("root")

    updateUserMutation.mutate(
      {
        name: values.fullName,
        phone: values.phoneNumber,
        password: values.password,
      },
      {
        onSuccess: (response) => {
          if (user) {
            dispatch(
              setUser({
                ...user,
                name: values.fullName,
                phone: values.phoneNumber,
              })
            )
          }

          queryClient.invalidateQueries({ queryKey: ["currentUser"] })
          queryClient.invalidateQueries({ queryKey: ["users"] })
          form.reset({
            ...values,
            password: "",
            confirmPassword: "",
          })
          toast.success(response.message || "Cập nhật tài khoản thành công")
        },
        onError: (error) => {
          const message =
            error.response?.data.message ||
            "Không thể cập nhật tài khoản. Vui lòng thử lại."

          form.setError("root", {
            message,
          })
          toast.error(message)
        },
      }
    )
  }

  return (
    <Card className="w-full border-border/60 shadow-sm">
      <CardContent className="p-6 md:p-8">
        <div className="mb-6">
          <CardTitle className="text-lg font-semibold">
            Thông tin cá nhân
          </CardTitle>

          <CardDescription className="mt-2">
            Quản lý thông tin cá nhân và bảo mật tài khoản.
          </CardDescription>
        </div>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-6"
          >
            {/* Personal Info */}
            <div className="space-y-5">
              <FormField
                control={form.control}
                name="fullName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Họ và tên</FormLabel>

                    <FormControl>
                      <Input
                        type="text"
                        placeholder="Nhập họ và tên"
                        autoComplete="name"
                        className="h-11"
                        {...field}
                      />
                    </FormControl>

                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>

                    <FormControl>
                      <Input
                        type="email"
                        autoComplete="email"
                        disabled
                        className="h-11 opacity-80"
                        {...field}
                      />
                    </FormControl>

                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="phoneNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Số điện thoại</FormLabel>

                    <FormControl>
                      <Input
                        type="tel"
                        placeholder="Nhập số điện thoại"
                        autoComplete="tel"
                        className="h-11"
                        {...field}
                      />
                    </FormControl>

                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Password Section */}
            <div className="rounded-xl border p-5">
              <div className="mb-5">
                <h2 className="text-base font-semibold">
                  Đổi mật khẩu
                </h2>

                <p className="mt-1 text-sm text-muted-foreground">
                  Để trống nếu bạn không muốn thay đổi mật khẩu.
                </p>
              </div>

              <div className="space-y-5">
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Mật khẩu mới</FormLabel>

                      <FormControl>
                        <Input
                          type="password"
                          placeholder="Nhập mật khẩu mới"
                          autoComplete="new-password"
                          className="h-11"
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
                        Xác nhận mật khẩu mới
                      </FormLabel>

                      <FormControl>
                        <Input
                          type="password"
                          placeholder="Nhập lại mật khẩu mới"
                          autoComplete="new-password"
                          className="h-11"
                          {...field}
                        />
                      </FormControl>

                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Root Error */}
            {form.formState.errors.root?.message ? (
              <p className="text-sm text-destructive">
                {form.formState.errors.root.message}
              </p>
            ) : null}

            {/* Submit */}
            <div className="flex justify-end">
              <Button
                type="submit"
                size="lg"
                className="min-w-40"
                disabled={updateUserMutation.isPending}
              >
                {updateUserMutation.isPending ? (
                  <>
                    <Loader2Icon className="animate-spin" />
                    Đang lưu...
                  </>
                ) : (
                  "Lưu thay đổi"
                )}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}
