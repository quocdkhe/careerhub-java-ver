"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useGoogleLogin } from "@react-oauth/google";
import { Loader2Icon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import * as z from "zod";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { GoogleIcon } from "@/components/auth/google-icon";
import { Input } from "@/components/ui/input";
import { useGoogleLoginMutation, useLogin } from "@/api/auth.api";
import { fetchCurrentUser } from "@/store/auth.slice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { closeModal, openRegisterModal } from "@/store/modal.slice";

const formSchema = z.object({
  email: z.email("Vui lòng nhập địa chỉ email hợp lệ"),
  password: z.string().min(6, "Mật khẩu phải có ít nhất 6 ký tự"),
});

type FormValues = z.infer<typeof formSchema>;

type Mode = "login" | "forgot";

function getRoleRedirectUrl(role: string | null | undefined) {
  if (role === "Admin") return "/admin";
  if (role === "HR") return "/hr";
  return null;
}

function LoginView({ onForgot }: { onForgot: () => void }) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const loginMutation = useLogin();
  const googleLoginMutation = useGoogleLoginMutation();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { email: "", password: "" },
  });

  const handleAuthenticated = async (successMessage: string) => {
    try {
      const user = await dispatch(fetchCurrentUser()).unwrap();
      dispatch(closeModal());
      form.reset();
      toast.success(successMessage);

      const redirectUrl = getRoleRedirectUrl(user?.role);
      if (redirectUrl) {
        router.push(redirectUrl);
      }
    } catch {
      const message =
        "Đăng nhập thành công nhưng không thể tải thông tin tài khoản.";

      form.setError("root", { message });
      toast.error(message);
    }
  };

  const onSubmit = (values: FormValues) => {
    loginMutation.mutate(values, {
      onSuccess: () => handleAuthenticated("Đăng nhập thành công"),
      onError: (error) => {
        const message =
          error.response?.data.message ||
          "Đăng nhập thất bại. Vui lòng thử lại.";

        form.setError("root", { message });
        toast.error(message);
      },
    });
  };

  const googleLogin = useGoogleLogin({
    onSuccess: (tokenResponse) => {
      googleLoginMutation.mutate(
        { access_token: tokenResponse.access_token },
        {
          onSuccess: () => handleAuthenticated("Đăng nhập Google thành công"),
          onError: (error) => {
            const message =
              error.response?.data.message ||
              "Đăng nhập Google thất bại. Vui lòng thử lại.";

            form.setError("root", { message });
            toast.error(message);
          },
        },
      );
    },
    onError: () => {
      const message = "Đăng nhập Google thất bại. Vui lòng thử lại.";
      form.setError("root", { message });
      toast.error(message);
    },
    onNonOAuthError: () => {
      const message = "Đăng nhập Google thất bại. Vui lòng thử lại.";
      form.setError("root", { message });
      toast.error(message);
    },
  });

  return (
    <>
      <DialogHeader>
        <DialogTitle className="text-2xl">Chào mừng trở lại</DialogTitle>
        <DialogDescription>
          Đăng nhập vào tài khoản của bạn để tiếp tục
        </DialogDescription>
      </DialogHeader>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input
                    type="email"
                    placeholder="ten@example.com"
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
            name="password"
            render={({ field }) => (
              <FormItem>
                <div className="flex items-center justify-between">
                  <FormLabel>Mật khẩu</FormLabel>
                  <button
                    type="button"
                    className="text-sm font-medium text-primary hover:underline"
                    onClick={onForgot}
                  >
                    Quên mật khẩu?
                  </button>
                </div>
                <FormControl>
                  <Input
                    type="password"
                    placeholder="Nhập mật khẩu của bạn"
                    autoComplete="current-password"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button
            type="submit"
            className="w-full"
            disabled={loginMutation.isPending}
          >
            {loginMutation.isPending ? (
              <>
                <Loader2Icon className="animate-spin" />
                Đang đăng nhập...
              </>
            ) : (
              "Đăng nhập"
            )}
          </Button>

          {form.formState.errors.root?.message ? (
            <p className="text-center text-sm text-destructive">
              {form.formState.errors.root.message}
            </p>
          ) : null}

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-popover px-2 text-muted-foreground">
                Hoặc tiếp tục với
              </span>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            className="w-full"
            disabled={loginMutation.isPending || googleLoginMutation.isPending}
            onClick={() => googleLogin()}
          >
            {googleLoginMutation.isPending ? (
              <Loader2Icon className="animate-spin" />
            ) : (
              <GoogleIcon />
            )}
            {googleLoginMutation.isPending
              ? "Đang đăng nhập..."
              : "Đăng nhập với Google"}
          </Button>
        </form>
      </Form>

      <p className="text-center text-sm text-muted-foreground">
        Chưa có tài khoản?{" "}
        <button
          type="button"
          className="font-medium text-primary hover:underline"
          onClick={() => dispatch(openRegisterModal())}
        >
          Đăng ký
        </button>
      </p>
    </>
  );
}

export function LoginModal() {
  const dispatch = useAppDispatch();
  const openModal = useAppSelector((state) => state.modal.openModal);
  const [mode, setMode] = useState<Mode>("login");

  return (
    <Dialog
      open={openModal === "login"}
      onOpenChange={(open) => {
        if (!open) {
          dispatch(closeModal());
          setMode("login");
        }
      }}
    >
      <DialogContent className="sm:max-w-md">
        {mode === "forgot" ? (
          <ForgotPasswordForm onBack={() => setMode("login")} />
        ) : (
          <LoginView onForgot={() => setMode("forgot")} />
        )}
      </DialogContent>
    </Dialog>
  );
}
