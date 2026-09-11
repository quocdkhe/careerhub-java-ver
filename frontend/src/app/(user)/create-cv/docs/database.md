# CV Creator — Database Persistence Strategy

What the backend stores when the PoC grows a save/load feature.

## What gets persisted vs. what stays in code

| Piece | Where | Why |
|---|---|---|
| `sections` (content) | DB | user data |
| `style` (chosen presentation params) | DB | user data |
| `template_id` (selection) | DB | user data — just a string |
| `CvTemplate` configs (rows/slots/columns, defaultStyle) | **application code** | they reference React components; shipping a template is a code deploy anyway |

The DB never stores layout structure. That is the key to painless template
evolution (see [template-guide.md](template-guide.md)).

## Recommended schema (single table, JSONB)

```sql
CREATE TABLE cvs (
  id             BIGSERIAL PRIMARY KEY,
  user_id        BIGINT NOT NULL REFERENCES users(id),
  name           VARCHAR(255) NOT NULL DEFAULT 'CV của tôi',
  template_id    VARCHAR(50)  NOT NULL DEFAULT 'one-column-basic-1',
  sections       JSONB NOT NULL DEFAULT '[]',   -- CvSection[]
  style          JSONB NOT NULL DEFAULT '{}',   -- CvStyle
  schema_version SMALLINT NOT NULL DEFAULT 1,   -- for lazy data migrations
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_cvs_user ON cvs(user_id);
```

Why this shape:

- A CV is loaded and saved as **one unit** — one row read, one row write;
  matches the editor's whole-document reducer state exactly. Autosave is a
  single UPDATE.
- Content and presentation stay separate **columns**, mirroring the frontend
  separation: changing `template_id`/`style` never rewrites `sections`.
- No JOINs, no reassembly, trivial optimistic concurrency (compare
  `updated_at` or add a `version` counter).

Validation: JSONB can't enforce per-section shapes in DDL — validate at the
API boundary with the same schema the frontend uses (Zod on Node, or Bean
Validation + a JSON-schema library on Spring).

## Alternatives considered

### One row per section (`cvs` + `cv_sections` child table)

```sql
cv_sections(id, cv_id FK, type, "order", visible, title, data JSONB)
```

- ✅ SQL-queryable by section type across users (e.g. candidate search by
  skills, analytics on work experience).
- ✅ Per-section UPDATEs; row-level concurrency for collaborative editing.
- ❌ Reorder = N row updates in a transaction; every load is a JOIN +
  reassembly; more moving parts for a document always edited as a whole.
- **Verdict:** only worth it if cross-CV querying of section *content*
  becomes a real feature. Cheaper middle ground first:
  `CREATE INDEX ON cvs USING GIN (sections jsonb_path_ops)` for occasional
  containment queries.

### Separate `cv_styles` table

Not worth it — style is a tiny fixed object, 1:1 with the CV. If "saved
style presets" become a feature later, add a `style_presets(user_id, name,
style JSONB)` table then; the `cvs.style` column is unaffected.

## Forward compatibility

- **New template / new structure:** zero migration — `template_id` is an
  opaque string and `sections` carries no layout info. Any stored CV renders
  through any template immediately (unmapped section types fall into the
  template's `defaultSlotId` slot).
- **New section type:** old rows simply don't contain it; renderers ignore
  unknown types instead of throwing, so rolling code back with newer data in
  the DB degrades gracefully.
- **Breaking change to a section's `data` shape:** bump `schema_version` and
  lazy-migrate on read (or a one-off batch UPDATE with `jsonb_set`).
- **Removed/renamed template id:** keep an alias map in code
  (`old-id → new-id`) applied on load, so old rows keep working without a
  data migration.
