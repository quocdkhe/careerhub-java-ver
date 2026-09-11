import {
  CheckCircle2Icon,
  ClipboardCheckIcon,
  SendIcon,
} from "lucide-react"

import { UserContainer } from "@/components/user/user-container"

const steps = [
  {
    icon: SendIcon,
    title: "Gửi yêu cầu đăng ký",
    description:
      "Điền thông tin cá nhân và công ty của bạn vào biểu mẫu đăng ký bên dưới.",
  },
  {
    icon: ClipboardCheckIcon,
    title: "Quản trị viên xét duyệt",
    description:
      "Đội ngũ của chúng tôi xem xét và xác minh hồ sơ trong thời gian sớm nhất.",
  },
  {
    icon: CheckCircle2Icon,
    title: "Kích hoạt tài khoản",
    description:
      "Bạn nhận email thông báo và có thể bắt đầu đăng tin, sàng lọc CV bằng AI.",
  },
]

export function HrProcessBlock() {
  return (
    <section
      id="quy-trinh"
      className="scroll-mt-20 border-b bg-background py-16 lg:py-20"
    >
      <UserContainer>
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold leading-[1.1] tracking-normal text-balance sm:text-4xl">
            Bắt đầu chỉ với <span className="text-primary">3 bước.</span>
          </h2>
          <p className="mt-4 text-base leading-7 text-muted-foreground">
            Quy trình đăng ký đơn giản, minh bạch — bạn sẽ sẵn sàng tuyển dụng
            cùng AI chỉ sau ít phút.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {steps.map((step, index) => (
            <div
              key={step.title}
              className="relative rounded-3xl border bg-card p-6 shadow-sm"
            >
              <div className="flex items-center gap-4">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <step.icon className="size-5.5" />
                </span>
                <span className="text-5xl font-semibold text-muted-foreground/25">
                  {index + 1}
                </span>
              </div>
              <h3 className="mt-5 text-lg font-semibold">{step.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </UserContainer>
    </section>
  )
}
