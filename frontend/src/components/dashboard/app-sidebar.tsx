"use client"

import * as React from "react"

import { NavMain } from "@/components/hr/nav-main"
import { NavUser } from "@/components/auth/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"


type SidebarItem = {
  title: string
  url: string
  icon?: React.ReactNode
  showDot?: boolean
}

type AppSidebarProps = React.ComponentProps<typeof Sidebar> & {
  brandName: string
  items: SidebarItem[]
  rootUrl: string
}

export function AppSidebar({
  brandName,
  items,
  rootUrl,
  ...props
}: AppSidebarProps) {
  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:p-1.5!"
            >
              <a href={rootUrl}>
                <span
                  role="img"
                  aria-label="Logo"
                  className="size-6 shrink-0 rounded-md bg-current [mask-image:url(/logo.svg)] [mask-position:center] [mask-repeat:no-repeat] [mask-size:contain] [-webkit-mask-image:url(/logo.svg)] [-webkit-mask-position:center] [-webkit-mask-repeat:no-repeat] [-webkit-mask-size:contain]"
                />
                <span className="text-base font-semibold">{brandName}</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={items} rootUrl={rootUrl} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
    </Sidebar>
  )
}
