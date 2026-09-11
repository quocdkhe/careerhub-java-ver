"use client"

import * as React from "react"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"

export function SoftSeparator({ className }: { className?: string }) {
  return <Separator className={`bg-border/40 ${className ?? ""}`} />
}

export function SectionHeading({
  id,
  icon,
  children,
  count,
}: {
  id?: string
  icon: React.ReactNode
  children: React.ReactNode
  count?: number
}) {
  return (
    <div id={id} className="flex items-center gap-2 scroll-mt-14">
      <span className="text-primary/70 [&_svg]:size-4">{icon}</span>
      <h2 className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
        {children}
      </h2>
      {typeof count === "number" ? (
        <Badge
          variant="secondary"
          className="rounded-full px-1.5 py-0 font-normal tabular-nums"
        >
          {count}
        </Badge>
      ) : null}
    </div>
  )
}

export function SectionSurface({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={`rounded-lg border border-border/50 bg-card/50 text-card-foreground ${
        className ?? ""
      }`}
    >
      {children}
    </div>
  )
}

export function TalentInfoRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string
}) {
  return (
    <div className="grid grid-cols-[minmax(0,180px)_minmax(0,1fr)] items-center gap-4 px-4 py-3 text-sm">
      <div className="flex items-center gap-2.5 text-muted-foreground">
        <span className="shrink-0 [&_svg]:size-4">{icon}</span>
        <span>{label}</span>
      </div>
      <div className="truncate text-right font-medium text-foreground">
        {value}
      </div>
    </div>
  )
}

export function TagList({ items }: { items: string[] }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((item) => (
        <Badge key={item} variant="outline" className="font-normal text-xs">
          {item}
        </Badge>
      ))}
    </div>
  )
}

export function TimelineItem({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-3.5 p-4 text-sm">
      <span className="mt-2 size-2 shrink-0 rounded-full bg-primary/50" />
      <div className="min-w-0 space-y-2">{children}</div>
    </div>
  )
}

export function EmptyHint({ children }: { children: React.ReactNode }) {
  return (
    <div className="px-4 py-3 text-xs text-muted-foreground/70">{children}</div>
  )
}
