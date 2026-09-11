"use client"

import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core"
import {
  restrictToParentElement,
  restrictToVerticalAxis,
} from "@dnd-kit/modifiers"
import {
  SortableContext,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { GripVertical } from "lucide-react"

import { cn } from "@/lib/utils"

import { getTemplate, slotOf } from "../templates/config"
import { useCv } from "../state/cv-state"
import type { AnyCvSection, LayoutSlot } from "../types"

/**
 * Layout editor: shows the active layout's fixed row/slot topology and lets
 * the user drag-reorder sections WITHIN their slot only. Placement across
 * slots/rows/columns is fixed by the layout config — each slot is its own
 * DndContext, so a card physically cannot be dropped anywhere else.
 */
export function LayoutPanel() {
  const { doc } = useCv()
  const template = getTemplate(doc.templateId)
  const ordered = [...doc.sections].sort((a, b) => a.order - b.order)

  return (
    <div className="space-y-3">
      <p className="text-xs text-muted-foreground">
        Kéo thả để sắp xếp các mục trong cùng một khu vực. Không thể di chuyển
        mục sang khu vực khác — vị trí khu vực do bố cục quy định.
      </p>
      {template.rows.map((row) => (
        <div key={row.id} className="flex gap-2">
          {row.slots.map((slot) => (
            <SlotBox
              key={slot.id}
              slot={slot}
              sections={ordered.filter(
                (s) => slotOf(template, s.type).id === slot.id
              )}
            />
          ))}
        </div>
      ))}
    </div>
  )
}

function SlotBox({
  slot,
  sections,
}: {
  slot: LayoutSlot
  sections: AnyCvSection[]
}) {
  const { dispatch } = useCv()
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (over && active.id !== over.id) {
      dispatch({
        type: "REORDER_IN_SLOT",
        activeId: String(active.id),
        overId: String(over.id),
      })
    }
  }

  // Mimic the CV: the slot's sections are dealt row-major into the same
  // column count the template renders with, so a card's cell in this grid
  // is exactly where the section sits on the CV. Multi-column slots allow
  // dragging in both directions.
  const columns = Math.min(slot.columns ?? 1, Math.max(sections.length, 1))
  const multiColumn = columns > 1

  return (
    <div
      className="min-w-0 rounded-lg bg-muted p-2"
      style={{ flex: slot.weight ?? 1 }}
    >
      <div className="mb-1.5 px-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
        {slot.label}
      </div>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        modifiers={
          multiColumn
            ? [restrictToParentElement]
            : [restrictToVerticalAxis, restrictToParentElement]
        }
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={sections.map((s) => s.id)}
          strategy={multiColumn ? rectSortingStrategy : verticalListSortingStrategy}
        >
          <div
            className="grid gap-1.5"
            style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
          >
            {sections.map((section) => (
              <SortableCard key={section.id} section={section} />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  )
}

function SortableCard({ section }: { section: AnyCvSection }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: section.id })

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      className={cn(
        "flex cursor-grab items-center gap-1.5 rounded-md border bg-background px-2 py-2.5 text-xs shadow-xs select-none",
        isDragging && "relative z-10 cursor-grabbing shadow-md",
        !section.visible && "opacity-40"
      )}
      {...attributes}
      {...listeners}
    >
      <GripVertical className="size-3.5 shrink-0 text-muted-foreground" />
      <span className="truncate">{section.title}</span>
    </div>
  )
}
