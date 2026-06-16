CREATE TABLE epis (
    id          UUID         NOT NULL DEFAULT gen_random_uuid(),
    name        VARCHAR(150) NOT NULL,
    description TEXT,
    ca_number   VARCHAR(20),
    active      BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMP    NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMP    NOT NULL DEFAULT NOW(),

    CONSTRAINT pk_epis PRIMARY KEY (id)
);

CREATE INDEX idx_epis_active ON epis (active);

CREATE TRIGGER trg_epis_updated_at
    BEFORE UPDATE ON epis
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
