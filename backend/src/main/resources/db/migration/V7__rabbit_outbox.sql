CREATE TABLE rabbit_outbox (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    exchange_name   TEXT NOT NULL,
    routing_key     TEXT NOT NULL,
    payload         TEXT NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    published_at    TIMESTAMPTZ,
    next_attempt_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    attempts        INTEGER NOT NULL DEFAULT 0,
    last_error      TEXT
);

CREATE INDEX idx_rabbit_outbox_pending
    ON rabbit_outbox (next_attempt_at, created_at)
    WHERE published_at IS NULL;
