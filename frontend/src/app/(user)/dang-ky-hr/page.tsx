import { ApplicationBenefitsBlock } from "@/app/(user)/dang-ky-hr/_components/application-benefits-block"
import { CvAnalysisBlock } from "@/app/(user)/dang-ky-hr/_components/cv-analysis-block"
import { HrCtaBlock } from "@/app/(user)/dang-ky-hr/_components/hr-cta-block"
import { HrFaqBlock } from "@/app/(user)/dang-ky-hr/_components/hr-faq-block"
import { HrHeroBlock } from "@/app/(user)/dang-ky-hr/_components/hr-hero-block"
import { HrProcessBlock } from "@/app/(user)/dang-ky-hr/_components/hr-process-block"
import { HrRegisterForm } from "@/app/(user)/dang-ky-hr/_components/hr-register-form"
import { HrStatsBlock } from "@/app/(user)/dang-ky-hr/_components/hr-stats-block"
import { UserContainer } from "@/components/user/user-container"

export default function HrLandingPage() {
  return (
    <div>
      <HrHeroBlock />
      <HrStatsBlock />
      <CvAnalysisBlock />
      <ApplicationBenefitsBlock />
      <HrProcessBlock />
      <HrFaqBlock />
      <HrCtaBlock />
      <section id="hr-register-form" className="scroll-mt-20">
        <UserContainer>
          <HrRegisterForm />
        </UserContainer>
      </section>
    </div>
  )
}
