import { ArrowRight, Sparkles } from "lucide-react"

import { ScrollToFormButton } from "@/app/(user)/dang-ky-hr/_components/scroll-to-form-button"
import { UserContainer } from "@/components/user/user-container"

export function HrCtaBlock() {
  return (
    <section className="border-b py-16 lg:py-20">
      <UserContainer>
        <div className="relative overflow-hidden rounded-3xl border bg-primary px-6 py-14 text-center text-primary-foreground shadow-xl">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,var(--primary-foreground)_1px,transparent_1px),linear-gradient(to_bottom,var(--primary-foreground)_1px,transparent_1px)] bg-[size:56px_56px] opacity-10" />
          <div className="relative">
            <Sparkles className="mx-auto size-8" />
            <h2 className="mt-4 text-3xl font-semibold leading-[1.1] tracking-normal text-balance sm:text-4xl">
              Sẵn sàng tuyển dụng thông minh hơn?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-primary-foreground/80">
              Đăng ký tài khoản nhà tuyển dụng ngay hôm nay và để AI giúp bạn
              tìm ra những ứng viên phù hợp nhất.
            </p>
            <ScrollToFormButton size="lg" variant="secondary" className="mt-8">
              Đăng ký ngay
              <ArrowRight />
            </ScrollToFormButton>
          </div>
        </div>
      </UserContainer>
    </section>
  )
}
