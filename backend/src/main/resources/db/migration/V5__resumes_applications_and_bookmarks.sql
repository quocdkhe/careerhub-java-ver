-- Resumes, applications, CVs, following_companies, following_jobs, saved_talents.
-- Ported from .NET EF Core schema (careerhub-net).

CREATE TABLE resumes (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at        TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at        TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    created_by        TEXT,
    updated_by        TEXT,

    user_id           UUID NOT NULL,
    file_url          TEXT,
    is_public         BOOLEAN NOT NULL,
    resume_embedding  vector,
    file_name         TEXT,
    cv_raw_text       TEXT,
    parsed_cv         JSONB,

    CONSTRAINT fk_resumes_user
        FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE INDEX idx_resumes_user_id ON resumes (user_id);

CREATE TABLE applications (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at     TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at     TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    created_by     TEXT,
    updated_by     TEXT,

    resume_id      UUID,
    job_id         UUID NOT NULL,
    cover_letter   TEXT,
    status         VARCHAR(50),
    match_score    NUMERIC,
    ai_suggestion  TEXT,
    applied_at     TIMESTAMPTZ,
    email          VARCHAR(255) NOT NULL,
    name           VARCHAR(255) NOT NULL,
    phone          VARCHAR(20) NOT NULL,
    score_details  JSONB,
    scored_at      TIMESTAMPTZ,

    CONSTRAINT fk_applications_job
        FOREIGN KEY (job_id) REFERENCES jobs (id) ON DELETE CASCADE,
    CONSTRAINT fk_applications_resume
        FOREIGN KEY (resume_id) REFERENCES resumes (id)
);

CREATE INDEX idx_applications_job_id ON applications (job_id);
CREATE INDEX idx_applications_resume_id ON applications (resume_id);

CREATE TABLE cvs (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at      TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    created_by      TEXT,
    updated_by      TEXT,

    user_id         UUID NOT NULL,
    name            VARCHAR(255) NOT NULL DEFAULT 'CV của tôi',
    template_id     VARCHAR(50) NOT NULL DEFAULT 'one-column-basic-1',
    sections        JSONB NOT NULL DEFAULT '[]'::jsonb,
    style           JSONB NOT NULL DEFAULT '{}'::jsonb,
    schema_version  SMALLINT NOT NULL DEFAULT 1,

    CONSTRAINT fk_cvs_user
        FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE INDEX idx_cvs_user_id ON cvs (user_id);

CREATE TABLE following_companies (
    user_id     UUID NOT NULL,
    company_id  UUID NOT NULL,

    PRIMARY KEY (user_id, company_id),
    CONSTRAINT fk_following_companies_user
        FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_following_companies_company
        FOREIGN KEY (company_id) REFERENCES companies (id) ON DELETE CASCADE
);

CREATE INDEX idx_following_companies_company_id ON following_companies (company_id);

CREATE TABLE following_jobs (
    job_id   UUID NOT NULL,
    user_id  UUID NOT NULL,

    PRIMARY KEY (job_id, user_id),
    CONSTRAINT fk_following_jobs_job
        FOREIGN KEY (job_id) REFERENCES jobs (id) ON DELETE CASCADE,
    CONSTRAINT fk_following_jobs_user
        FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE INDEX idx_following_jobs_user_id ON following_jobs (user_id);

CREATE TABLE saved_talents (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at  TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    created_by  TEXT,
    updated_by  TEXT,

    hr_user_id  UUID NOT NULL,
    resume_id   UUID NOT NULL,
    company_id  UUID NOT NULL,
    note        VARCHAR(2000),

    CONSTRAINT fk_saved_talents_hr_user
        FOREIGN KEY (hr_user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_saved_talents_resume
        FOREIGN KEY (resume_id) REFERENCES resumes (id) ON DELETE CASCADE
);

CREATE INDEX idx_saved_talents_resume_id ON saved_talents (resume_id);
CREATE UNIQUE INDEX uq_saved_talents_hr_user_resume ON saved_talents (hr_user_id, resume_id);
