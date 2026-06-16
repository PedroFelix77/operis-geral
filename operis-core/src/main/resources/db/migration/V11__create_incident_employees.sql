CREATE TABLE incident_employees (
    id                   UUID        NOT NULL DEFAULT gen_random_uuid(),
    incident_id          UUID        NOT NULL,
    employee_id          UUID        NOT NULL,
    role                 VARCHAR(30) NOT NULL,
    had_injury           BOOLEAN     NOT NULL DEFAULT FALSE,
    injury_description   TEXT,
    affected_body_part   VARCHAR(100),
    had_leave            BOOLEAN     NOT NULL DEFAULT FALSE,
    leave_days           INTEGER,
    expected_return_date DATE,
    observations         TEXT,
    created_at           TIMESTAMP   NOT NULL DEFAULT NOW(),
    updated_at           TIMESTAMP   NOT NULL DEFAULT NOW(),

    CONSTRAINT pk_incident_employees            PRIMARY KEY (id),
    CONSTRAINT uq_incident_employees            UNIQUE (incident_id, employee_id),
    CONSTRAINT fk_incident_employees_incident   FOREIGN KEY (incident_id) REFERENCES incidents (id),
    CONSTRAINT fk_incident_employees_employee   FOREIGN KEY (employee_id) REFERENCES employees (id),
    CONSTRAINT ck_incident_employees_leave_days CHECK (leave_days IS NULL OR leave_days >= 0)
);

CREATE INDEX idx_incident_employees_incident_id ON incident_employees (incident_id);
CREATE INDEX idx_incident_employees_employee_id ON incident_employees (employee_id);

CREATE TRIGGER trg_incident_employees_updated_at
    BEFORE UPDATE ON incident_employees
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
