# CV Creator — Overview

A CareerHub-style CV builder at route `/create-cv`: the user enters CV content
**once**, switches freely between visual templates, edits content and global
style live, and saves/exports the result. A companion gallery at `/tao-cv`
lets users start a new CV from a template + sample content. Reference
screenshots live in `.agents/cv-creator/`.

## Core principle: content ≠ presentation

The whole editor state is one `CvDocument` ([../types.ts](../types.ts)):

```
CvDocument
├── id: string | null       ← persisted row id (null = unsaved draft)
├── name: string            ← CV name, shown in the toolbar and "My CVs" list
├── sections: CvSection[]   ← CONTENT  (what the CV says)
├── templateId: string      ← PRESENTATION (which layout renders it)
└── style: CvStyle          ← PRESENTATION (font, sizes, colors)
```

`SET_TEMPLATE` swaps only `templateId` + `style`; the sections array is never
touched, so switching templates can never lose or reformat content.

## Data model

### `CvSection` — shared envelope

```jsonc
{
  "id": "sec-experience",
  "type": "work_experience",      // one of 14 closed SectionType values
  "order": 5,                     // position within the whole CV
  "visible": true,                // hidden sections are kept, not deleted
  "title": "Kinh nghiệm làm việc",// user-editable heading
  "data": { /* type-specific payload, see ../types.ts SectionDataMap */ }
}
```

`SectionType` (closed set, users cannot add types): `avatar`,
`business_card`, `contact_info`, `career_objective`, `work_experience`,
`education`, `skills`, `projects`, `awards`, `certificates`, `activities`,
`references`, `hobbies`, `additional_info`.

Each type has a fixed VI/EN display label pair
(`SECTION_TYPE_LABELS`/`SECTION_TYPE_LABELS_EN` in [../types.ts](../types.ts)),
independent of the user-editable `title` — the accordion header in the
content editor always shows the fixed type label, never the user's custom
heading, so renaming a section's heading can't relabel its own tab.

Sample datasets: [../sample-cv.ts](../sample-cv.ts) exports
`SAMPLE_CONTENT_PRESETS`, three ready-made content sets ("Nhân viên kinh
doanh", "Lập trình viên", "Nhân viên bán hàng") used to seed a new CV from
the `/tao-cv` gallery.

### `CvStyle` — a fixed set of named parameters, NOT a CSS DSL

```jsonc
{
  "fontFamily": "var(--font-cv-roboto)",  // one of 4 fonts from layout.tsx
  "fontSize": "medium",                   // small | medium | large | xlarge
  "lineHeight": 1.4,                      // continuous 1.0–2.0
  "primaryColor": "#a4293a",              // headings, icons, rules, sidebar bg
  "secondaryColor": null                  // hex, or null → derived from primary
}
```

Templates interpret these via `resolveTheme()`
([../templates/shared.tsx](../templates/shared.tsx)): a null
`secondaryColor` becomes a lighten/darken of primary, and text on
primary-colored surfaces uses a luminance-based contrast color — so any
picked color stays readable and nothing is ever unstyled.

### `CvTemplate` — JSON selects a layout, it does not describe one

A template = `structureType` (picks a hard-coded React component) +
`defaultStyle` preset + a fixed row/slot topology + an optional thumbnail:

```jsonc
{
  "id": "elegant",
  "name": "Thanh lịch",
  "structureType": "elegant",
  "thumbnail": /* StaticImageData, imported from ../thumbnails/*.webp */,
  "defaultStyle": { ... },
  "rows": [
    { "id": "info", "slots": [
      { "id": "info", "label": "Thông tin – Học vấn – Kỹ năng",
        "sectionTypes": ["contact_info", "education", "skills"],
        "columns": 3 }                     // dealt into 3 visual columns
    ]},
    ...
  ],
  "defaultSlotId": "misc"                  // where unknown future types land
}
```

- **Slots hold section TYPES.** Which slot a section renders in is fixed by
  the layout config; the user only reorders sections *within* a slot.
- **`columns`** (default 1) deals a slot's sections row-major into N visual
  columns — both the CV renderer and the layout editor read it, so the
  editor's card grid mirrors the CV cell-for-cell.
- **`weight`** sizes slots side-by-side within a row.
- **`thumbnail`** is optional; templates without one fall back to a tinted
  icon placeholder everywhere thumbnails are shown (template picker tab,
  `/tao-cv` gallery, gallery preview modal). See
  [template-guide.md](template-guide.md) for adding one.

## The four templates

| id | name | structure | notes |
|---|---|---|---|
| `one-column-basic-1` | Một cột | `OneColumnTemplate` | header (photo \| intro) + single body slot |
| `2-cols-basic` | Hai cột | `TwoColumnTemplate` | primary-colored sidebar (avatar, card, contact, objective, skills, hobbies) + main column with icon headings |
| `elegant` | Thanh lịch | `ElegantTemplate` | header, 3-col info group, timeline experience/projects, 2-col groups below |
| `senior` | Cao cấp | `SeniorTemplate` | stacked business-card / contact / body rows, single column throughout |

Structures are **hard-coded React components** — never generated from JSON.
There is deliberately no generic layout engine.

## Rendering: `CvRenderer`

[../components/CvRenderer.tsx](../components/CvRenderer.tsx) is the pure,
`forwardRef`-able A4 page renderer: given `{ sections, style, template }` it
picks the right structure component and renders exactly one
`CV_PAGE_WIDTH`-wide (794px) node — no context, no editor concerns. It's the
single source of CV pixels, reused by:

- **`PreviewPanel`** (live editor) — wraps `CvRenderer` with the active-section
  highlight `<style>` tag; keeps its own ref only to scroll the active block
  into view.
- **`/cv-print/[token]`** (server component, driven by Puppeteer for PDF
  export — see below) — renders `CvRenderer` directly from the posted
  `CvDocument`, no ref, no editor chrome.
- **The `/tao-cv` gallery's preview modal** — renders a scaled-down,
  non-interactive preview of `SAMPLE_CONTENT_PRESETS` content with no ref.

## Editor UI (page.tsx)

Left panel is an icon rail + expandable panel (click a tab to open it, click
again to close), not a horizontal tab bar. Tabs, in order:

- **Nội dung** ([../components/ContentPanel.tsx](../components/ContentPanel.tsx)):
  per-type forms ([SectionEditor.tsx](../components/SectionEditor.tsx)) to
  edit fields/entries/bullets, add/remove entries, rename headings,
  hide/show sections. No layout concerns.
  - Sections render as a **single-open accordion** (flat list style — no
    per-item card border/rounding, just a `border-b` divider between rows,
    like a settings menu). Only one section's form can be open at a time;
    the currently-open one drives `activeSectionId`.
  - **Form → preview highlight sync**: opening a section's accordion item
    highlights (and scrolls into view) the matching block in the live
    preview, via `data-section-id` attributes on preview blocks and a single
    `activeSectionId` piece of transient UI state. One-way only — no hover
    trigger, no reverse (preview-click) sync, no extra state.
  - Each accordion row's header has the section's fixed type label on the
    left and a **show/hide (eye) toggle** on the right, before the
    expand/collapse chevron — implemented as a non-button element with
    `stopPropagation` so toggling visibility doesn't also expand/collapse
    the row (Radix's `AccordionTrigger` is itself a `<button>`, so a nested
    real `<button>` isn't used there).
  - A VI/EN switch at the top bulk-converts every section's `title` between
    the fixed Vietnamese and English labels (`SET_ALL_TITLES`) — content
    only, never touches the accordion's own (always-Vietnamese) type labels.
  - `AccordionContent` is given `h-auto` (via `cn()`/tailwind-merge, which
    overrides the shared `accordion.tsx` primitive's fixed
    `h-(--radix-accordion-content-height)`) so a section's height grows
    freely when its content changes size while open — e.g. clicking "Thêm
    mục" to add an entry no longer gets clipped by a stale fixed height.
- **Bố cục** ([../components/LayoutPanel.tsx](../components/LayoutPanel.tsx)):
  renders the active template's rows/slots as a mini-map of the CV;
  drag-reorder within a slot only (dnd-kit; each slot is its own DndContext,
  multi-column slots drag in both axes via `rectSortingStrategy`). The
  reducer's `REORDER_IN_SLOT` also rejects cross-slot pairs as a no-op.
- **Mẫu CV** ([../components/TemplatePanel.tsx](../components/TemplatePanel.tsx)):
  thumbnail grid of `TEMPLATES`; picking one dispatches `SET_TEMPLATE`.
- **Kiểu dáng** ([../components/StylePanel.tsx](../components/StylePanel.tsx)):
  font dropdown, size steps, line-height slider, primary/secondary color.
- **Preview** ([../components/PreviewPanel.tsx](../components/PreviewPanel.tsx)):
  A4-sized live render of the same state — purely derived, no copy.
- **Toolbar**: a CV-name input, plus **Tải về dạng PDF** (download only),
  **Lưu bản nháp** (save the document only), and **Hoàn tất và Lưu CV**
  (save the document, then render + upload a PDF — see "Saving and applying"
  below).
- **PDF export** ([../../../api/cv/export-pdf/route.ts](../../../api/cv/export-pdf/route.ts)):
  server-side, via Puppeteer — a real headless Chrome, not a canvas
  rasterizer. The client POSTs the current `CvDocument` (name/templateId/
  sections/style) to this route, which:
  1. Stashes it in an in-memory, single-use token store
     ([../../../../lib/server/pdf-draft-store.ts](../../../../lib/server/pdf-draft-store.ts))
     — kept on `globalThis` because Next dev (Turbopack) can otherwise
     re-evaluate the route's module separately from the page's, silently
     resetting a plain module-level `Map`.
  2. Drives a process-wide Chromium singleton
     ([../../../../lib/server/pdf-browser.ts](../../../../lib/server/pdf-browser.ts),
     also `globalThis`-pinned for the same reason — launching Chromium is
     expensive, so it's reused across requests since this app runs on an
     always-on server, not serverless) to navigate to
     `/cv-print/[token]` and call `page.pdf({ format: "a4", printBackground: true })`.
  3. Returns the PDF bytes with a `Content-Disposition` filename built from
     the CV's name.

  `/cv-print/[token]` ([../../../cv-print](../../../cv-print)) is a plain
  server component — outside `(user)`, so it skips the site header/nav —
  that reads the stashed draft and renders `CvRenderer` directly, styled by
  its own copy of the 4 CV Google Fonts (`cv-print/layout.tsx`, mirroring
  `create-cv/layout.tsx`) plus one rule:
  `[data-section-id] { break-inside: avoid }`. Chrome's print engine honors
  that natively, so a whole section (every template tags its section roots
  with `data-section-id`) never gets sliced across a page boundary — the bug
  the old html2canvas+jsPDF pixel-slicing export had no way to avoid.

## Saving and applying

CVs built in the editor persist to the backend `cvs` table
(`api/candidate/cvs`, see [database.md](database.md)) via
[../../../../api/cv.api.ts](../../../../api/cv.api.ts). Both save actions in
the toolbar upsert the same document (create if `doc.id` is `null`, else
update):

- **Lưu bản nháp** — upserts the document only. Shows a success/error toast.
- **Hoàn tất và Lưu CV** — silently upserts the document first (so nothing is lost even
  if the next step fails), then renders `doc` to a PDF blob via the
  `/api/cv/export-pdf` route (same helper, `fetchCvPdfBlob`, as the download
  button — see "PDF export" above) and uploads it through the **exact same**
  resume
  upload mechanism as a manual "upload from computer" resume
  (`useUploadResumeMutation`, `POST /api/candidate/resumes`) — no separate
  endpoint. This produces a normal `Resume` row usable immediately in
  `POST /api/candidate/applications`. Note: this does not run AI resume
  parsing — nothing in the backend currently populates
  `ResumeEmbedding`/`AiSuggestion`/`MatchScore` for any resume, uploaded or
  builder-generated.

Both save paths invalidate `cvQueryKeys.list`/`detail` so any open "My CVs"
list (in **Quản lý CV**, see below) reflects the change immediately.

Opening `/create-cv?cvId=<id>` loads that CV into the editor
(`LOAD_DOCUMENT`); opening `/create-cv?templateId=<id>` (only when there's no
`cvId`) pre-selects a template for a brand-new document — this is how the
`/tao-cv` gallery hands off into edit mode.

## `/tao-cv` — template gallery

A separate page (`frontend/src/app/(user)/tao-cv/page.tsx`, linked from the
main nav as "Tạo CV") for **starting** a new CV, distinct from the in-editor
"Mẫu CV" tab which **switches** the template of a CV already being edited.
Clicking a template thumbnail opens a modal
(`_components/template-preview-modal.tsx`) with a scaled live preview (left,
fixed-size box, `CvRenderer` at native width scaled down via CSS transform —
deliberately fixed pixel dimensions, not JS-measured, after two failed
attempts at responsive sizing in this codebase) and a choice of
`SAMPLE_CONTENT_PRESETS` (right). Confirming creates a new `cvs` row with
that template + sample content and navigates to `/create-cv?cvId=<new id>`.

## "My CVs" — Quản lý CV page

`frontend/src/app/(user)/tai-khoan-cua-toi/quan-ly-cv/page.tsx` shows a
second table (`_components/cv-builder-table.tsx` /
`cv-builder-columns.tsx`) above the existing uploaded-resume-files table,
listing builder-created CVs from `cvs` with Sửa (→ edit in `/create-cv`) and
Xóa (delete) actions. This is deliberately the same page as uploaded resumes
rather than a new one — both are "things a candidate can apply with," and
"Hoàn tất và Lưu CV" is the bridge that turns a builder CV into an entry on the
resume side of that same page.

## State

Single `useReducer` in [../state/cv-state.tsx](../state/cv-state.tsx).
Actions: `SET_TEMPLATE`, `SET_STYLE`, `TOGGLE_VISIBLE`, `SET_TITLE`,
`SET_ALL_TITLES`, `UPDATE_DATA`, `REORDER_IN_SLOT`, `SET_NAME`,
`LOAD_DOCUMENT` (full-document replace, used when loading an existing CV or
creating a fresh one). Reordering rewrites only the affected slot's `order`
values, preserving interleaving with other slots.

The provider also carries `activeSectionId`/`setActiveSectionId` alongside
the reducer — deliberately *outside* `CvDocument` and the persisted schema,
since it's transient editor UI state (which accordion row is open / which
preview block is highlighted), not CV data.

## Related docs

- [database.md](database.md) — persistence strategy
- [template-guide.md](template-guide.md) — how to add a new template
