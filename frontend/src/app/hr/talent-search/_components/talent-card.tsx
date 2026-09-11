import {
  BriefcaseIcon,
  EyeIcon,
  LanguagesIcon,
  MapPinIcon,
  StickyNoteIcon,
} from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import SkillBadges from "@/components/common/skill-badges"
import type { TalentCard } from "@/types/talent-search"
import TalentChatButton from "./talent-chat-button"
import TalentSaveButton from "./talent-save-button"
import { formatExperienceRange, getInitials } from "./talent-format"

function CardSection({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="p-5">
      <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {title}
      </div>
      {children}
    </div>
  )
}

export default function TalentCard({
  candidate,
  onViewDetail,
}: {
  candidate: TalentCard
  onViewDetail: (resumeId: string) => void
}) {
  // Phòng thủ: dữ liệu API có thể thiếu mảng (null/undefined) → tránh crash .length/.map
  const topSkills = candidate.topSkills ?? []
  const experiences = candidate.experiences ?? []
  const education = candidate.education ?? []
  const languages = candidate.languages ?? []

  return (
    <Card className="gap-0 p-0 shadow-sm ring-1 ring-border transition-all hover:shadow-md hover:ring-primary/30">
      <div className="flex flex-col lg:flex-row">
        {/* Cột trái: hồ sơ */}
        <div className="flex shrink-0 flex-col gap-4 border-b p-5 lg:w-80 lg:border-b-0 lg:border-r">
          <div className="flex items-start gap-3">
            <Avatar className="size-12 shrink-0">
              <AvatarFallback className="bg-primary/10 text-base text-primary">
                {getInitials(candidate.displayName)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <div className="truncate text-lg font-semibold text-foreground">
                {candidate.displayName}
              </div>
            </div>
          </div>

          <div className="space-y-2 text-sm text-muted-foreground">
            {candidate.location && (
              <div className="flex items-center gap-2">
                <MapPinIcon className="size-4 shrink-0" />
                <span className="truncate">{candidate.location}</span>
              </div>
            )}
            <div className="flex items-center gap-2">
              <BriefcaseIcon className="size-4 shrink-0" />
              <span>{candidate.yearsOfExperience} năm kinh nghiệm</span>
            </div>
            {languages.length > 0 && (
              <div className="flex items-center gap-2">
                <LanguagesIcon className="size-4 shrink-0" />
                <span className="truncate">{languages.join(", ")}</span>
              </div>
            )}
          </div>

          {candidate.note ? (
            <div className="flex gap-2 rounded-md bg-muted/50 p-2 text-xs text-muted-foreground">
              <StickyNoteIcon className="mt-0.5 size-3.5 shrink-0" />
              <p className="line-clamp-3 min-w-0">{candidate.note}</p>
            </div>
          ) : null}

          {/* Nút riêng thay vì click cả card: SkillBadges có <button> "+N" bên
              trong, bọc card thành button sẽ lồng interactive element. */}
          <div className="mt-auto flex gap-2">
            <Button
              variant="default"
              size="sm"
              className="flex-1"
              onClick={() => onViewDetail(candidate.resumeId)}
            >
              <EyeIcon />
              Xem chi tiết
            </Button>
            <TalentChatButton
              resumeId={candidate.resumeId}
              size="sm"
              className="shrink-0"
            />
            <TalentSaveButton
              resumeId={candidate.resumeId}
              isSaved={candidate.isSaved}
              size="sm"
              className="shrink-0"
            />
          </div>
        </div>

        {/* Cột phải: kỹ năng / kinh nghiệm / học vấn */}
        <div className="min-w-0 flex-1 divide-y text-sm">
          <CardSection title="Kỹ năng">
            {topSkills.length > 0 ? (
              <SkillBadges skills={topSkills} />
            ) : (
              <div className="text-muted-foreground">Chưa có dữ liệu</div>
            )}
          </CardSection>

          <CardSection title="Kinh nghiệm">
            {experiences.length > 0 ? (
              <div className="space-y-1.5">
                {experiences.map((exp, index) => (
                  <div
                    key={index}
                    className="grid grid-cols-[minmax(0,140px)_minmax(0,1fr)] gap-3"
                  >
                    <span className="text-muted-foreground">
                      {formatExperienceRange(exp.start, exp.end, exp.isCurrent)}
                    </span>
                    <span className="truncate font-medium text-foreground">
                      {exp.role ?? "Chưa rõ vị trí"}
                      {exp.company ? (
                        <span className="font-normal text-muted-foreground">
                          {" "}
                          - {exp.company}
                        </span>
                      ) : null}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-muted-foreground">Chưa có dữ liệu</div>
            )}
          </CardSection>

          <CardSection title="Học vấn">
            {education.length > 0 ? (
              <div className="space-y-1">
                {education.map((edu, index) => (
                  <div key={index} className="font-medium text-foreground">
                    {edu.institution ?? "Chưa rõ"}
                    {edu.major ? (
                      <span className="font-normal text-muted-foreground">
                        {" "}
                        - {edu.major}
                      </span>
                    ) : null}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-muted-foreground">Chưa có dữ liệu</div>
            )}
          </CardSection>
        </div>
      </div>
    </Card>
  )
}
