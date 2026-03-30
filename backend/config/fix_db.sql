-- ============================================
-- Run this ONCE in pgAdmin Query Tool
-- ============================================

-- 1. Fix any existing null or wrong roles
UPDATE users SET role = 'student' WHERE role IS NULL OR role = '';
UPDATE users SET role = 'stationeryAdmin' WHERE role = 'stationery_admin';
UPDATE users SET role = 'amenityAdmin'    WHERE role = 'amenity_admin';

-- 2. Ensure role column has correct default and NOT NULL
ALTER TABLE users ALTER COLUMN role SET NOT NULL;
ALTER TABLE users ALTER COLUMN role SET DEFAULT 'student';

-- 3. Drop and recreate constraint with correct values
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;
ALTER TABLE users ADD CONSTRAINT users_role_check
    CHECK (role IN ('student', 'stationeryAdmin', 'amenityAdmin'));

-- 4. Verify all users
SELECT id, name, email, role FROM users ORDER BY role;
