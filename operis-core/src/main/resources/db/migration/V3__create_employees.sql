CREATE TABLE employees (
    id                  UUID         NOT NULL DEFAULT gen_random_uuid(),
    sector_id           UUID         NOT NULL,
    position_id         UUID         NOT NULL,
    user_id             UUID,
    registered_by       UUID         NOT NULL,
    name                VARCHAR(150) NOT NULL,
    cpf                 VARCHAR(14)  NOT NULL,
    registration_number VARCHAR(50),
    admission_date      DATE         NOT NULL,
    active              BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at          TIMESTAMP    NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMP    NOT NULL DEFAULT NOW(),

    CONSTRAINT pk_employees                     PRIMARY KEY (id),
    CONSTRAINT uq_employees_cpf                  UNIQUE (cpf),
    CONSTRAINT uq_employees_registration_number UNIQUE (registration_number),
    CONSTRAINT uq_employees_user_id             UNIQUE (user_id),
    CONSTRAINT fk_employees_sector              FOREIGN KEY (sector_id)   REFERENCES sectors (id),
    CONSTRAINT fk_employees_position            FOREIGN KEY (position_id) REFERENCES positions (id)
);

CREATE INDEX idx_employees_sector_id   ON employees (sector_id);
CREATE INDEX idx_employees_position_id ON employees (position_id);
CREATE INDEX idx_employees_active      ON employees (active);

CREATE TRIGGER trg_employees_updated_at
    BEFORE UPDATE ON employees
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
