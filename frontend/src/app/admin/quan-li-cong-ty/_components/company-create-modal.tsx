"use client"

import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2Icon } from "lucide-react"
import { useForm } from "react-hook-form"

import {
  CompanyRegisterFormFields,
  companyRegisterDefaultValues,
  companyRegisterSchema,
  type CompanyRegisterFormValues,
} from "@/components/company/company-register-form"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Form } from "@/components/ui/form"

interface CompanyCreateModalProps {
  open: boolean
  isSubmitting?: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (
    values: CompanyRegisterFormValues,
    form: ReturnType<typeof useForm<CompanyRegisterFormValues>>
  ) => void
}

export function CompanyCreateModal({
  open,
  isSubmitting = false,
  onOpenChange,
  onSubmit,
}: CompanyCreateModalProps) {
  const form = useForm<CompanyRegisterFormValues>({
    resolver: zodResolver(companyRegisterSchema),
    defaultValues: companyRegisterDefaultValues,
  })

  React.useEffect(() => {
    if (open) {
      form.reset(companyRegisterDefaultValues)
    }
  }, [form, open])

  const handleSubmit = (values: CompanyRegisterFormValues) => {
    onSubmit(values, form)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90vh] flex-col overflow-hidden sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl">Thêm công ty</DialogTitle>
          <DialogDescription>
            Tạo công ty và tài khoản HR. Công ty được duyệt ngay, không cần xét
            duyệt lại.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form
            className="flex min-h-0 flex-1 flex-col gap-6"
            onSubmit={form.handleSubmit(handleSubmit)}
          >
            <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto pr-1">
              <fieldset
                className="flex flex-col gap-6 disabled:cursor-not-allowed disabled:opacity-70"
                disabled={isSubmitting}
              >
                <CompanyRegisterFormFields
                  form={form}
                  isSubmitting={isSubmitting}
                />
              </fieldset>

              {form.formState.errors.root?.message ? (
                <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                  {form.formState.errors.root.message}
                </p>
              ) : null}
            </div>

            <div className="flex justify-end gap-3 border-t pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isSubmitting}
              >
                Hủy
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2Icon className="animate-spin" />
                    Đang tạo...
                  </>
                ) : (
                  "Thêm công ty"
                )}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
