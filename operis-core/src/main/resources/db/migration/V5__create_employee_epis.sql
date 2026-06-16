CREATE TABLE employee_epis (
    id              UUID        NOT NULL DEFAULT gen_random_uuid(),
    employee_id     UUID        NOT NULL,
    epi_id          UUID        NOT NULL,
    registered_by   UUID        NOT NULL,
    delivery_date   DATE        NOT NULL,
    expiration_date DATE        NOT NULL,
    status          VARCHAR(20) NOT NULL DEFAULT 'VALID',
    notes           TEXT,
    returned_at     TIMESTAMP,
    return_reason   VARCHAR(20),
    active          BOOLEAN     NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMP   NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMP   NOT NULL DEFAULT NOW(),

    CONSTRAINT pk_employee_epis          PRIMARY KEY (id),
    CONSTRAINT fk_employee_epis_employee FOREIGN KEY (employee_id) REFERENCES employees (id),
    CONSTRAINT fk_employee_epis_epi      FOREIGN KEY (epi_id)      REFERENCES epis (id),
    CONSTRAINT ck_employee_epis_validity CHECK (expiration_date >= delivery_date)
);

CREATE INDEX idx_employee_epis_employee_id ON employee_epis (employee_id);
CREATE INDEX idx_employee_epis_epi_id      ON employee_epis (epi_id);
CREATE INDEX idx_employee_epis_status      ON employee_epis (status);

CREATE TRIGGER trg_employee_epis_updated_at
    BEFORE UPDATE ON employee_epis
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
