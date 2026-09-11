import { ArrowRight, CheckCircle2, Eye } from "lucide-react"

import { ScrollToFormButton } from "@/app/(user)/dang-ky-hr/_components/scroll-to-form-button"
import { Badge } from "@/components/ui/badge"
import { UserContainer } from "@/components/user/user-container"

const benefits = [
  {
    title: "Rút ngắn 80% thời gian sàng lọc",
    description:
      "AI tự động chấm điểm và xếp hạng (Scores) hàng trăm CV chỉ trong vài giây.",
  },
  {
    title: "Nắm bắt tiềm năng ứng viên",
    description:
      "AI đánh giá toàn diện 5 khía cạnh (Kỹ năng, Liên quan, Kinh nghiệm, Học vấn, Từ khóa) để đề xuất những hồ sơ được đánh giá cao nhất.",
  },
  {
    title: "Loại bỏ yếu tố chủ quan",
    description:
      "Đánh giá hồ sơ dựa trên dữ liệu và tiêu chí minh bạch, đảm bảo sự công bằng tối đa.",
  },
  {
    title: "Tập trung vào kết nối",
    description:
      "Dành thời gian cho trò chuyện trực tiếp với những ứng viên phù hợp nhất.",
  },
]

// PLACEHOLDER — dữ liệu minh hoạ cho ảnh mô phỏng thẻ ứng viên.
const candidateSkills = ["React", "TypeScript", "TailwindCSS", "Redux", "Next.js"]

export function ApplicationBenefitsBlock() {
  return (
    <section className="border-b bg-muted/30 py-16 lg:py-20">
      <UserContainer className="grid items-center gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(360px,0.95fr)]">
        <div>
          <h2 className="text-3xl font-semibold leading-[1.1] tracking-normal text-balance sm:text-4xl lg:text-5xl">
            Tự động hóa <span className="text-primary">sàng lọc hồ sơ.</span>
          </h2>
          <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
            Tiết kiệm hàng giờ đọc CV thủ công cho bộ phận nhân sự. Công nghệ
            AI của chúng tôi đảm nhận phần việc khó nhất với độ chính xác
            tuyệt đối.
          </p>

          <ul className="mt-7 space-y-3">
            {benefits.map((item) => (
              <li key={item.title} className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary" />
                <p className="text-sm text-muted-foreground">
                  <span className="font-medium text-foreground">
                    {item.title}:
                  </span>{" "}
                  {item.description}
                </p>
              </li>
            ))}
          </ul>

          <div className="mt-8">
            <ScrollToFormButton size="lg">
              Đăng tin ngay
              <ArrowRight />
            </ScrollToFormButton>
          </div>
        </div>

        <div className="relative">
          {/* Thẻ minh hoạ: thẻ ứng viên trong danh sách xếp hạng của hệ thống */}
          <div className="rounded-3xl border bg-background/85 p-5 shadow-2xl shadow-primary/10 backdrop-blur">
            <div className="mb-4 flex items-center justify-between gap-4">
              <p className="text-sm font-semibold text-muted-foreground">
                Hồ sơ ứng viên
              </p>
              <Badge variant="outline" className="bg-background">
                Minh hoạ
              </Badge>
            </div>

            <div className="flex items-start gap-4">
              <div className="flex w-14 shrink-0 flex-col items-center gap-1 text-center">
                <span className="flex size-11 items-center justify-center rounded-full bg-muted text-sm font-semibold text-muted-foreground">
                  TB
                </span>
                <span className="text-base font-semibold">84%</span>
                <Badge
                  variant="secondary"
                  className="h-5 px-2 text-[11px] font-medium"
                >
                  Tốt
                </Badge>
              </div>

              <div className="min-w-0 flex-1">
                <p className="font-semibold">Trần Thị B</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  tranthib@gmail.com · Ứng tuyển 28/06
                </p>

                <div className="mt-3">
                  <p className="text-xs font-medium text-foreground">Kỹ năng</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {candidateSkills.map((skill) => (
                      <Badge
                        key={skill}
                        variant="secondary"
                        className="rounded-md text-[11px] font-normal"
                      >
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="mt-3">
                  <p className="text-xs font-medium text-foreground">
                    Kinh nghiệm
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    2023 – nay · Frontend Developer, Tiki
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 flex justify-end border-t pt-3">
              <span className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium">
                <Eye className="size-3.5" />
                Xem chi tiết
              </span>
            </div>
          </div>
        </div>
      </UserContainer>
    </section>
  )
}
