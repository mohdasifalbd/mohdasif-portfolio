-- Migration 0003: Public Navigation Tabs
-- Project: MOHD ASIF Professional Portfolio CMS
-- Created: 2026-11-10

CREATE TABLE IF NOT EXISTS public_nav_items (
  id TEXT PRIMARY KEY,
  nav_key TEXT UNIQUE NOT NULL,
  label TEXT NOT NULL,
  path TEXT NOT NULL,
  description TEXT,
  display_order INTEGER NOT NULL,
  is_enabled INTEGER NOT NULL DEFAULT 1,
  publication_status TEXT NOT NULL DEFAULT 'published',
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_public_nav_status ON public_nav_items(is_enabled, display_order ASC);

-- Seed Default 12 Public Navigation Items
INSERT OR IGNORE INTO public_nav_items (id, nav_key, label, path, description, display_order, is_enabled, publication_status) VALUES
  ('nav-home', 'home', 'Home', '/', 'Main landing page, executive overview, live telemetry, and simulated terminal.', 1, 1, 'published'),
  ('nav-about', 'about', 'About', '/about', 'Professional career narrative, core IT competencies, spoken languages, and enterprise background.', 2, 1, 'published'),
  ('nav-journey', 'journey', 'Journey', '/journey', 'Career progression timeline across Prose Technologies and Excel IT Services.', 3, 1, 'published'),
  ('nav-skills', 'skills', 'Skills', '/skills', 'Categorized IT infrastructure matrices, Active Directory, M365, networking, and hardware support.', 4, 1, 'published'),
  ('nav-experience', 'experience', 'Experience', '/journey', 'L1/L2 desktop support, enterprise incident resolution, VIP user support, and SLA compliance.', 5, 1, 'published'),
  ('nav-projects', 'projects', 'Projects', '/skills', 'Enterprise Active Directory modernization, OTRS ticketing workflow, and system imaging cases.', 6, 1, 'published'),
  ('nav-achievements', 'achievements', 'Achievements', '/achievements', 'Formal recognition, 95%+ SLA milestones, zero major security incident compliance, and honors.', 7, 1, 'published'),
  ('nav-certifications', 'certifications', 'Certifications', '/achievements', 'Jetking Certified Hardware & Networking Engineer + Cloud V2 and credential verification.', 8, 1, 'published'),
  ('nav-education', 'education', 'Education', '/about', 'Academic background, higher secondary education, and formal foundational qualifications.', 9, 1, 'published'),
  ('nav-blog', 'blog', 'Blog', '/blog', 'Technical articles, Active Directory runbooks, M365 troubleshooting guides, and IT support SOPs.', 10, 1, 'published'),
  ('nav-resume', 'resume', 'Resume', '/resume', 'Verified Curriculum Vitae, PDF download, and enterprise career overview.', 11, 1, 'published'),
  ('nav-contact', 'contact', 'Contact', '/contact', 'Direct communication channels, verified LinkedIn profile, and enterprise collaboration.', 12, 1, 'published');
