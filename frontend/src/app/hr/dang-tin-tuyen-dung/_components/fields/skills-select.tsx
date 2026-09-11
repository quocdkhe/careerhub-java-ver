"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from "@/components/ui/combobox"

import taxonomies from "../../taxonomies.json"

// The taxonomy file contains raw, case-inconsistent duplicates. Dedupe by a
// lowercase key (keeping the first casing) and sort so the picker is clean.
export const skillOptions = Array.from(
  new Map(
    (taxonomies as string[])
      .map((skill) => skill.trim())
      .filter(Boolean)
      .map((skill) => [skill.toLowerCase(), skill] as const)
  ).values()
).sort((first, second) => first.localeCompare(second))

interface SkillsSelectProps {
  className?: string
  disabled?: boolean
  excludedSkills?: string[]
  onChange: (value: string[]) => void
  placeholder?: string
  value: string[]
}

export function SkillsSelect({
  className,
  disabled,
  excludedSkills,
  onChange,
  placeholder,
  value,
}: SkillsSelectProps) {
  const anchor = useComboboxAnchor()
  const items = React.useMemo(() => {
    if (!excludedSkills || excludedSkills.length === 0) return skillOptions

    const excluded = new Set(excludedSkills)
    return skillOptions.filter((skill) => !excluded.has(skill))
  }, [excludedSkills])

  return (
    <Combobox
      multiple
      autoHighlight
      items={items}
      disabled={disabled}
      value={value}
      onValueChange={onChange}
    >
      <ComboboxChips ref={anchor} className={cn("min-h-9", className)}>
        <ComboboxValue>
          {(values: string[]) => (
            <React.Fragment>
              {values.map((skill) => (
                <ComboboxChip key={skill} aria-label={skill}>
                  {skill}
                </ComboboxChip>
              ))}
              <ComboboxChipsInput
                disabled={disabled}
                placeholder={values.length === 0 ? placeholder : ""}
              />
            </React.Fragment>
          )}
        </ComboboxValue>
      </ComboboxChips>
      <ComboboxContent anchor={anchor}>
        <ComboboxEmpty>Không tìm thấy kỹ năng phù hợp.</ComboboxEmpty>
        <ComboboxList>
          {(skill: string) => (
            <ComboboxItem key={skill} value={skill}>
              {skill}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
