-- Company entity + the HR-registration link on users. Equivalent to the Company.cs +
-- User.CompanyId part of a later EF Core migration in the old .NET backend.

CREATE TABLE companies (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_by        VARCHAR(255),
    updated_by        VARCHAR(255),

    name              VARCHAR(255),
    website_url       VARCHAR(1024),
    tax_code          VARCHAR(50),
    country           VARCHAR(255),
    company_type      VARCHAR(255),
    status            BOOLEAN       NOT NULL DEFAULT FALSE,
    logo_url          VARCHAR(1024),
    cover_photo_url   VARCHAR(1024),
    erc_file_url      VARCHAR(1024),
    overview          TEXT,
    benefits          TEXT,
    team_size         VARCHAR(50),
    slug              VARCHAR(255),

    CONSTRAINT uq_companies_slug UNIQUE (slug)
);

ALTER TABLE users
    ADD COLUMN company_id UUID,
    ADD CONSTRAINT fk_users_company FOREIGN KEY (company_id) REFERENCES companies (id);

CREATE INDEX idx_users_company_id ON users (company_id);
