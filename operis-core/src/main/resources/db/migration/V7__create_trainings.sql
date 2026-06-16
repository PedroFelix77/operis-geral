CREATE TABLE trainings (
    id            UUID         NOT NULL DEFAULT gen_random_uuid(),
    name          VARCHAR(150) NOT NULL,
    description   TEXT,
    workload      INTEGER,
    validity_days INTEGER      NOT NULL,
    mandatory     BOOLEAN      NOT NULL DEFAULT TRUE,
    active        BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMP    NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMP    NOT NULL DEFAULT NOW(),

    CONSTRAINT pk_trainings                PRIMARY KEY (id),
    CONSTRAINT ck_trainings_validity_days  CHECK (validity_days > 0),
    CONSTRAINT ck_trainings_workload       CHECK (workload IS NULL OR workload >= 0)
);

CREATE INDEX idx_trainings_active ON trainings (active);

CREATE TRIGGER trg_trainings_updated_at
    BEFORE UPDATE ON trainings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
