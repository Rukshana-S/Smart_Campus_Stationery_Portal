-- ============================================================
-- Run this ONCE in pgAdmin Query Tool to set up all tables
-- ============================================================

-- 1. USERS
CREATE TABLE IF NOT EXISTS users (
    id               SERIAL PRIMARY KEY,
    name             VARCHAR(255) NOT NULL,
    email            VARCHAR(255) NOT NULL UNIQUE,
    password         VARCHAR(255) NOT NULL,
    role             VARCHAR(50)  NOT NULL DEFAULT 'student',
    department       VARCHAR(255),
    id_card_balance  NUMERIC(10,2) DEFAULT 0,
    created_at       TIMESTAMP DEFAULT NOW(),
    updated_at       TIMESTAMP DEFAULT NOW()
);

-- 2. PRODUCTS
CREATE TABLE IF NOT EXISTS products (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(255) NOT NULL,
    category    VARCHAR(255) NOT NULL,
    price       NUMERIC(10,2) NOT NULL,
    quantity    INTEGER NOT NULL DEFAULT 0,
    description TEXT,
    image_url   VARCHAR(500),
    total_sold  INTEGER DEFAULT 0,
    created_at  TIMESTAMP DEFAULT NOW(),
    updated_at  TIMESTAMP DEFAULT NOW()
);

-- 3. REQUESTS
CREATE TABLE IF NOT EXISTS requests (
    id              SERIAL PRIMARY KEY,
    student_id      INTEGER NOT NULL REFERENCES users(id),
    product_id      INTEGER NOT NULL REFERENCES products(id),
    quantity        INTEGER NOT NULL DEFAULT 1,
    status          VARCHAR(50) DEFAULT 'pending',
    pickup_deadline TIMESTAMP,
    created_at      TIMESTAMP DEFAULT NOW()
);

-- 4. TRANSACTIONS
CREATE TABLE IF NOT EXISTS transactions (
    id               SERIAL PRIMARY KEY,
    student_id       INTEGER NOT NULL REFERENCES users(id),
    product_id       INTEGER NOT NULL REFERENCES products(id),
    quantity         INTEGER NOT NULL,
    amount           NUMERIC(10,2) NOT NULL,
    balance_before   NUMERIC(10,2) NOT NULL,
    balance_after    NUMERIC(10,2) NOT NULL,
    issued_by_admin  INTEGER NOT NULL REFERENCES users(id),
    issued_at        TIMESTAMP DEFAULT NOW()
);

-- 5. BALANCE LOGS
CREATE TABLE IF NOT EXISTS balance_logs (
    id                SERIAL PRIMARY KEY,
    student_id        INTEGER NOT NULL REFERENCES users(id),
    amount_added      NUMERIC(10,2) NOT NULL,
    updated_by_admin  INTEGER NOT NULL REFERENCES users(id),
    action            VARCHAR(20) DEFAULT 'add',
    updated_at        TIMESTAMP DEFAULT NOW()
);

-- 6. CATEGORIES
CREATE TABLE IF NOT EXISTS categories (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(255) NOT NULL UNIQUE,
    description TEXT,
    created_at  TIMESTAMP DEFAULT NOW(),
    updated_at  TIMESTAMP DEFAULT NOW()
);

-- 7. FAILED PURCHASES
CREATE TABLE IF NOT EXISTS failed_purchases (
    id               SERIAL PRIMARY KEY,
    student_id       INTEGER NOT NULL REFERENCES users(id),
    product_id       INTEGER NOT NULL REFERENCES products(id),
    quantity         INTEGER NOT NULL,
    required_amount  NUMERIC(10,2) NOT NULL,
    student_balance  NUMERIC(10,2) NOT NULL,
    shortage         NUMERIC(10,2) NOT NULL,
    attempted_at     TIMESTAMP DEFAULT NOW()
);

-- 8. ORDERS
CREATE TABLE IF NOT EXISTS orders (
    id           SERIAL PRIMARY KEY,
    user_id      INTEGER NOT NULL REFERENCES users(id),
    total_amount NUMERIC(10,2) NOT NULL,
    status       VARCHAR(50) DEFAULT 'pending',
    created_at   TIMESTAMP DEFAULT NOW()
);

-- 9. ORDER ITEMS
CREATE TABLE IF NOT EXISTS order_items (
    id         SERIAL PRIMARY KEY,
    order_id   INTEGER NOT NULL REFERENCES orders(id),
    product_id INTEGER NOT NULL REFERENCES products(id),
    name       VARCHAR(255) NOT NULL,
    quantity   INTEGER NOT NULL,
    price      NUMERIC(10,2) NOT NULL
);

-- ============================================================
-- Fix existing data issues
-- ============================================================

-- Fix null or wrong roles
UPDATE users SET role = 'student'        WHERE role IS NULL OR role = '';
UPDATE users SET role = 'stationeryAdmin' WHERE role = 'stationery_admin';
UPDATE users SET role = 'amenityAdmin'    WHERE role = 'amenity_admin';

-- Seed admin users if not present
INSERT INTO users (name, email, password, role, department)
VALUES
  ('Stationery Admin', 'stationery@admin.com', 'admin123', 'stationeryAdmin', 'Stationery'),
  ('Amenity Admin',    'amenity@admin.com',    'admin123', 'amenityAdmin',    'Amenity')
ON CONFLICT (email) DO NOTHING;

-- Verify
SELECT id, name, email, role FROM users ORDER BY role;
SELECT COUNT(*) AS product_count FROM products;
SELECT COUNT(*) AS request_count FROM requests;
