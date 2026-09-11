"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2Icon } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import * as z from "zod";

import { useForgotPassword } from "@/api/auth.api";
import { Button } from "@/components/ui/button";
import {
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
import { Input } from "@/components/ui/input";

const forgotSchema = z.object({
  email: z.email("Vui lòng nhập địa chỉ email hợp lệ"),
});

type ForgotValues = z.infer<typeof forgotSchema>;

/**
 * Forgot-password view rendered inside the login modal.
 * Kept as its own component so React mounts/unmounts it cleanly when the modal
 * switches between login and forgot mode (otherwise the form inputs get reused
 * and stay bound to the login form's controller).
 */
export function ForgotPasswordForm({ onBack }: { onBack: () => void }) {
  const forgotMutation = useForgotPassword();

  const form = useForm<ForgotValues>({
    resolver: zodResolver(forgotSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = (values: ForgotValues) => {
    form.clearErrors("root");
    forgotMutation.mutate(values, {
      onSuccess: (res) => {
        toast.success(
          res.message ||
            "Nếu email tồn tại, liên kết đặt lại mật khẩu đã được gửi.",
        );
        onBack();
      },
      onError: (error) => {
        const message =
          error.response?.data.message ||
          "Gửi yêu cầu thất bại. Vui lòng thử lại.";

        form.setError("root", { message });
        toast.error(message);
      },
    });
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle className="text-2xl">Quên mật khẩu</DialogTitle>
        <DialogDescription>
          Nhập email của bạn, chúng tôi sẽ gửi liên kết đặt lại mật khẩu.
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

          <Button
            type="submit"
            className="w-full"
            disabled={forgotMutation.isPending}
          >
            {forgotMutation.isPending ? (
              <>
                <Loader2Icon className="animate-spin" />
                Đang gửi...
              </>
            ) : (
              "Gửi liên kết đặt lại"
            )}
          </Button>

          {form.formState.errors.root?.message ? (
            <p className="text-center text-sm text-destructive">
              {form.formState.errors.root.message}
            </p>
          ) : null}
        </form>
      </Form>

      <p className="text-center text-sm text-muted-foreground">
        <button
          type="button"
          className="font-medium text-primary hover:underline"
          onClick={onBack}
        >
          Quay lại đăng nhập
        </button>
      </p>
    </>
  );
}
