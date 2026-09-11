"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import type { CurrentUser } from "@/types/user"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Popover,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import { useLogout } from "@/api/auth.api"
import {
  BellIcon,
  BookmarkIcon,
  CheckCheckIcon,
  ChevronDownIcon,
  FileTextIcon,
  LayoutDashboardIcon,
  Loader2Icon,
  LogOutIcon,
  MessageSquareIcon,
  MessageCircleIcon,
  SendIcon,
  UserIcon,
} from "lucide-react"
import { logout as clearAuthUser } from "@/store/auth.slice"
import { useAppDispatch } from "@/store/hooks"
import { toast } from "sonner"
import { useCurrentUser } from "@/hooks/use-current-user"
import { useQueryClient } from "@tanstack/react-query"
import { useChatUnreadCount } from "@/api/chat.api"
import { useMarkAllNotificationsAsRead, useNotifications } from "@/api/notification.api"
import { useNotificationHub } from "@/hooks/use-notification-hub"
import { Badge } from "@/components/ui/badge"
import { formatDistanceToNow } from "date-fns"
import { vi } from "date-fns/locale"
import { cn } from "@/lib/utils"

type NavUserData = Pick<CurrentUser, "name" | "email" | "avatar" | "role">

type NavUserProps = {
  variant?: "sidebar" | "header"
}

function getDisplayName(user: NavUserData) {
  return user.name || user.email || "User"
}

function getInitials(name: string | null | undefined) {
  const initials = name
    ?.trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase()

  return initials || "U"
}

function UserLabel({ user }: { user: NavUserData }) {
  const displayName = getDisplayName(user)

  return (
    <div className="grid flex-1 text-left text-sm leading-tight">
      <span className="truncate font-medium">{displayName}</span>
      <span className="truncate text-xs text-muted-foreground">
        {user.email}
      </span>
    </div>
  )
}

function UserAvatar({
  user,
  grayscale = false,
}: {
  user: NavUserData
  grayscale?: boolean
}) {
  const displayName = getDisplayName(user)

  return (
    <Avatar
      className={
        grayscale ? "h-8 w-8 rounded-lg grayscale" : "h-8 w-8 rounded-lg"
      }
    >
      {user.avatar ? <AvatarImage src={user.avatar} alt={displayName} /> : null}
      <AvatarFallback className="rounded-lg">
        {getInitials(displayName)}
      </AvatarFallback>
    </Avatar>
  )
}

function NavUserSkeleton() {
  return (
    <div className="flex items-center gap-2">
      <Skeleton className="size-9 rounded-full" />
      <div className="hidden space-y-1.5 sm:block">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-3 w-32" />
      </div>
    </div>
  )
}

function getUserDashboardUrl(role: NavUserData["role"]) {
  if (role === "Admin") {
    return "/admin"
  }

  if (role === "HR") {
    return "/hr"
  }

  return null
}

const candidateMenuItems = [
  {
    href: "/tai-khoan-cua-toi/quan-ly-cong-viec/cong-viec-da-luu",
    label: "Việc làm đã lưu",
    icon: BookmarkIcon,
  },
  {
    href: "/tai-khoan-cua-toi/quan-ly-cong-viec/cong-viec-da-ung-tuyen",
    label: "Việc làm đã ứng tuyển",
    icon: SendIcon,
  },
  {
    href: "/tai-khoan-cua-toi/quan-ly-cv",
    label: "CV của tôi",
    icon: FileTextIcon,
  },
  {
    href: "/tai-khoan-cua-toi",
    label: "Thông tin cá nhân",
    icon: UserIcon,
  },
] as const

function UserDropdownContent({
  user,
  side,
  className,
}: {
  user: NavUserData
  side: React.ComponentProps<typeof DropdownMenuContent>["side"]
  className?: string
}) {
  const queryClient = useQueryClient()
  const dispatch = useAppDispatch()
  const router = useRouter()
  const logoutMutation = useLogout()
  const dashboardUrl = getUserDashboardUrl(user.role)
  const isCandidate = user.role === "Candidate"

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        dispatch(clearAuthUser())
        toast.success("Đăng xuất thành công")
        router.push("/")
        queryClient.clear()
      },
      onError: (error) => {
        dispatch(clearAuthUser())
        toast.error(
          error.response?.data.message ||
          "Không thể đăng xuất trên máy chủ. Phiên cục bộ đã được xoá."
        )
        router.push("/")
        queryClient.clear()
      },
    })
  }

  return (
    <DropdownMenuContent
      className={className}
      side={side}
      align="end"
      sideOffset={4}
    >
      <DropdownMenuLabel className="p-0 font-normal">
        <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
          <UserAvatar user={user} />
          <UserLabel user={user} />
        </div>
      </DropdownMenuLabel>
      <DropdownMenuSeparator />
      {isCandidate ? (
        <>
          {candidateMenuItems.map((item) => (
            <DropdownMenuItem key={item.href} asChild>
              <Link href={item.href}>
                <item.icon />
                {item.label}
              </Link>
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
        </>
      ) : dashboardUrl ? (
        <>
          <DropdownMenuItem asChild>
            <Link href={dashboardUrl}>
              <LayoutDashboardIcon />
              Trang của tôi
            </Link>
          </DropdownMenuItem>
          {user.role === "Candidate" && (
            <DropdownMenuItem asChild>
              <a href="/chat" target="_blank" rel="noopener noreferrer">
                <MessageSquareIcon />
                Tin nhắn
              </a>
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
        </>
      ) : null}
      <DropdownMenuItem
        onClick={handleLogout}
        disabled={logoutMutation.isPending}
      >
        {logoutMutation.isPending ? (
          <Loader2Icon className="animate-spin" />
        ) : (
          <LogOutIcon />
        )}
        {logoutMutation.isPending ? "Đang đăng xuất..." : "Đăng xuất"}
      </DropdownMenuItem>
    </DropdownMenuContent>
  )
}

function SidebarNavUser({ user }: { user: NavUserData }) {
  const { isMobile } = useSidebar()

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              <UserAvatar user={user} grayscale />
              <UserLabel user={user} />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <UserDropdownContent
            user={user}
            className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
            side={isMobile ? "bottom" : "right"}
          />
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}

function ChatNavButton({ role }: { role: NavUserData["role"] }) {
  const chatRole = role === "HR" ? "HR" : role === "Candidate" ? "Candidate" : null
  const { data } = useChatUnreadCount(chatRole)
  const unreadCount = data?.data ?? 0

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className="relative rounded-full"
      aria-label="Tin nhắn"
      asChild
    >
      <Link href="/chat">
        <MessageCircleIcon />
        {unreadCount > 0 && (
          <Badge
            variant="destructive"
            className="absolute -top-1 -right-1 h-4 min-w-4 rounded-full px-1 text-[10px] tabular-nums"
          >
            {unreadCount > 9 ? "9+" : unreadCount}
          </Badge>
        )}
      </Link>
    </Button>
  )
}

export function NotificationBell() {
  const { data, isLoading } = useNotifications(1, 10)
  const markAllAsRead = useMarkAllNotificationsAsRead()

  const unreadCount = data?.data?.unreadCount ?? 0
  const notifications = data?.data?.notifications.items ?? []

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="relative rounded-full"
          aria-label="Thông báo"
        >
          <BellIcon />
          {unreadCount > 0 && (
            <Badge
              variant="destructive"
              className="absolute -top-1 -right-1 h-4 min-w-4 rounded-full px-1 text-[10px] tabular-nums"
            >
              {unreadCount > 9 ? "9+" : unreadCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0">
        <PopoverHeader className="flex-row items-center justify-between gap-2 space-y-0 px-4 py-3">
          <PopoverTitle>Thông báo</PopoverTitle>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-7"
            aria-label="Đánh dấu tất cả đã đọc"
            title="Đánh dấu tất cả đã đọc"
            disabled={unreadCount === 0 || markAllAsRead.isPending}
            onClick={() => markAllAsRead.mutate()}
          >
            <CheckCheckIcon className="size-4" />
          </Button>
        </PopoverHeader>
        {isLoading ? (
          <div className="py-8 text-center text-sm text-muted-foreground">
            Đang tải...
          </div>
        ) : notifications.length === 0 ? (
          <div className="py-8 text-center text-sm text-muted-foreground">
            Bạn chưa có thông báo nào.
          </div>
        ) : (
          <div className="flex max-h-96 flex-col overflow-y-auto">
            {notifications.map((n) => (
              <Link
                key={n.id}
                href={n.link ?? "#"}
                className={cn(
                  "flex gap-2 border-t px-4 py-3 text-sm hover:bg-accent",
                  !n.isRead && "bg-accent/50"
                )}
              >
                <span
                  className={cn(
                    "mt-1.5 size-2 shrink-0 rounded-full",
                    !n.isRead ? "bg-primary" : "bg-transparent"
                  )}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{n.title}</p>
                  {n.subtitle && (
                    <p className="line-clamp-2 text-xs text-muted-foreground">
                      {n.subtitle}
                    </p>
                  )}
                  <p className="mt-1 text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(n.createdAt), {
                      addSuffix: true,
                      locale: vi,
                    })}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </PopoverContent>
    </Popover>
  )
}

function HeaderNavUser({ user }: { user: NavUserData }) {
  const displayName = getDisplayName(user)
  const chatRole = user.role === "HR" ? "HR" : user.role === "Candidate" ? "Candidate" : null
  useNotificationHub({ enabled: true, chatRole })

  return (
    <div className="flex items-center gap-1">
      <NotificationBell />
      <ChatNavButton role={user.role} />

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            className="gap-1 rounded-full px-1"
            aria-label={displayName}
          >
            <UserAvatar user={user} />
            <ChevronDownIcon className="size-4 text-muted-foreground" />
          </Button>
        </DropdownMenuTrigger>
        <UserDropdownContent
          user={user}
          className="min-w-56 rounded-lg"
          side="bottom"
        />
      </DropdownMenu>
    </div>
  )
}

export function NavUser({ variant = "sidebar" }: NavUserProps) {
  const { user, isLoading } = useCurrentUser()

  if (isLoading) {
    return <NavUserSkeleton />
  }

  if (!user) {
    return null
  }

  if (variant === "header") {
    return <HeaderNavUser user={user} />
  }

  return <SidebarNavUser user={user} />
}
