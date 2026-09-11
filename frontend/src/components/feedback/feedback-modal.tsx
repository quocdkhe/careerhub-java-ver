"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { AngryIcon, FrownIcon, LaughIcon, Loader2Icon, MehIcon, SmileIcon } from "lucide-react"
import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import * as z from "zod"

import { useCreateFeedbackMutation } from "@/api/feedback.api"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { useCurrentUser } from "@/hooks/use-current-user"
import { cn } from "@/lib/utils"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { closeModal } from "@/store/modal.slice"
import {
  FeedbackSatisfaction,
  FeedbackTopic,
  feedbackSatisfactionLabels,
  feedbackSatisfactions,
  feedbackTopicLabels,
  feedbackTopics,
} from "@/types/feedback"

const formSchema = z.object({
  topic: z.string().min(1, "Vui lòng chọn chủ đề góp ý."),
  description: z
    .string()
    .trim()
    .min(10, "Vui lòng mô tả góp ý chi tiết hơn (tối thiểu 10 ký tự)."),
  phone: z.string().trim().optional(),
  email: z
    .string()
    .trim()
    .optional()
    .refine((value) => !value || z.email().safeParse(value).success, {
      message: "Email không hợp lệ.",
    }),
  satisfaction: z.string().optional(),
})

type FormValues = z.infer<typeof formSchema>

const satisfactionIcons: Record<FeedbackSatisfaction, typeof AngryIcon> = {
  VeryBad: AngryIcon,
  Bad: FrownIcon,
  Neutral: MehIcon,
  Good: SmileIcon,
  Excellent: LaughIcon,
}

const defaultValues: FormValues = {
  topic: feedbackTopics[0],
  description: "",
  phone: "",
  email: "",
  satisfaction: undefined,
}

export function FeedbackModalRoot() {
  const dispatch = useAppDispatch()
  const { openModal } = useAppSelector((state) => state.modal)
  const { user } = useCurrentUser()
  const isOpen = openModal === "feedback"
  const createFeedbackMutation = useCreateFeedbackMutation()

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues,
  })

  useEffect(() => {
    if (!isOpen) {
      return
    }

    form.reset({
      ...defaultValues,
      phone: user?.phone ?? "",
      email: user?.email ?? "",
    })
  }, [form, isOpen, user?.email, user?.phone])

  function closeFeedbackModal() {
    dispatch(closeModal())
  }

  function handleSubmitFeedback(values: FormValues) {
    createFeedbackMutation.mutate(
      {
        topic: values.topic as FeedbackTopic,
        description: values.description.trim(),
        phone: values.phone?.trim() || null,
        email: values.email?.trim() || null,
        satisfaction: (values.satisfaction as FeedbackSatisfaction) || null,
      },
      {
        onSuccess: (response) => {
          toast.success(response.message || "Gửi phản hồi thành công")
          closeFeedbackModal()
        },
        onError: (error) => {
          const message =
            error.response?.data?.message ||
            "Không thể gửi phản hồi. Vui lòng thử lại."
          toast.error(message)
        },
      }
    )
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && closeFeedbackModal()}>
      <DialogContent className="max-h-[calc(100svh-2rem)] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Góp ý sản phẩm</DialogTitle>
          <DialogDescription>
            Phản hồi của bạn rất quan trọng, CareerHub mong nhận được nhiều góp ý
            từ bạn để cải thiện sản phẩm tốt hơn.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form
            className="space-y-5"
            onSubmit={form.handleSubmit(handleSubmitFeedback)}
          >
            <FormField
              control={form.control}
              name="topic"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Chủ đề cần góp ý <span className="text-destructive">*</span>
                  </FormLabel>
                  <FormControl>
                    <ToggleGroup
                      type="single"
                      variant="outline"
                      value={field.value}
                      onValueChange={(value) => value && field.onChange(value)}
                      className="flex flex-wrap justify-start gap-2"
                    >
                      {feedbackTopics.map((topic) => (
                        <ToggleGroupItem
                          key={topic}
                          value={topic}
                          className="data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
                        >
                          {feedbackTopicLabels[topic]}
                        </ToggleGroupItem>
                      ))}
                    </ToggleGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Mô tả góp ý <span className="text-destructive">*</span>
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      className="min-h-28"
                      placeholder="Mô tả góp ý của bạn giúp CareerHub cải tiến sản phẩm, hỗ trợ bạn tốt hơn"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">
                Trường hợp cần thêm thông tin chi tiết, chúng tôi có thể liên hệ
                bạn bằng cách nào?
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Số điện thoại</FormLabel>
                      <FormControl>
                        <Input type="tel" placeholder="Số điện thoại" {...field} />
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
                        <Input type="email" placeholder="Email" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <FormField
              control={form.control}
              name="satisfaction"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Bạn có hài lòng với CareerHub không?</FormLabel>
                  <FormControl>
                    <div className="flex items-center gap-3">
                      {feedbackSatisfactions.map((satisfaction) => {
                        const Icon = satisfactionIcons[satisfaction]
                        const isSelected = field.value === satisfaction

                        return (
                          <button
                            key={satisfaction}
                            type="button"
                            onClick={() =>
                              field.onChange(isSelected ? undefined : satisfaction)
                            }
                            className="flex flex-col items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
                          >
                            <span
                              className={cn(
                                "flex size-11 items-center justify-center rounded-full bg-muted",
                                isSelected && "bg-primary text-primary-foreground"
                              )}
                            >
                              <Icon className="size-5" />
                            </span>
                            {feedbackSatisfactionLabels[satisfaction]}
                          </button>
                        )
                      })}
                    </div>
                  </FormControl>
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button type="button" variant="outline" onClick={closeFeedbackModal}>
                Huỷ
              </Button>
              <Button type="submit" disabled={createFeedbackMutation.isPending}>
                {createFeedbackMutation.isPending ? (
                  <Loader2Icon className="animate-spin" />
                ) : null}
                Gửi phản hồi
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
