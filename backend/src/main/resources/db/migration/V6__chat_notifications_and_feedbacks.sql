-- Feedbacks, conversations, messages, notifications.
-- Ported from .NET EF Core schema (careerhub-net).

CREATE TABLE feedbacks (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at    TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    created_by    TEXT,
    updated_by    TEXT,

    user_id       UUID,
    topic         VARCHAR(50) NOT NULL,
    description   TEXT NOT NULL,
    phone         VARCHAR(20),
    email         VARCHAR(255),
    satisfaction  VARCHAR(50),
    status        VARCHAR(50) NOT NULL DEFAULT 'Unseen',

    CONSTRAINT fk_feedbacks_user
        FOREIGN KEY (user_id) REFERENCES users (id)
);

CREATE INDEX idx_feedbacks_user_id ON feedbacks (user_id);

CREATE TABLE conversations (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at              TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at              TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    created_by              TEXT,
    updated_by              TEXT,

    candidate_id            UUID NOT NULL,
    company_id              UUID NOT NULL,
    last_message_at         TIMESTAMPTZ,
    candidate_last_read_at  TIMESTAMPTZ,
    hr_last_read_at         TIMESTAMPTZ,

    CONSTRAINT fk_conversations_candidate
        FOREIGN KEY (candidate_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_conversations_company
        FOREIGN KEY (company_id) REFERENCES companies (id) ON DELETE CASCADE
);

CREATE UNIQUE INDEX uq_conversations_candidate_company ON conversations (candidate_id, company_id);
CREATE INDEX idx_conversations_company_id ON conversations (company_id);

CREATE TABLE messages (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at       TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at       TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    created_by       TEXT,
    updated_by       TEXT,

    conversation_id  UUID NOT NULL,
    sender_id        UUID NOT NULL,
    content          TEXT NOT NULL,

    CONSTRAINT fk_messages_conversation
        FOREIGN KEY (conversation_id) REFERENCES conversations (id) ON DELETE CASCADE,
    CONSTRAINT fk_messages_sender
        FOREIGN KEY (sender_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE INDEX idx_messages_conversation_id ON messages (conversation_id);
CREATE INDEX idx_messages_sender_id ON messages (sender_id);

CREATE TABLE notifications (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at    TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    created_by    TEXT,
    updated_by    TEXT,

    recipient_id  UUID NOT NULL,
    type          VARCHAR(50) NOT NULL,
    title         VARCHAR(255) NOT NULL,
    subtitle      TEXT,
    link          VARCHAR(500),
    is_read       BOOLEAN NOT NULL DEFAULT FALSE,
    read_at       TIMESTAMPTZ,

    CONSTRAINT fk_notifications_recipient
        FOREIGN KEY (recipient_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE INDEX idx_notifications_recipient_is_read_created_at
    ON notifications (recipient_id, is_read, created_at);
