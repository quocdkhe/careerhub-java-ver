# CV Creator — Adding a New Template

Two distinct cases. Decide which one you're in first:

- **Case A — new look, existing structure.** The layout skeleton already
  exists (one-column / two-column / elegant) and you only want different
  defaults (colors, font) and/or a different section→slot mapping.
  → *Config only, ~15 minutes, no new components.*
- **Case B — new structure.** The skeleton itself is new (different rows,
  a new kind of header, a grid nothing currently renders).
  → *Config + one new hard-coded React component.*

Never make structure configurable from JSON. A template's JSON **selects** a
structure and parameterizes it (style, slot mapping, columns) — the pixel
layout lives in the component. This is a deliberate scope decision to avoid
building a generic layout engine.

## Case A: new template on an existing structure

1. Append one entry to `TEMPLATES` in
   [../templates/config.ts](../templates/config.ts):
   - `id` — stable string, never reused (it's persisted in the DB).
   - `name` — display name shown on the toolbar button.
   - `structureType` — one of the existing structures.
   - `defaultStyle` — the preset applied when the user switches to it.
   - `rows` — the slot topology. Reuse the existing structure's row/slot
     **ids** (the component may special-case them, e.g. `header` in
     elegant, `sidebar` in two-column) but remap `sectionTypes` freely.
   - `defaultSlotId` — fallback slot for unmapped/future section types.
   - `thumbnail` (optional) — see "Adding a thumbnail" below.
2. Done. The toolbar button, layout editor, slot-constrained drag
   reordering, style panel, PDF export, and the `/tao-cv` gallery all derive
   from this config.

## Case B: new structure

1. **Study the reference images first** (put them in
   `.agents/cv-creator/<template-id>/`, including a `*-layout.png` showing
   the row/slot topology). Derive: rows, slots per row, which section types
   belong to each slot, and each slot's visual `columns` count.
2. **Extend the union** in [../types.ts](../types.ts):
   `StructureType = "one-column" | "two-column" | "elegant" | "senior" | "<new>"`.
3. **Add the template config** to `TEMPLATES` (same fields as Case A, with
   `structureType: "<new>"`). Set `columns` on any slot whose sections
   render side by side — the layout editor mirrors the CV from this field
   automatically.
4. **Write the component** `../templates/<New>Template.tsx`, using
   `ElegantTemplate.tsx` (multi-column) or `SeniorTemplate.tsx`
   (single-column, stacked rows) as the model:
   - Props: `{ sections, style, template }`.
   - Start with `resolveTheme(style)` and use ONLY its values for colors —
     never hardcode an accent; honor the null-`secondaryColor` fallback and
     `onPrimary` for text on colored surfaces.
   - Filter `visible`, sort by `order`, pick sections per slot from
     `template.rows` (or `slotOf()`), and deal multi-column slots row-major
     by `index % columns` — this must match the layout editor's grid.
   - Render unknown section types as `null` (forward compatibility), and
     give every section type *some* rendering even if the slot mapping says
     it can't appear — a future template variant may remap it.
   - **Tag every rendered section's outer element with
     `data-section-id={section.id}`.** This is how the content editor's
     click-to-highlight sync finds a section's block in the preview
     ([../components/PreviewPanel.tsx](../components/PreviewPanel.tsx) reads
     these attributes to apply the highlight ring and to scroll a section
     into view when its accordion row opens). Skipping this on a new
     structure silently breaks highlight sync for that template only — it's
     not caught by typecheck.
   - ⚠️ **Inline hex styles only** inside the component (no Tailwind
     classes): html2canvas crashes on Tailwind v4's `oklch()` colors during
     PDF export. Size in `em` so the `fontSize` steps scale everything.
5. **Wire the render**: add a branch for the new `structureType` in
   [../components/CvRenderer.tsx](../components/CvRenderer.tsx) (the single
   pure renderer used by both the live preview and the `/tao-cv` gallery's
   preview modal — this is the only place structure components are
   selected). No changes needed to `PreviewPanel` or the gallery modal
   themselves.
6. **Add a thumbnail** — see below. Not required to function (falls back to
   a placeholder icon), but expected for anything shipped.
7. **Verify** (what we did for elegant and senior):
   - `npm run typecheck`.
   - Temporarily set `INITIAL_DOC.templateId` to the new id, run `npm run
     dev`, screenshot `http://localhost:3000/create-cv` with headless
     Chrome, compare against the reference; revert the default.
   - Switch templates back and forth — content must survive unchanged.
   - Check the Bố cục tab mirrors the CV, export a PDF, and click through
     the content editor's accordion to confirm each section highlights the
     right block in the preview.

## Adding a thumbnail

Thumbnails show up in three places, all reading `CvTemplate.thumbnail`
directly — no separate wiring per surface: the "Mẫu CV" tab
([../components/TemplatePanel.tsx](../components/TemplatePanel.tsx)), the
`/tao-cv` gallery grid, and that gallery's preview modal.

1. Drop a `.webp` screenshot of the rendered template into
   `../thumbnails/` (e.g. `thumbnail-<template-id>.webp`). Portrait
   (A4-ish) aspect ratio, cropped from the top — all three surfaces render
   it with `object-cover object-top` inside a fixed-aspect box, so the top
   of the CV (header/photo) should be what's visible if it gets cropped.
2. Import it as a static asset and assign it in `config.ts`:
   ```ts
   import thumbnailNew from "../thumbnails/thumbnail-<template-id>.webp"
   // ...
   { id: "<template-id>", thumbnail: thumbnailNew, ... }
   ```
3. `thumbnail` is optional on `CvTemplate` — templates without one render a
   tinted `FileText` icon placeholder (colored from `defaultStyle.primaryColor`)
   everywhere a thumbnail would go, so there's no broken-image state while a
   template is still being designed.

## Rules that keep the system sound

- **Section types are a closed set.** Adding one is its own change: extend
  `SectionType` + `SectionDataMap`, add a form in `SectionEditor.tsx`, add a
  renderer case in every template, and map it into each template's slots
  (or rely on `defaultSlotId`).
- **Users reorder within a slot only.** Never add cross-slot dragging per
  template; if a section should live elsewhere, change the template's slot
  mapping in config.
- **Switching templates must never touch `sections`.** Any new reducer
  action that mutates content and presentation together is a design smell.
- **No per-section style overrides, no new `CvStyle` fields without need.**
  Style stays a small set of named parameters every template knows how to
  interpret.
- **Existing DB rows must keep rendering** after your change — see
  [database.md](database.md): new ids are additive, unknown types fall into
  `defaultSlotId`, renderers ignore what they don't know.
