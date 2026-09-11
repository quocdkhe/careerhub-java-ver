"use client"

import * as React from "react"

import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

const SKILLS_PREVIEW_COUNT = 10

// Hàng skill badges với nút "+N" thu gọn/mở rộng.
export default function SkillBadges({
  skills,
  previewCount = SKILLS_PREVIEW_COUNT,
  className,
}: {
  skills: string[]
  previewCount?: number
  className?: string
}) {
  const [showAll, setShowAll] = React.useState(false)
  const hiddenCount = skills.length - previewCount
  const visibleSkills =
    showAll || hiddenCount <= 0 ? skills : skills.slice(0, previewCount)

  return (
    <div className={cn("flex flex-wrap gap-1.5", className)}>
      {visibleSkills.map((skill) => (
        <Badge
          key={skill}
          variant="outline"
          className="border-primary/20 bg-primary/5 text-primary dark:bg-primary/10"
        >
          {skill}
        </Badge>
      ))}
      {hiddenCount > 0 && !showAll && (
        <Badge asChild variant="secondary" className="cursor-pointer select-none">
          <button type="button" onClick={() => setShowAll(true)}>
            +{hiddenCount}
          </button>
        </Badge>
      )}
      {hiddenCount > 0 && showAll && (
        <Badge asChild variant="secondary" className="cursor-pointer select-none">
          <button type="button" onClick={() => setShowAll(false)}>
            Thu gọn
          </button>
        </Badge>
      )}
    </div>
  )
}
