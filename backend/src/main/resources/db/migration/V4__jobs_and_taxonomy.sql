-- Jobs, taxonomy (categories, subcategories, levels), and pgvector extension.
-- Ported from .NET EF Core schema (careerhub-net).

CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE job_categories (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at  TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    created_by  TEXT,
    updated_by  TEXT,

    name        TEXT,
    slug        TEXT
);

CREATE UNIQUE INDEX uq_job_categories_slug ON job_categories (slug);

CREATE TABLE job_subcategories (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at   TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at   TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    created_by   TEXT,
    updated_by   TEXT,

    category_id  UUID NOT NULL,
    name         TEXT,
    slug         TEXT,

    CONSTRAINT fk_job_subcategories_category
        FOREIGN KEY (category_id) REFERENCES job_categories (id) ON DELETE CASCADE
);

CREATE INDEX idx_job_subcategories_category_id ON job_subcategories (category_id);
CREATE UNIQUE INDEX uq_job_subcategories_slug ON job_subcategories (slug);

CREATE TABLE job_levels (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at  TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    created_by  TEXT,
    updated_by  TEXT,

    title       TEXT,
    slug        TEXT
);

CREATE UNIQUE INDEX uq_job_levels_slug ON job_levels (slug);

CREATE TABLE jobs (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at              TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at              TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    created_by              TEXT,
    updated_by              TEXT,

    company_id              UUID NOT NULL,
    branch_id               UUID,
    subcategory_id          UUID,
    title                   TEXT,
    responsibilities        TEXT,
    requirements            TEXT,
    benefits                TEXT,
    work_type               VARCHAR(50),
    expired_at              TIMESTAMPTZ,
    tags                    JSONB,
    slug                    TEXT,
    experience_requirement  TEXT,
    parsed_jd               JSONB,
    jd_embedding            vector,
    currency                TEXT,
    education               JSONB,
    is_negotiable           BOOLEAN NOT NULL DEFAULT FALSE,
    salary_max              NUMERIC(18, 2),
    salary_min              NUMERIC(18, 2),
    score_weights           JSONB,

    CONSTRAINT fk_jobs_company
        FOREIGN KEY (company_id) REFERENCES companies (id) ON DELETE CASCADE,
    CONSTRAINT fk_jobs_branch
        FOREIGN KEY (branch_id) REFERENCES company_branches (id),
    CONSTRAINT fk_jobs_subcategory
        FOREIGN KEY (subcategory_id) REFERENCES job_subcategories (id)
);

CREATE INDEX idx_jobs_company_id ON jobs (company_id);
CREATE INDEX idx_jobs_branch_id ON jobs (branch_id);
CREATE INDEX idx_jobs_subcategory_id ON jobs (subcategory_id);
CREATE UNIQUE INDEX uq_jobs_slug ON jobs (slug);

CREATE TABLE job_level_mappings (
    job_id    UUID NOT NULL,
    level_id  UUID NOT NULL,

    PRIMARY KEY (job_id, level_id),
    CONSTRAINT fk_job_level_mappings_job
        FOREIGN KEY (job_id) REFERENCES jobs (id) ON DELETE CASCADE,
    CONSTRAINT fk_job_level_mappings_level
        FOREIGN KEY (level_id) REFERENCES job_levels (id) ON DELETE CASCADE
);

CREATE INDEX idx_job_level_mappings_level_id ON job_level_mappings (level_id);
