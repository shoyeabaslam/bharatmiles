CREATE EXTENSION IF NOT EXISTS postgis;


-- Create login table
CREATE TABLE IF NOT EXISTS logins (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  id_number BIGINT NOT NULL UNIQUE,
  role TEXT NOT NULL CHECK (role IN ('Employee', 'Admin')),
  phone TEXT
);

-- Create configuration table
CREATE TABLE IF NOT EXISTS configuration (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  key TEXT NOT NULL UNIQUE,
  value TEXT
);

-- Create attendance table
CREATE TABLE IF NOT EXISTS attendance (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  employee_id BIGINT NOT NULL REFERENCES logins(id) ON DELETE CASCADE,
  clock_in TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  clock_out TIMESTAMP WITH TIME ZONE,
  status TEXT NOT NULL DEFAULT 'present',
  location GEOGRAPHY(POINT, 4326),
  notes TEXT
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_attendance_employee_id ON attendance(employee_id);
CREATE INDEX IF NOT EXISTS idx_attendance_clock_in ON attendance(clock_in);
