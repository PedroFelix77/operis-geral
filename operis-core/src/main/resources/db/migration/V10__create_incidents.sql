CREATE TABLE incidents (
    id                  UUID         NOT NULL DEFAULT gen_random_uuid(),
    sector_id           UUID         NOT NULL,
    registered_by       UUID         NOT NULL,
    title               VARCHAR(255) NOT NULL,
    description         TEXT         NOT NULL,
    classification      VARCHAR(30)  NOT NULL,
    root_cause          TEXT,
    corrective_measures TEXT,
    occurrence_date     DATE         NOT NULL,
    occurrence_time     TIME,
    active              BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at          TIMESTAMP    NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMP    NOT NULL DEFAULT NOW(),

    CONSTRAINT pk_incidents          PRIMARY KEY (id),
    CONSTRAINT fk_incidents_sector   FOREIGN KEY (sector_id) REFERENCES sectors (id)
);

CREATE INDEX idx_incidents_sector_id      ON incidents (sector_id);
CREATE INDEX idx_incidents_classification ON incidents (classification);
CREATE INDEX idx_incidents_active         ON incidents (active);

CREATE TRIGGER trg_incidents_updated_at
    BEFORE UPDATE ON incidents
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
