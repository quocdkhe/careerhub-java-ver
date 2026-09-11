# CV Creator PoC

TopCV-style CV builder at `/create-cv`: enter content once, switch between
templates (Một cột / Hai cột / Thanh lịch) without losing content, edit
content + layout + global style live, export to PDF.

Documentation lives in [docs/](docs/):

- **[docs/overview.md](docs/overview.md)** — what was built: architecture
  principles, every JSON shape (`CvSection`, `CvStyle`, `CvTemplate` with
  rows/slots/columns), the three templates, editor panels, state, PDF export.
- **[docs/database.md](docs/database.md)** — persistence strategy:
  recommended single-table JSONB schema, alternatives with pros/cons,
  forward compatibility (new templates/structures/section types need no
  data migration).
- **[docs/template-guide.md](docs/template-guide.md)** — how to add a new
  template: config-only restyle vs. new hard-coded structure component,
  step-by-step checklist and the rules that keep content ≠ presentation.

## File map

```
create-cv/
├── page.tsx                    # three-tab editor page (Nội dung / Bố cục / Kiểu dáng)
├── layout.tsx                  # loads the 4 offered Google Fonts (next/font)
├── types.ts                    # CvSection / CvStyle / CvTemplate / CvDocument
├── sample-cv.ts                # fixed sample dataset (the only content source)
├── state/cv-state.tsx          # reducer + context (single source of truth)
├── templates/
│   ├── config.ts               # TEMPLATES registry (row/slot topology), slotOf()
│   ├── shared.tsx              # resolveTheme(), shared bits
│   ├── OneColumnTemplate.tsx   # structure #1 (hard-coded)
│   ├── TwoColumnTemplate.tsx   # structure #2 (hard-coded)
│   └── ElegantTemplate.tsx     # structure #3 (hard-coded)
├── components/
│   ├── ContentPanel.tsx        # content editor: edit / rename / hide sections
│   ├── LayoutPanel.tsx         # layout editor: drag within slot, mirrors CV grid
│   ├── SectionEditor.tsx       # per-type content forms
│   ├── StylePanel.tsx          # font / size / line-height / colors
│   └── PreviewPanel.tsx        # live A4 preview (derived from state)
├── lib/
│   └── color.ts                # lighten/darken/contrast/deriveSecondary
└── docs/                       # overview, database, template guide
```

PDF export is server-side via Puppeteer: `app/api/cv/export-pdf/route.ts` renders
`app/cv-print/[token]/page.tsx` (a bare copy of the CV, outside the site's normal
layout) in headless Chrome and returns `page.pdf()`. See docs/overview.md.

Reference screenshots for each template are in `.agents/cv-creator/`.
