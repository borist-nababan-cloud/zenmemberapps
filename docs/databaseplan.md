-- Enum Definitions
CREATE TYPE user_role AS ENUM ('customer', 'therapist', 'receptionist', 'admin');
CREATE TYPE gender_type AS ENUM ('male', 'female');
CREATE TYPE room_category AS ENUM ('reflexology_chair', 'single_room', 'couple_room', 'vip_room');
CREATE TYPE room_status AS ENUM ('available', 'occupied', 'cleaning', 'maintenance');
CREATE TYPE booking_status AS ENUM (
  'pending_payment', 'confirmed', 'checked_in', 'in_progress', 'completed', 'cancelled', 'expired'
);

-- 1. Profiles (Extends auth.users)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  phone TEXT UNIQUE NOT NULL,
  gender gender_type,
  role user_role NOT NULL DEFAULT 'customer',
  fcm_token TEXT,
  wellness_notes JSONB DEFAULT '{"allergies": [], "medical_conditions": [], "pressure_level": "medium"}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Outlets
CREATE TABLE outlets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  address TEXT,
  open_time TIME NOT NULL DEFAULT '09:00:00',
  close_time TIME NOT NULL DEFAULT '22:00:00',
  is_active BOOLEAN NOT NULL DEFAULT true
);

-- 3. Rooms & Reflexology Chairs
CREATE TABLE rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  outlet_id UUID NOT NULL REFERENCES outlets(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  room_type room_category NOT NULL,
  status room_status NOT NULL DEFAULT 'available',
  is_active BOOLEAN NOT NULL DEFAULT true
);

-- 4. Services
CREATE TABLE services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  required_room_type room_category NOT NULL,
  required_therapists_count INT NOT NULL DEFAULT 1,
  duration_minutes INT NOT NULL,
  prep_buffer_minutes INT NOT NULL DEFAULT 5,
  cleaning_buffer_minutes INT NOT NULL DEFAULT 15,
  price NUMERIC(12, 2) NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true
);

-- 5. Therapist Skills (Pivot)
CREATE TABLE therapist_skills (
  therapist_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  service_id UUID NOT NULL REFERENCES services(id) ON DELETE CASCADE,
  PRIMARY KEY (therapist_id, service_id)
);

-- 6. Therapist Shifts
CREATE TABLE therapist_shifts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  therapist_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  outlet_id UUID NOT NULL REFERENCES outlets(id) ON DELETE CASCADE,
  shift_date DATE NOT NULL,
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ NOT NULL,
  break_start TIMESTAMPTZ,
  break_end TIMESTAMPTZ
);

-- 7. Bookings
CREATE TABLE bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_code TEXT UNIQUE NOT NULL,
  outlet_id UUID NOT NULL REFERENCES outlets(id),
  customer_id UUID NOT NULL REFERENCES profiles(id),
  service_id UUID NOT NULL REFERENCES services(id),
  room_id UUID NOT NULL REFERENCES rooms(id),
  status booking_status NOT NULL DEFAULT 'pending_payment',
  service_start TIMESTAMPTZ NOT NULL,
  service_end TIMESTAMPTZ NOT NULL,
  room_block_start TIMESTAMPTZ NOT NULL,
  room_block_end TIMESTAMPTZ NOT NULL,
  lock_expires_at TIMESTAMPTZ,
  therapist_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 8. Booking Therapists (Supports 1 or 2 Therapists for Couple Treatment)
CREATE TABLE booking_therapists (
  booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  therapist_id UUID NOT NULL REFERENCES profiles(id),
  PRIMARY KEY (booking_id, therapist_id)
);

-- 9. Customer Session Packages
CREATE TABLE customer_packages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  service_id UUID NOT NULL REFERENCES services(id),
  remaining_sessions INT NOT NULL CHECK (remaining_sessions >= 0),
  expires_at TIMESTAMPTZ NOT NULL
);

-- Indexes for < 300ms Availability Lookup
CREATE INDEX idx_bookings_room_interval ON bookings (room_id, room_block_start, room_block_end)
  WHERE status NOT IN ('cancelled', 'expired');
CREATE INDEX idx_bookings_service_interval ON bookings (outlet_id, service_start, service_end)
  WHERE status NOT IN ('cancelled', 'expired');
CREATE INDEX idx_shifts_therapist_date ON therapist_shifts (outlet_id, shift_date, therapist_id);