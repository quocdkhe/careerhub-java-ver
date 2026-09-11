import { ArrowRight, CheckCircle2, Sparkles } from "lucide-react"

import { ScrollToFormButton } from "@/app/(user)/dang-ky-hr/_components/scroll-to-form-button"
import { scoringCriteria } from "@/app/(user)/dang-ky-hr/_components/scoring-criteria"
import { Badge } from "@/components/ui/badge"
import { UserContainer } from "@/components/user/user-container"

export function CvAnalysisBlock() {
  return (
    <section className="border-b bg-background">
      <UserContainer className="grid items-center gap-12 py-16 lg:grid-cols-[minmax(360px,0.95fr)_minmax(0,1.05fr)] lg:py-20">
        <div className="relative max-lg:order-2">
          {/* Thẻ minh hoạ: panel "Đánh giá tham khảo từ AI" của hệ thống */}
          <div className="rounded-3xl border bg-background/85 p-5 shadow-2xl shadow-primary/10 backdrop-blur">
            <div className="mb-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-semibold text-muted-foreground">
                  LA
                </span>
                <div>
                  <p className="text-sm font-semibold">Nguyễn Thị Lan Anh</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Kỹ sư Frontend cao cấp
                  </p>
                </div>
              </div>
              <Badge variant="outline" className="bg-background">
                Minh hoạ
              </Badge>
            </div>

            <div className="rounded-2xl border bg-card p-5">
              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Sparkles className="size-4" />
                  Mức độ phù hợp
                </span>
                <Badge className="border-transparent bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">
                  Phù hợp cao
                </Badge>
              </div>

              <p className="mt-3 text-4xl font-semibold tracking-tight">87%</p>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
                <div className="h-full w-[87%] rounded-full bg-primary" />
              </div>

              <p className="mt-4 text-sm font-medium">Lý do phù hợp</p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                4 năm kinh nghiệm thực tế với React và TypeScript, đáp ứng trực
                tiếp yêu cầu cốt lõi. Kinh nghiệm B2B SaaS và tích hợp REST API
                bao phủ 3/4 kỹ năng bắt buộc.
              </p>
            </div>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {scoringCriteria.map((item) => (
                <Badge
                  key={item.label}
                  variant="secondary"
                  className="rounded-full border bg-background/80 text-xs font-normal"
                >
                  {item.label} {item.weight}%
                </Badge>
              ))}
            </div>
          </div>
        </div>

        <div className="max-lg:order-1">
          <h2 className="text-3xl font-semibold leading-[1.1] tracking-normal text-balance sm:text-4xl lg:text-5xl">
            Sàng lọc CV chính xác hơn với{" "}
            <span className="text-primary">AI đa chiều.</span>
          </h2>
          <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
            Hệ thống chấm điểm thông minh tự động phân tích từng CV theo 5 tiêu
            chí có trọng số, giúp đội ngũ tuyển dụng tìm ra ứng viên phù hợp
            nhất trong thời gian ngắn nhất.
          </p>

          <ul className="mt-7 space-y-3">
            {scoringCriteria.map((item) => (
              <li key={item.label} className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary" />
                <p className="text-sm text-muted-foreground">
                  <span className="font-medium text-foreground">
                    {item.label} ({item.weight}%):
                  </span>{" "}
                  {item.description}
                </p>
              </li>
            ))}
          </ul>

          <div className="mt-8">
            <ScrollToFormButton size="lg">
              Trải nghiệm AI ngay
              <ArrowRight />
            </ScrollToFormButton>
          </div>
        </div>
      </UserContainer>
    </section>
  )
}
