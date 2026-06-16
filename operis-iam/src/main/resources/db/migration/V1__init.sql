-- V1__init.sql
-- Operis IAM — schema inicial

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TYPE profile_user AS ENUM ('ADMINISTRATOR', 'MANAGER', 'TECHNICIAN');

CREATE TABLE users (
                       id            UUID          NOT NULL DEFAULT gen_random_uuid(),
                       name          VARCHAR(150)  NOT NULL,
                       email         VARCHAR(255)  NOT NULL,
                       password_hash VARCHAR(255)  NOT NULL,
                       profile       profile_user  NOT NULL,
                       active        BOOLEAN       NOT NULL DEFAULT TRUE,
                       created_by    UUID          NULL,
                       created_at    TIMESTAMP     NOT NULL DEFAULT NOW(),
                       updated_at    TIMESTAMP     NOT NULL DEFAULT NOW(),

                       CONSTRAINT pk_users             PRIMARY KEY (id),
                       CONSTRAINT uq_users_email       UNIQUE (email),
                       CONSTRAINT fk_users_created_by  FOREIGN KEY (created_by)
                           REFERENCES users(id)
);

CREATE INDEX idx_users_email   ON users (email);
CREATE INDEX idx_users_profile ON users (profile);

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();

-- Seed: admin inicial — senha: Admin@2026
INSERT INTO users (id, name, email, password_hash, profile, active, created_by)
VALUES (
           gen_random_uuid(),
           'Administrator',
           'admin@operis.com',
           '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
           'ADMINISTRATOR',
           TRUE,
           NULL
       );