-- Migration: Shop Owner Login Credentials + Custom Link Fields + Cloudinary App Settings
-- Run this in your Supabase Dashboard -> SQL Editor

-- 1. Shop Owner Login Columns
ALTER TABLE shops ADD COLUMN IF NOT EXISTS email TEXT;
ALTER TABLE shops ADD COLUMN IF NOT EXISTS password TEXT;
ALTER TABLE shops ADD COLUMN IF NOT EXISTS slug TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS shops_email_unique_idx
  ON shops (LOWER(email))
  WHERE email IS NOT NULL AND email <> '';

-- 2. Custom Link Columns (Menu Card, custom titles, subtitles, custom icons/logos)
ALTER TABLE platforms ADD COLUMN IF NOT EXISTS label TEXT;
ALTER TABLE platforms ADD COLUMN IF NOT EXISTS subtitle TEXT;
ALTER TABLE platforms ADD COLUMN IF NOT EXISTS icon TEXT;

-- 3. App Settings Table (stores shared Cloudinary configuration across devices)
CREATE TABLE IF NOT EXISTS app_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Allow shop owners & client uploads to read/write cleanly
ALTER TABLE shops DISABLE ROW LEVEL SECURITY;
ALTER TABLE platforms DISABLE ROW LEVEL SECURITY;
ALTER TABLE app_settings DISABLE ROW LEVEL SECURITY;
