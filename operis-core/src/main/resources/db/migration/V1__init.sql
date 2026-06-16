CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE sectors (
                         id           UUID         NOT NULL DEFAULT gen_random_uuid(),
                         sector_name  VARCHAR(150) NOT NULL,
                         description  TEXT,
                         active       BOOLEAN      NOT NULL DEFAULT TRUE,
                         created_by   UUID,
                         created_at   TIMESTAMP    NOT NULL DEFAULT NOW(),
                         updated_at   TIMESTAMP    NOT NULL DEFAULT NOW(),

                         CONSTRAINT pk_sectors      PRIMARY KEY (id),
                         CONSTRAINT uq_sectors_name UNIQUE (sector_name)
);

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_sectors_updated_at
    BEFORE UPDATE ON sectors
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();