CREATE TABLE epi_requests (
    id            UUID        NOT NULL DEFAULT gen_random_uuid(),
    employee_id   UUID        NOT NULL,
    epi_id        UUID        NOT NULL,
    reason        TEXT        NOT NULL,
    status        VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    response_note TEXT,
    handled_by    UUID,
    handled_at    TIMESTAMP,
    created_at    TIMESTAMP   NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMP   NOT NULL DEFAULT NOW(),

    CONSTRAINT pk_epi_requests          PRIMARY KEY (id),
    CONSTRAINT fk_epi_requests_employee FOREIGN KEY (employee_id) REFERENCES employees (id),
    CONSTRAINT fk_epi_requests_epi      FOREIGN KEY (epi_id)      REFERENCES epis (id)
);

CREATE INDEX idx_epi_requests_employee_id ON epi_requests (employee_id);
CREATE INDEX idx_epi_requests_epi_id      ON epi_requests (epi_id);
CREATE INDEX idx_epi_requests_status      ON epi_requests (status);

CREATE TRIGGER trg_epi_requests_updated_at
    BEFORE UPDATE ON epi_requests
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
