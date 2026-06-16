CREATE TABLE employee_trainings (
    id              UUID        NOT NULL DEFAULT gen_random_uuid(),
    employee_id     UUID        NOT NULL,
    training_id     UUID        NOT NULL,
    registered_by   UUID        NOT NULL,
    completion_date DATE        NOT NULL,
    expiration_date DATE        NOT NULL,
    institution     VARCHAR(150),
    status          VARCHAR(20) NOT NULL DEFAULT 'VALID',
    active          BOOLEAN     NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMP   NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMP   NOT NULL DEFAULT NOW(),

    CONSTRAINT pk_employee_trainings           PRIMARY KEY (id),
    CONSTRAINT fk_employee_trainings_employee  FOREIGN KEY (employee_id) REFERENCES employees (id),
    CONSTRAINT fk_employee_trainings_training  FOREIGN KEY (training_id) REFERENCES trainings (id),
    CONSTRAINT ck_employee_trainings_validity  CHECK (expiration_date >= completion_date)
);

CREATE INDEX idx_employee_trainings_employee_id ON employee_trainings (employee_id);
CREATE INDEX idx_employee_trainings_training_id  ON employee_trainings (training_id);
CREATE INDEX idx_employee_trainings_status       ON employee_trainings (status);

CREATE TRIGGER trg_employee_trainings_updated_at
    BEFORE UPDATE ON employee_trainings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
