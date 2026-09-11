import { ArrowRight, BadgeCheck, Clock, ShieldCheck, Sparkles } from "lucide-react"

import { ScrollToFormButton } from "@/app/(user)/dang-ky-hr/_components/scroll-to-form-button"
import { scoringCriteria } from "@/app/(user)/dang-ky-hr/_components/scoring-criteria"
import { Badge } from "@/components/ui/badge"
import { UserContainer } from "@/components/user/user-container"

// Các chip năng lực (mô tả tính năng, không phải số liệu thống kê).
const trustChips = [
  {
    icon: Sparkles,
    title: "AI đa tiêu chí",
    description: "Chấm điểm theo 5 khía cạnh cốt lõi",
  },
  {
    icon: ShieldCheck,
    title: "Bảo mật dữ liệu",
    description: "Thông tin ứng viên được bảo vệ",
  },
  {
    icon: Clock,
    title: "Duyệt nhanh",
    description: "Phản hồi trong thời gian ngắn",
  },
  {
    icon: BadgeCheck,
    title: "Minh bạch",
    description: "Dựa trên dữ liệu, công bằng",
  },
]

// PLACEHOLDER — dữ liệu minh hoạ cho ảnh mô phỏng bảng xếp hạng.
const rankedCandidates = [
  {
    initials: "TB",
    name: "Trần Thị B",
    role: "React · TypeScript",
    score: 92,
    quality: "Xuất sắc",
  },
  {
    initials: "LC",
    name: "Lê Văn C",
    role: "Vue · JavaScript",
    score: 84,
    quality: "Tốt",
  },
  {
    initials: "PD",
    name: "Phạm Minh D",
    role: "Angular · RxJS",
    score: 76,
    quality: "Tốt",
  },
]

export function HrHeroBlock() {
  return (
    <section className="relative overflow-hidden border-b bg-[linear-gradient(135deg,var(--background)_0%,var(--muted)_48%,var(--background)_100%)]">
      <div className="absolute inset-0 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] bg-[size:56px_56px] opacity-30" />
      <UserContainer className="relative grid items-center gap-12 py-16 lg:grid-cols-[minmax(0,1.05fr)_minmax(360px,0.95fr)] lg:py-20">
        <div className="max-w-2xl">
          <Badge
            variant="secondary"
            className="mb-5 h-8 gap-2 rounded-4xl border bg-background/80 px-3 text-foreground shadow-sm"
          >
            <Sparkles className="size-3.5 text-muted-foreground" />
            Dành cho Nhà tuyển dụng
          </Badge>

          <h1 className="text-4xl font-semibold leading-[1.04] tracking-normal text-balance sm:text-5xl lg:text-6xl">
            Tuyển đúng người với{" "}
            <span className="text-primary">sức mạnh AI.</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
            Đăng tin tuyển dụng và để AI tự động sàng lọc, chấm điểm và xếp
            hạng hàng trăm CV theo 5 tiêu chí có trọng số — giúp đội ngũ nhân sự
            tìm ra ứng viên phù hợp nhất chỉ trong vài phút.
          </p>

          <div className="mt-7 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
            <ScrollToFormButton size="lg">
              Đăng ký tuyển dụng
              <ArrowRight />
            </ScrollToFormButton>
            <ScrollToFormButton size="lg" variant="outline" targetId="quy-trinh">
              Xem cách hoạt động
            </ScrollToFormButton>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {trustChips.map((chip) => (
              <div
                key={chip.title}
                className="rounded-xl border bg-background/70 p-4 shadow-sm backdrop-blur"
              >
                <div className="mb-3 flex size-9 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                  <chip.icon className="size-4" />
                </div>
                <p className="text-sm font-semibold leading-none">
                  {chip.title}
                </p>
                <p className="mt-1.5 text-xs text-muted-foreground">
                  {chip.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative hidden lg:block">
          {/* Thẻ minh hoạ: bảng xếp hạng ứng viên của hệ thống */}
          <div className="rounded-3xl border bg-background/85 p-5 shadow-2xl shadow-primary/10 backdrop-blur">
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold">Frontend Developer</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  124 ứng viên · Chấm điểm cân bằng
                </p>
              </div>
              <Badge variant="outline" className="bg-background">
                Minh hoạ
              </Badge>
            </div>

            <div className="mb-4 flex flex-wrap gap-1.5">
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

            <div className="space-y-2.5">
              {rankedCandidates.map((candidate) => (
                <div
                  key={candidate.name}
                  className="flex items-center justify-between gap-3 rounded-2xl border bg-card p-3 shadow-sm"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold text-muted-foreground">
                      {candidate.initials}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">
                        {candidate.name}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">
                        {candidate.role}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <span className="text-sm font-semibold">
                      {candidate.score}%
                    </span>
                    {candidate.quality === "Xuất sắc" ? (
                      <Badge className="h-5 border-transparent bg-emerald-100 px-2 text-[11px] font-medium text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">
                        {candidate.quality}
                      </Badge>
                    ) : (
                      <Badge
                        variant="secondary"
                        className="h-5 px-2 text-[11px] font-medium"
                      >
                        {candidate.quality}
                      </Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </UserContainer>
    </section>
  )
}
