-- HR company self-service: branding team photos + company branches. Equivalent to the
-- Company.TeamPhotoUrls jsonb column and the CompanyBranch entity in the old .NET backend.

ALTER TABLE companies
    ADD COLUMN team_photo_urls TEXT;

CREATE TABLE company_branches (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_by        VARCHAR(255),
    updated_by        VARCHAR(255),

    company_id        UUID          NOT NULL REFERENCES companies (id),
    name              VARCHAR(255),
    address           VARCHAR(1024),
    city              VARCHAR(255),
    city_slug         VARCHAR(255)
);

CREATE INDEX idx_company_branches_company_id ON company_branches (company_id);
