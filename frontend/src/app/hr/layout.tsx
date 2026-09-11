"use client"

import { AppSidebar } from "@/components/dashboard/app-sidebar"
import { SiteHeader } from "@/components/dashboard/site-header"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { useChatUnreadCount } from "@/api/chat.api"
import { useNotificationHub } from "@/hooks/use-notification-hub"
import { NotificationBell } from "@/components/auth/nav-user"
import {
  BriefcaseBusinessIcon,
  Building2Icon,
  LayoutDashboardIcon,
  MessageSquareIcon,
  SearchIcon,
  UserRoundIcon,
  UsersIcon,
} from "lucide-react"

export default function HRLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  // Layout-level (not page-level) so the sidebar badge stays live no matter which
  // HR page is open, not just while the chat page itself is mounted.
  useNotificationHub({ enabled: true, chatRole: "HR" })
  const { data: unreadCountData } = useChatUnreadCount("HR")
  const unreadCount = unreadCountData?.data ?? 0

  const hrMenuItems = [
    {
      title: "Dashboard",
      url: "/hr",
      icon: <LayoutDashboardIcon />,
    },
    {
      title: "Quản lí ứng viên",
      url: "/hr/quan-li-ung-vien",
      icon: <UsersIcon />,
    },
    {
      title: "Tìm ứng viên",
      url: "/hr/talent-search",
      icon: <SearchIcon />,
    },
    {
      title: "Đăng tin tuyển dụng",
      url: "/hr/dang-tin-tuyen-dung",
      icon: <BriefcaseBusinessIcon />,
    },
    {
      title: "Thông tin công ty",
      url: "/hr/thong-tin-cong-ty",
      icon: <Building2Icon />,
    },
    {
      title: "Chat",
      url: "/hr/chat",
      icon: <MessageSquareIcon />,
      showDot: unreadCount > 0,
    },
    {
      title: "Tài khoản của tôi",
      url: "/hr/tai-khoan-cua-toi",
      icon: <UserRoundIcon />,
    },
  ]

  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 72)",
          "--header-height": "calc(var(--spacing) * 12)",
        } as React.CSSProperties
      }
    >
      <AppSidebar
        brandName="HR Portal"
        items={hrMenuItems}
        rootUrl="/hr"
        variant="inset"
      />
      <SidebarInset>
        <SiteHeader actions={<NotificationBell />} />
        {children}
      </SidebarInset>
    </SidebarProvider>
  )
}
