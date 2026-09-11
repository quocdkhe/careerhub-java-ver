"use client"

import * as React from "react"
import { Plus, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

import { useCv } from "../state/cv-state"
import type {
  ActivityEntry,
  AnyCvSection,
  DatedLineEntry,
  EducationEntry,
  ProjectEntry,
  SkillEntry,
  WorkExperienceEntry,
} from "../types"

let uid = 0
const newId = (prefix: string) => `${prefix}-${Date.now()}-${uid++}`

/** Per-type edit form. Every change dispatches UPDATE_DATA immediately so the
 * preview re-renders live from the single shared state. */
export function SectionEditor({ section }: { section: AnyCvSection }) {
  const { dispatch } = useCv()
  const update = (data: AnyCvSection["data"]) =>
    dispatch({ type: "UPDATE_DATA", sectionId: section.id, data })

  switch (section.type) {
    case "avatar":
      return (
        <Field label="URL ảnh (để trống dùng ảnh mặc định)">
          <Input
            value={section.data.imageUrl ?? ""}
            onChange={(e) =>
              update({ imageUrl: e.target.value || null })
            }
            placeholder="https://…"
          />
        </Field>
      )
    case "business_card":
      return (
        <div className="space-y-2">
          <Field label="Họ và tên">
            <Input
              value={section.data.fullName}
              onChange={(e) => update({ ...section.data, fullName: e.target.value })}
            />
          </Field>
          <Field label="Vị trí ứng tuyển">
            <Input
              value={section.data.jobTitle}
              onChange={(e) => update({ ...section.data, jobTitle: e.target.value })}
            />
          </Field>
        </div>
      )
    case "contact_info": {
      const d = section.data
      const fields: [keyof typeof d, string][] = [
        ["birthDate", "Ngày sinh"],
        ["gender", "Giới tính"],
        ["phone", "Số điện thoại"],
        ["email", "Email"],
        ["website", "Website"],
        ["address", "Địa chỉ"],
      ]
      return (
        <div className="space-y-2">
          {fields.map(([key, label]) => (
            <Field key={key} label={label}>
              <Input
                value={d[key]}
                onChange={(e) => update({ ...d, [key]: e.target.value })}
              />
            </Field>
          ))}
        </div>
      )
    }
    case "career_objective":
    case "references":
    case "additional_info":
      return (
        <Textarea
          rows={5}
          value={section.data.text}
          onChange={(e) => update({ text: e.target.value })}
        />
      )
    case "hobbies":
      return (
        <Field label="Mỗi dòng một sở thích">
          <Textarea
            rows={3}
            value={section.data.items.join("\n")}
            onChange={(e) =>
              update({ items: e.target.value.split("\n") })
            }
          />
        </Field>
      )
    case "work_experience":
      return (
        <EntryListEditor<WorkExperienceEntry>
          entries={section.data.entries}
          onChange={(entries) => update({ entries })}
          makeNew={() => ({
            id: newId("exp"),
            position: "",
            company: "",
            startDate: "",
            endDate: "",
            bullets: [],
          })}
          render={(e, set) => (
            <>
              <TwoCol>
                <Field label="Vị trí">
                  <Input value={e.position} onChange={(ev) => set({ ...e, position: ev.target.value })} />
                </Field>
                <Field label="Công ty">
                  <Input value={e.company} onChange={(ev) => set({ ...e, company: ev.target.value })} />
                </Field>
              </TwoCol>
              <DateRange entry={e} set={set} />
              <Field label="Mô tả (mỗi dòng một gạch đầu dòng)">
                <Textarea
                  rows={5}
                  value={e.bullets.join("\n")}
                  onChange={(ev) => set({ ...e, bullets: ev.target.value.split("\n") })}
                />
              </Field>
            </>
          )}
        />
      )
    case "education":
      return (
        <EntryListEditor<EducationEntry>
          entries={section.data.entries}
          onChange={(entries) => update({ entries })}
          makeNew={() => ({
            id: newId("edu"),
            school: "",
            degree: "",
            major: "",
            startDate: "",
            endDate: "",
          })}
          render={(e, set) => (
            <>
              <Field label="Trường">
                <Input value={e.school} onChange={(ev) => set({ ...e, school: ev.target.value })} />
              </Field>
              <TwoCol>
                <Field label="Ngành học">
                  <Input value={e.degree} onChange={(ev) => set({ ...e, degree: ev.target.value })} />
                </Field>
                <Field label="Chuyên ngành">
                  <Input value={e.major} onChange={(ev) => set({ ...e, major: ev.target.value })} />
                </Field>
              </TwoCol>
              <DateRange entry={e} set={set} />
            </>
          )}
        />
      )
    case "projects":
      return (
        <EntryListEditor<ProjectEntry>
          entries={section.data.entries}
          onChange={(entries) => update({ entries })}
          makeNew={() => ({
            id: newId("prj"),
            name: "",
            role: "",
            startDate: "",
            endDate: "",
            bullets: [],
          })}
          render={(e, set) => (
            <>
              <TwoCol>
                <Field label="Tên dự án">
                  <Input value={e.name} onChange={(ev) => set({ ...e, name: ev.target.value })} />
                </Field>
                <Field label="Vai trò">
                  <Input value={e.role} onChange={(ev) => set({ ...e, role: ev.target.value })} />
                </Field>
              </TwoCol>
              <DateRange entry={e} set={set} />
              <Field label="Mô tả (mỗi dòng một gạch đầu dòng)">
                <Textarea
                  rows={3}
                  value={e.bullets.join("\n")}
                  onChange={(ev) => set({ ...e, bullets: ev.target.value.split("\n") })}
                />
              </Field>
            </>
          )}
        />
      )
    case "activities":
      return (
        <EntryListEditor<ActivityEntry>
          entries={section.data.entries}
          onChange={(entries) => update({ entries })}
          makeNew={() => ({
            id: newId("act"),
            organization: "",
            role: "",
            startDate: "",
            endDate: "",
            bullets: [],
          })}
          render={(e, set) => (
            <>
              <TwoCol>
                <Field label="Tổ chức">
                  <Input value={e.organization} onChange={(ev) => set({ ...e, organization: ev.target.value })} />
                </Field>
                <Field label="Vai trò">
                  <Input value={e.role} onChange={(ev) => set({ ...e, role: ev.target.value })} />
                </Field>
              </TwoCol>
              <DateRange entry={e} set={set} />
              <Field label="Mô tả (mỗi dòng một gạch đầu dòng)">
                <Textarea rows={4} value={e.bullets.join("\n")} onChange={(ev) => set({ ...e, bullets: ev.target.value.split("\n") })} />
              </Field>
            </>
          )}
        />
      )
    case "awards":
    case "certificates":
      return (
        <EntryListEditor<DatedLineEntry>
          entries={section.data.entries}
          onChange={(entries) => update({ entries })}
          makeNew={() => ({ id: newId("dl"), date: "", title: "" })}
          render={(e, set) => (
            <TwoCol>
              <Field label="Thời gian">
                <Input value={e.date} onChange={(ev) => set({ ...e, date: ev.target.value })} />
              </Field>
              <Field label="Nội dung">
                <Input value={e.title} onChange={(ev) => set({ ...e, title: ev.target.value })} />
              </Field>
            </TwoCol>
          )}
        />
      )
    case "skills":
      return (
        <EntryListEditor<SkillEntry>
          entries={section.data.entries}
          onChange={(entries) => update({ entries })}
          makeNew={() => ({ id: newId("skl"), name: "", description: "" })}
          render={(e, set) => (
            <>
              <Field label="Tên kỹ năng">
                <Input value={e.name} onChange={(ev) => set({ ...e, name: ev.target.value })} />
              </Field>
              <Field label="Mô tả">
                <Input value={e.description} onChange={(ev) => set({ ...e, description: ev.target.value })} />
              </Field>
            </>
          )}
        />
      )
    default:
      return null
  }
}

// ---------------------------------------------------------------------------
// Small form building blocks
// ---------------------------------------------------------------------------

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      {children}
    </div>
  )
}

function TwoCol({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-2 gap-2">{children}</div>
}

function DateRange<T extends { startDate: string; endDate: string }>({
  entry,
  set,
}: {
  entry: T
  set: (e: T) => void
}) {
  return (
    <TwoCol>
      <Field label="Bắt đầu">
        <Input value={entry.startDate} onChange={(ev) => set({ ...entry, startDate: ev.target.value })} />
      </Field>
      <Field label="Kết thúc">
        <Input value={entry.endDate} onChange={(ev) => set({ ...entry, endDate: ev.target.value })} />
      </Field>
    </TwoCol>
  )
}

/** Generic add/remove/edit list for multi-entry sections. */
function EntryListEditor<T extends { id: string }>({
  entries,
  onChange,
  makeNew,
  render,
}: {
  entries: T[]
  onChange: (entries: T[]) => void
  makeNew: () => T
  render: (entry: T, set: (e: T) => void) => React.ReactNode
}) {
  return (
    <div className="space-y-3">
      {entries.map((entry, i) => (
        <div key={entry.id} className="space-y-2 rounded-md border p-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">
              Mục {i + 1}
            </span>
            <Button
              variant="ghost"
              size="icon"
              className="size-6"
              onClick={() => onChange(entries.filter((e) => e.id !== entry.id))}
            >
              <Trash2 className="size-3.5" />
            </Button>
          </div>
          {render(entry, (updated) =>
            onChange(entries.map((e) => (e.id === entry.id ? updated : e)))
          )}
        </div>
      ))}
      <Button
        variant="outline"
        size="sm"
        className="w-full"
        onClick={() => onChange([...entries, makeNew()])}
      >
        <Plus className="size-4" /> Thêm mục
      </Button>
    </div>
  )
}
