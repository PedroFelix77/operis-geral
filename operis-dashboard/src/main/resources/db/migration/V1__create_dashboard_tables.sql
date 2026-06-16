CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE employee_compliance (
    id                    UUID        NOT NULL DEFAULT gen_random_uuid(),
    employee_id           UUID        NOT NULL,
    sector_id             UUID        NOT NULL,
    epis_total            INTEGER     NOT NULL,
    epis_valid            INTEGER     NOT NULL,
    trainings_total       INTEGER     NOT NULL,
    trainings_valid       INTEGER     NOT NULL,
    exams_total           INTEGER     NOT NULL,
    exams_valid           INTEGER     NOT NULL,
    perc_epis             DOUBLE PRECISION NOT NULL,
    perc_trainings        DOUBLE PRECISION NOT NULL,
    perc_exams            DOUBLE PRECISION NOT NULL,
    compliance_index      DOUBLE PRECISION NOT NULL,
    compliant             BOOLEAN     NOT NULL,
    calculated_at         TIMESTAMP   NOT NULL DEFAULT NOW(),

    CONSTRAINT pk_employee_compliance PRIMARY KEY (id)
);

CREATE TABLE sector_compliance (
    id                    UUID        NOT NULL DEFAULT gen_random_uuid(),
    sector_id             UUID        NOT NULL,
    sector_name           VARCHAR(150) NOT NULL,
    total_employees       INTEGER     NOT NULL,
    compliant_employees   INTEGER     NOT NULL,
    perc_epis             DOUBLE PRECISION NOT NULL,
    perc_trainings        DOUBLE PRECISION NOT NULL,
    perc_exams            DOUBLE PRECISION NOT NULL,
    compliance_index      DOUBLE PRECISION NOT NULL,
    calculated_at         TIMESTAMP   NOT NULL DEFAULT NOW(),

    CONSTRAINT pk_sector_compliance PRIMARY KEY (id)
);

CREATE TABLE operational_risks (
    id                        UUID        NOT NULL DEFAULT gen_random_uuid(),
    sector_id                 UUID        NOT NULL,
    reference_period          DATE        NOT NULL,
    total_incidents           INTEGER     NOT NULL,
    incidents_with_leave      INTEGER     NOT NULL,
    total_leave_days          INTEGER     NOT NULL,
    incident_rate             DOUBLE PRECISION NOT NULL,
    sector_compliance_index   DOUBLE PRECISION NOT NULL,
    risk_score                DOUBLE PRECISION NOT NULL,
    risk_classification       VARCHAR(20) NOT NULL,
    calculated_at             TIMESTAMP   NOT NULL DEFAULT NOW(),

    CONSTRAINT pk_operational_risks PRIMARY KEY (id),
    CONSTRAINT uq_operational_risks_sector_period UNIQUE (sector_id, reference_period)
);

CREATE INDEX idx_employee_compliance_employee ON employee_compliance (employee_id, calculated_at DESC);
CREATE INDEX idx_sector_compliance_sector ON sector_compliance (sector_id, calculated_at DESC);
CREATE INDEX idx_operational_risks_period ON operational_risks (reference_period, calculated_at DESC);
