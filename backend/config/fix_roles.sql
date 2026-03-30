-- ============================================
-- FIX SCRIPT - Run this in pgAdmin or psql
-- ============================================

-- Step 1: Drop the old role CHECK constraint and recreate to allow all variants
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;

ALTER TABLE users ADD CONSTRAINT users_role_check
    CHECK (role IN ('student', 'stationeryAdmin', 'amenityAdmin', 'stationery_admin', 'amenity_admin'));

-- Step 2: Normalize any existing wrong role values
UPDATE users SET role = 'stationeryAdmin' WHERE role = 'stationery_admin';
UPDATE users SET role = 'amenityAdmin'    WHERE role = 'amenity_admin';
UPDATE users SET role = 'student'         WHERE role IS NULL OR role = '';

-- Step 3: Tighten constraint back to only correct values
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;
ALTER TABLE users ADD CONSTRAINT users_role_check
    CHECK (role IN ('student', 'stationeryAdmin', 'amenityAdmin'));

-- Step 4: Check what users exist
SELECT id, name, email, role FROM users;

-- Step 5: Insert admin users if they don't exist (plain text passwords for now)
INSERT INTO users (name, email, password, role, department)
VALUES
  ('Stationery Admin', 'stationery@admin.com', '123456', 'stationeryAdmin', 'Stationery'),
  ('Amenity Admin',    'amenity@admin.com',    '123456', 'amenityAdmin',    'Amenity')
ON CONFLICT (email) DO NOTHING;

-- Verify
SELECT id, name, email, role FROM users;
