"use client"

import * as React from "react"
import {
  BriefcaseIcon,
  FolderGitIcon,
  GraduationCapIcon,
  LanguagesIcon,
  MapPinIcon,
  PlaneIcon,
  SparklesIcon,
  UserIcon,
  WrenchIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import SkillBadges from "@/components/common/skill-badges"
import type { TalentDetail } from "@/types/talent-search"

import {
  formatExperienceRange,
  formatMonths,
} from "../talent-format"
import {
  EmptyHint,
  SectionHeading,
  SectionSurface,
  SoftSeparator,
  TagList,
  TalentInfoRow,
  TimelineItem,
} from "./talent-detail-sections"

interface TalentDetailParsedProps {
  detail: TalentDetail
}

const NAV_ITEMS = [
  { id: "sec-overview", label: "Tổng quan" },
  { id: "sec-summary", label: "Giới thiệu" },
  { id: "sec-skills", label: "Kỹ năng" },
  { id: "sec-experiences", label: "Kinh nghiệm" },
  { id: "sec-projects", label: "Dự án" },
  { id: "sec-education", label: "Học vấn" },
] as const

export function TalentDetailParsed({ detail }: TalentDetailParsedProps) {
  const containerRef = React.useRef<HTMLDivElement>(null)
  const skills = detail.skills ?? []
  const languages = detail.languages ?? []
  const experiences = detail.experiences ?? []
  const projects = detail.projects ?? []
  const education = detail.education ?? []

  const handleNavClick = (id: string) => {
    if (!containerRef.current) return
    const target = containerRef.current.querySelector(`#${id}`)
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" })
    }
  }

  return (
    <div className="flex h-full flex-col min-h-0">
      {/* Sticky section nav tabs for fast jumping */}
      <div className="sticky top-0 z-10 -mx-1 mb-4 bg-background/95 px-1 py-1.5 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-1 text-xs">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className="shrink-0 rounded-md px-2.5 py-1 text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary font-medium"
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div
        ref={containerRef}
        className="h-full space-y-6 overflow-y-auto pr-3 scroll-smooth"
      >
        {/* Overview */}
        <section id="sec-overview" className="space-y-2.5">
          <SectionHeading icon={<UserIcon />}>Tổng quan</SectionHeading>
          <SectionSurface>
            <TalentInfoRow
              icon={<MapPinIcon />}
              label="Địa điểm"
              value={detail.location ?? "Chưa có"}
            />
            <SoftSeparator />
            <TalentInfoRow
              icon={<PlaneIcon />}
              label="Sẵn sàng chuyển chỗ ở"
              value={
                detail.willingToRelocate === null
                  ? "Chưa rõ"
                  : detail.willingToRelocate
                    ? "Có"
                    : "Không"
              }
            />
            <SoftSeparator />
            <TalentInfoRow
              icon={<BriefcaseIcon />}
              label="Kinh nghiệm"
              value={`${detail.yearsOfExperience} năm`}
            />
          </SectionSurface>
        </section>

        {/* Summary */}
        <section id="sec-summary" className="space-y-2.5">
          <SectionHeading icon={<SparklesIcon />}>Giới thiệu</SectionHeading>
          <SectionSurface className="p-4 leading-relaxed text-sm text-muted-foreground">
            {detail.summary || "Ứng viên chưa có phần giới thiệu."}
          </SectionSurface>
        </section>

        {/* Skills */}
        <section id="sec-skills" className="space-y-2.5">
          <SectionHeading icon={<WrenchIcon />} count={skills.length}>
            Kỹ năng
          </SectionHeading>
          <SectionSurface className="p-4">
            {skills.length > 0 ? (
              <SkillBadges skills={skills} />
            ) : (
              <EmptyHint>Chưa có dữ liệu kỹ năng</EmptyHint>
            )}
          </SectionSurface>
        </section>

        {/* Languages */}
        <section id="sec-languages" className="space-y-2.5">
          <SectionHeading icon={<LanguagesIcon />} count={languages.length}>
            Ngôn ngữ
          </SectionHeading>
          <SectionSurface className="p-4">
            {languages.length > 0 ? (
              <TagList items={languages} />
            ) : (
              <EmptyHint>Chưa có dữ liệu ngôn ngữ</EmptyHint>
            )}
          </SectionSurface>
        </section>

        {/* Experience */}
        <section id="sec-experiences" className="space-y-2.5">
          <SectionHeading icon={<BriefcaseIcon />} count={experiences.length}>
            Kinh nghiệm làm việc
          </SectionHeading>
          <SectionSurface>
            {experiences.length > 0 ? (
              experiences.map((experience, index) => {
                const duration = formatMonths(experience.months)
                const techStack = experience.techStack ?? []

                return (
                  <React.Fragment key={index}>
                    {index > 0 ? <SoftSeparator /> : null}
                    <TimelineItem>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-foreground">
                          {experience.role ?? "Chưa rõ vị trí"}
                        </span>
                        {experience.isCurrent ? (
                          <Badge variant="secondary" className="font-normal text-xs">
                            Hiện tại
                          </Badge>
                        ) : null}
                      </div>
                      {experience.company ? (
                        <div className="text-foreground/80 font-medium">
                          {experience.company}
                        </div>
                      ) : null}
                      <div className="text-xs text-muted-foreground tabular-nums">
                        {formatExperienceRange(
                          experience.start,
                          experience.end,
                          experience.isCurrent
                        )}
                        {duration ? ` · ${duration}` : ""}
                      </div>
                      {techStack.length > 0 ? <TagList items={techStack} /> : null}
                    </TimelineItem>
                  </React.Fragment>
                )
              })
            ) : (
              <EmptyHint>Chưa có dữ liệu kinh nghiệm</EmptyHint>
            )}
          </SectionSurface>
        </section>

        {/* Projects */}
        <section id="sec-projects" className="space-y-2.5">
          <SectionHeading icon={<FolderGitIcon />} count={projects.length}>
            Dự án
          </SectionHeading>
          <SectionSurface>
            {projects.length > 0 ? (
              projects.map((project, index) => {
                const techStack = project.techStack ?? []

                return (
                  <React.Fragment key={index}>
                    {index > 0 ? <SoftSeparator /> : null}
                    <TimelineItem>
                      <div className="font-semibold text-foreground">
                        {project.name ?? "Dự án chưa đặt tên"}
                      </div>
                      {techStack.length > 0 ? <TagList items={techStack} /> : null}
                      {project.description ? (
                        <p className="leading-relaxed text-xs text-muted-foreground">
                          {project.description}
                        </p>
                      ) : null}
                    </TimelineItem>
                  </React.Fragment>
                )
              })
            ) : (
              <EmptyHint>Chưa có dữ liệu dự án</EmptyHint>
            )}
          </SectionSurface>
        </section>

        {/* Education */}
        <section id="sec-education" className="space-y-2.5">
          <SectionHeading icon={<GraduationCapIcon />} count={education.length}>
            Học vấn
          </SectionHeading>
          <SectionSurface>
            {education.length > 0 ? (
              education.map((item, index) => {
                const degree = item.degree ?? item.degreeRaw

                return (
                  <React.Fragment key={index}>
                    {index > 0 ? <SoftSeparator /> : null}
                    <TimelineItem>
                      <div className="font-semibold text-foreground">
                        {item.institution ?? "Chưa rõ cơ sở đào tạo"}
                      </div>
                      {item.major ? (
                        <div className="text-foreground/80 font-medium">
                          {item.major}
                        </div>
                      ) : null}
                      {degree ? (
                        <div className="text-xs text-muted-foreground">
                          {degree}
                        </div>
                      ) : null}
                    </TimelineItem>
                  </React.Fragment>
                )
              })
            ) : (
              <EmptyHint>Chưa có dữ liệu học vấn</EmptyHint>
            )}
          </SectionSurface>
        </section>
      </div>
    </div>
  )
}
