CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─── Departments (Palatalar) ─────────────────
CREATE TABLE IF NOT EXISTS departments (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(100) NOT NULL UNIQUE,
  manager_id  INTEGER,
  created_at  TIMESTAMP DEFAULT NOW()
);

-- ─── Employees (Shifokorlar) ─────────────────
CREATE TABLE IF NOT EXISTS employees (
  id              SERIAL PRIMARY KEY,
  first_name      VARCHAR(50)  NOT NULL,
  last_name       VARCHAR(50)  NOT NULL,
  phone           VARCHAR(20)  NOT NULL,
  gender          VARCHAR(10)  NOT NULL CHECK (gender IN ('MALE','FEMALE')),
  birth_date      DATE         NOT NULL,
  hire_date       DATE         NOT NULL,
  position        VARCHAR(100) NOT NULL,
  department_id   INTEGER REFERENCES departments(id) ON DELETE SET NULL,
  status          VARCHAR(20)  NOT NULL DEFAULT 'ACTIVE'
                  CHECK (status IN ('ACTIVE','INACTIVE','ON_LEAVE','TERMINATED','PROBATION')),
  image_path      VARCHAR(255),
  created_at      TIMESTAMP DEFAULT NOW()
);

-- ─── Users (Tizim foydalanuvchilari) ─────────
CREATE TABLE IF NOT EXISTS users (
  id          SERIAL PRIMARY KEY,
  username    VARCHAR(50)  UNIQUE,
  email       VARCHAR(100) NOT NULL UNIQUE,
  password    VARCHAR(255) NOT NULL,
  role_name   VARCHAR(20)  NOT NULL DEFAULT 'USER'
              CHECK (role_name IN ('ADMIN','MANAGER','USER')),
  status      VARCHAR(20)  NOT NULL DEFAULT 'ACTIVE'
              CHECK (status IN ('ACTIVE','INACTIVE')),
  created_at  TIMESTAMP DEFAULT NOW()
);

-- ─── Salaries (Maoshlar) ─────────────────────
CREATE TABLE IF NOT EXISTS salaries (
  id            SERIAL PRIMARY KEY,
  employee_id   INTEGER NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  amount        NUMERIC(15,2) NOT NULL DEFAULT 0,
  bonus         NUMERIC(15,2) NOT NULL DEFAULT 0,
  currency      VARCHAR(10)   NOT NULL DEFAULT 'sum',
  payment_date  DATE          NOT NULL,
  created_at    TIMESTAMP DEFAULT NOW()
);

-- ─── Patients (Bemorlar) ─────────────────────
CREATE TABLE IF NOT EXISTS patients (
  id             SERIAL PRIMARY KEY,
  full_name      VARCHAR(100) NOT NULL,
  birth_date     DATE,
  gender         VARCHAR(10)  CHECK (gender IN ('MALE','FEMALE')),
  phone          VARCHAR(20)  NOT NULL,
  blood_type     VARCHAR(5),
  diagnosis      TEXT         NOT NULL,
  status         VARCHAR(20)  NOT NULL DEFAULT 'ADMITTED'
                 CHECK (status IN ('ADMITTED','OUTPATIENT','DISCHARGED','CRITICAL')),
  admitted_date  DATE         NOT NULL DEFAULT CURRENT_DATE,
  doctor_id      INTEGER REFERENCES employees(id) ON DELETE SET NULL,
  ward_id        INTEGER REFERENCES departments(id) ON DELETE SET NULL,
  notes          TEXT,
  created_at     TIMESTAMP DEFAULT NOW()
);

-- ─── Appointments (Qabullar) ─────────────────
CREATE TABLE IF NOT EXISTS appointments (
  id            SERIAL PRIMARY KEY,
  patient_name  VARCHAR(100) NOT NULL,
  patient_id    INTEGER REFERENCES patients(id) ON DELETE SET NULL,
  doctor_id     INTEGER REFERENCES employees(id) ON DELETE SET NULL,
  ward_id       INTEGER REFERENCES departments(id) ON DELETE SET NULL,
  appt_date     DATE        NOT NULL,
  appt_time     TIME        NOT NULL,
  type          VARCHAR(50) NOT NULL DEFAULT 'Konsultatsiya',
  status        VARCHAR(20) NOT NULL DEFAULT 'SCHEDULED'
                CHECK (status IN ('SCHEDULED','COMPLETED','CANCELLED')),
  notes         TEXT,
  created_at    TIMESTAMP DEFAULT NOW()
);

-- ─── Employee Documents ───────────────────────
CREATE TABLE IF NOT EXISTS employee_documents (
  id            SERIAL PRIMARY KEY,
  employee_id   INTEGER NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  file_name     VARCHAR(255) NOT NULL,
  file_path     VARCHAR(500) NOT NULL,
  file_type     VARCHAR(100),
  file_category VARCHAR(50) DEFAULT 'OTHER',
  uploaded_at   TIMESTAMP DEFAULT NOW()
);

-- ─── Indexes ─────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_employees_dept   ON employees(department_id);
CREATE INDEX IF NOT EXISTS idx_employees_status ON employees(status);
CREATE INDEX IF NOT EXISTS idx_salaries_emp     ON salaries(employee_id);
CREATE INDEX IF NOT EXISTS idx_patients_doctor  ON patients(doctor_id);
CREATE INDEX IF NOT EXISTS idx_patients_status  ON patients(status);
CREATE INDEX IF NOT EXISTS idx_appointments_date ON appointments(appt_date);
CREATE INDEX IF NOT EXISTS idx_appointments_doctor ON appointments(doctor_id);

-- ─── Admin user (default) ─────────────────────
-- Parol: admin123
INSERT INTO users (username, email, password, role_name, status)
VALUES (
  'admin',
  'admin@medcore.uz',
  '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
  'ADMIN',
  'ACTIVE'
) ON CONFLICT (email) DO NOTHING;

-- ─── Demo departments ─────────────────────────
INSERT INTO departments (name, manager_id) VALUES
  ('Kardiologiya', NULL),
  ('Nevrologiya', NULL),
  ('Jarrohlik', NULL),
  ('Pediatriya', NULL),
  ('Terapiya', NULL)
ON CONFLICT (name) DO NOTHING;
