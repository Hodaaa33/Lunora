-- Lunora database schema (PostgreSQL)
-- Run once via server/database/seed.js, which executes this file before inserting sample data.

CREATE TABLE IF NOT EXISTS users (
  id             SERIAL PRIMARY KEY,
  full_name      VARCHAR(120) NOT NULL,
  email          VARCHAR(255) NOT NULL UNIQUE,
  password_hash  VARCHAR(255) NOT NULL,
  role           VARCHAR(20)  NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  phone          VARCHAR(30),
  created_at     TIMESTAMPTZ  NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS categories (
  id           SERIAL PRIMARY KEY,
  name         VARCHAR(100) NOT NULL UNIQUE,
  slug         VARCHAR(100) NOT NULL UNIQUE,
  description  TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS products (
  id                 SERIAL PRIMARY KEY,
  category_id        INTEGER REFERENCES categories(id) ON DELETE SET NULL,
  name               VARCHAR(150) NOT NULL,
  slug               VARCHAR(160) NOT NULL UNIQUE,
  description        TEXT NOT NULL,
  price              NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
  compare_at_price   NUMERIC(10, 2) CHECK (compare_at_price IS NULL OR compare_at_price >= price),
  stock_quantity     INTEGER NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
  image_url          VARCHAR(255) NOT NULL,
  gallery_images     TEXT[] NOT NULL DEFAULT '{}',
  is_featured        BOOLEAN NOT NULL DEFAULT false,
  is_best_seller     BOOLEAN NOT NULL DEFAULT false,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);

CREATE TABLE IF NOT EXISTS addresses (
  id             SERIAL PRIMARY KEY,
  user_id        INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  label          VARCHAR(50) NOT NULL DEFAULT 'Home',
  full_name      VARCHAR(120) NOT NULL,
  address_line1  VARCHAR(200) NOT NULL,
  address_line2  VARCHAR(200),
  city           VARCHAR(100) NOT NULL,
  state          VARCHAR(100) NOT NULL,
  postal_code    VARCHAR(20) NOT NULL,
  country        VARCHAR(100) NOT NULL,
  phone          VARCHAR(30),
  is_default     BOOLEAN NOT NULL DEFAULT false,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS orders (
  id                      SERIAL PRIMARY KEY,
  user_id                 INTEGER REFERENCES users(id) ON DELETE SET NULL,
  status                  VARCHAR(20) NOT NULL DEFAULT 'pending'
                            CHECK (status IN ('pending', 'processing', 'shipped', 'delivered', 'cancelled')),
  subtotal                NUMERIC(10, 2) NOT NULL,
  shipping_cost           NUMERIC(10, 2) NOT NULL DEFAULT 0,
  total                   NUMERIC(10, 2) NOT NULL,
  shipping_full_name      VARCHAR(120) NOT NULL,
  shipping_address_line1  VARCHAR(200) NOT NULL,
  shipping_address_line2  VARCHAR(200),
  shipping_city           VARCHAR(100) NOT NULL,
  shipping_state          VARCHAR(100) NOT NULL,
  shipping_postal_code    VARCHAR(20) NOT NULL,
  shipping_country        VARCHAR(100) NOT NULL,
  created_at              TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);

-- product_name and unit_price are snapshots taken at purchase time, so an order
-- still shows what the customer paid even if the product is later renamed, repriced, or deleted.
CREATE TABLE IF NOT EXISTS order_items (
  id            SERIAL PRIMARY KEY,
  order_id      INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id    INTEGER REFERENCES products(id) ON DELETE SET NULL,
  product_name  VARCHAR(150) NOT NULL,
  unit_price    NUMERIC(10, 2) NOT NULL,
  quantity      INTEGER NOT NULL CHECK (quantity > 0)
);

CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);

CREATE TABLE IF NOT EXISTS reviews (
  id          SERIAL PRIMARY KEY,
  product_id  INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  rating      INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title       VARCHAR(150),
  body        TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (product_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_reviews_product ON reviews(product_id);

CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id          SERIAL PRIMARY KEY,
  email       VARCHAR(255) NOT NULL UNIQUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS wishlist_items (
  id          SERIAL PRIMARY KEY,
  user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id  INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, product_id)
);
