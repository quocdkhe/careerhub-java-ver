"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { BriefcaseBusiness, FilePlus2, FileText, Home } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { HrRegisterNavButton } from "@/components/auth/hr-register-nav-button"
import { LoginModalButton } from "@/components/auth/login-modal-button"
import { UserContainer } from "@/components/user/user-container"
import { AuthModalRoot } from "@/components/auth/auth-modal-root"
import { ApplicationModalRoot } from "@/components/application/application-modal-root"
import { FeedbackButton } from "@/components/feedback/feedback-button"
import { FeedbackModalRoot } from "@/components/feedback/feedback-modal"
import { UserBreadcrumb } from "@/components/user/user-breadcrumb"

import { Logo } from "@/components/common/logo"

const navItems = [
  { href: "/", label: "Trang chủ", icon: Home },
  { href: "/cong-viec", label: "Việc làm", icon: BriefcaseBusiness },
  { href: "/cong-ty", label: "Công ty", icon: FileText },
  { href: "/tao-cv", label: "Tạo CV", icon: FilePlus2 },
]

export default function UserLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const pathname = usePathname()

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href)

  return (
    <div className="flex flex-col min-h-svh bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
        <UserContainer
          as="nav"
          className="flex h-16 items-center justify-between"
        >
          <Logo />

          <div className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => {
              const active = isActive(item.href)
              return (
                <Button
                  key={item.href}
                  variant="ghost"
                  asChild
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative",
                    active
                      ? "text-primary font-medium hover:text-primary"
                      : "text-muted-foreground"
                  )}
                >
                  <Link href={item.href}>
                    <item.icon />
                    {item.label}
                    {active && (
                      <span className="absolute inset-x-3 -bottom-[15px] h-0.5 rounded-full bg-primary" />
                    )}
                  </Link>
                </Button>
              )
            })}
          </div>

          <div className="flex items-center gap-2">
            <LoginModalButton />
            <HrRegisterNavButton />
          </div>
        </UserContainer>
      </header>

      <main className="flex-1">
        <UserBreadcrumb />
        {children}
        <AuthModalRoot />
        <ApplicationModalRoot />
        <FeedbackModalRoot />
      </main>

      <FeedbackButton />

      <footer className="border-t bg-muted/30">
        <UserContainer className="flex flex-col gap-3 py-6 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between">
          <p>© 2026 JobHunter. All rights reserved.</p>
          <div className="flex gap-4">
            <Link href="#">Privacy</Link>
            <Link href="#">Terms</Link>
            <Link href="#">Contact</Link>
          </div>
        </UserContainer>
      </footer>
    </div>
  )
}
