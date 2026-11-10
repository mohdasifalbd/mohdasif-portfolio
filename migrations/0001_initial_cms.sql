-- Migration 0001: Initial Cloudflare D1 CMS Tables
-- Project: MOHD ASIF Professional Portfolio CMS
-- Created: 2026-11-10

CREATE TABLE IF NOT EXISTS admin_users (
  id TEXT PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  email TEXT UNIQUE NOT NULL,
  display_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'Editor',
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS cms_revisions (
  id TEXT PRIMARY KEY,
  version INTEGER NOT NULL,
  published_at TEXT NOT NULL,
  published_by TEXT NOT NULL,
  change_summary TEXT NOT NULL,
  content_snapshot TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS cms_assets (
  id TEXT PRIMARY KEY,
  file_name TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  mime_type TEXT NOT NULL,
  r2_url TEXT NOT NULL,
  uploaded_at TEXT NOT NULL,
  uploaded_by TEXT NOT NULL
);

-- Seed Initial Super Administrator
INSERT OR IGNORE INTO admin_users (id, username, email, display_name, role, password_hash)
VALUES (
  'usr-admin-01',
  'admin',
  'Mohdasifalbd@gmail.com',
  'Mohd Asif (Administrator)',
  'Super Administrator',
  '$2a$12$e5kQv4eN9gK8HqA3hQfG6eI7FqB5vN4wE2rT1yU0iO9pL8kM7jN6b'
);
