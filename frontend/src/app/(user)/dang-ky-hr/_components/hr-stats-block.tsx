import { UserContainer } from "@/components/user/user-container"

export function HrStatsBlock() {
  return (
    <section className="border-b bg-muted/30 py-12 lg:py-14">
      <UserContainer>
        <div className="text-center">
          <p className="text-4xl font-semibold tracking-tight text-primary sm:text-5xl">
            5 tiêu chí
          </p>
          <p className="mx-auto mt-2 max-w-56 text-sm text-muted-foreground">
            AI đánh giá toàn diện cho mỗi CV
          </p>
        </div>
      </UserContainer>
    </section>
  )
}
