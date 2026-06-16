CREATE TABLE occupational_exams (
    id              UUID        NOT NULL DEFAULT gen_random_uuid(),
    employee_id     UUID        NOT NULL,
    registered_by   UUID        NOT NULL,
    type            VARCHAR(20) NOT NULL,
    completion_date DATE        NOT NULL,
    expiration_date DATE        NOT NULL,
    result          VARCHAR(30) NOT NULL,
    doctor_name     VARCHAR(150),
    doctor_crm      VARCHAR(20),
    observations    TEXT,
    active          BOOLEAN     NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMP   NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMP   NOT NULL DEFAULT NOW(),

    CONSTRAINT pk_occupational_exams           PRIMARY KEY (id),
    CONSTRAINT fk_occupational_exams_employee  FOREIGN KEY (employee_id) REFERENCES employees (id),
    CONSTRAINT ck_occupational_exams_validity  CHECK (expiration_date >= completion_date)
);

CREATE INDEX idx_occupational_exams_employee_id ON occupational_exams (employee_id);
CREATE INDEX idx_occupational_exams_type        ON occupational_exams (type);

CREATE TRIGGER trg_occupational_exams_updated_at
    BEFORE UPDATE ON occupational_exams
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
