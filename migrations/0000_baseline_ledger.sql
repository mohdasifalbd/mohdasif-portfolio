-- Migration 0000: Baseline Migration Ledger Initialization
-- Project: MOHD ASIF Professional Portfolio CMS
-- Initializes d1_migrations tracking table and records existing applied migrations.
-- This ensures Wrangler migration runner recognizes 0001, 0002, 0003 as already landed.

CREATE TABLE IF NOT EXISTS d1_migrations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT UNIQUE NOT NULL,
  applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- Only record prior migrations if the production public_sections table already exists.
-- On a fresh staging database, this condition is false, allowing Wrangler to run 0001, 0002, 0003 cleanly.
INSERT OR IGNORE INTO d1_migrations (name, applied_at)
SELECT '0001_initial_cms.sql', CURRENT_TIMESTAMP
WHERE EXISTS (SELECT 1 FROM sqlite_master WHERE type='table' AND name='public_sections');

INSERT OR IGNORE INTO d1_migrations (name, applied_at)
SELECT '0002_public_website_management.sql', CURRENT_TIMESTAMP
WHERE EXISTS (SELECT 1 FROM sqlite_master WHERE type='table' AND name='public_sections');

INSERT OR IGNORE INTO d1_migrations (name, applied_at)
SELECT '0003_public_navigation_tabs.sql', CURRENT_TIMESTAMP
WHERE EXISTS (SELECT 1 FROM sqlite_master WHERE type='table' AND name='public_nav_items');
