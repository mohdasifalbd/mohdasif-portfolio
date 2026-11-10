-- Migration 0002: Public Website Management Module
-- Project: MOHD ASIF Professional Portfolio CMS
-- Created: 2026-11-10

CREATE TABLE IF NOT EXISTS public_sections (
  id TEXT PRIMARY KEY,
  section_key TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL,
  display_order INTEGER NOT NULL,
  is_enabled INTEGER NOT NULL DEFAULT 0,
  publication_status TEXT NOT NULL DEFAULT 'draft',
  content_json TEXT NOT NULL,
  draft_content_json TEXT NOT NULL,
  published_content_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_by TEXT NOT NULL DEFAULT 'Administrator',
  updated_by TEXT NOT NULL DEFAULT 'Administrator'
);

CREATE TABLE IF NOT EXISTS publication_history (
  id TEXT PRIMARY KEY,
  section_id TEXT,
  section_key TEXT,
  section_title TEXT,
  action TEXT NOT NULL,
  previous_value TEXT,
  new_value TEXT,
  performed_by TEXT NOT NULL,
  performed_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  notes TEXT
);

CREATE INDEX IF NOT EXISTS idx_public_sections_status ON public_sections(is_enabled, publication_status);
CREATE INDEX IF NOT EXISTS idx_publication_history_date ON publication_history(performed_at DESC);

-- Seed Baseline Sections with strict default publication statuses
-- 1. About Us: Configurable (Default: Enabled, Published)
INSERT OR IGNORE INTO public_sections (
  id, section_key, title, description, category, display_order, is_enabled, publication_status,
  content_json, draft_content_json, published_content_json, created_at, updated_at
) VALUES (
  'sec-about-01',
  'about',
  'About Us / Professional Profile',
  'Enterprise background, executive narrative, core strengths, and systems philosophy.',
  'Core Website',
  1,
  1,
  'published',
  '{"headline":"Enterprise Systems Stability & Rapid SLA Resolution","bodyMarkdown":"Senior Desktop Support Engineer with 5+ years of verified IT infrastructure experience."}',
  '{"headline":"Enterprise Systems Stability & Rapid SLA Resolution","bodyMarkdown":"Senior Desktop Support Engineer with 5+ years of verified IT infrastructure experience."}',
  '{"headline":"Enterprise Systems Stability & Rapid SLA Resolution","bodyMarkdown":"Senior Desktop Support Engineer with 5+ years of verified IT infrastructure experience."}',
  CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
);

-- 2. Services: Configurable (Default: Enabled, Published)
INSERT OR IGNORE INTO public_sections (
  id, section_key, title, description, category, display_order, is_enabled, publication_status,
  content_json, draft_content_json, published_content_json, created_at, updated_at
) VALUES (
  'sec-services-02',
  'services',
  'IT Support Services & Competencies',
  'L2 incident resolution, Active Directory administration, M365 provisioning, and hardware maintenance.',
  'Support & Services',
  2,
  1,
  'published',
  '{"headline":"Core Enterprise Support Offerings","bodyMarkdown":"Delivering high-availability workstation maintenance and rapid escalation resolution."}',
  '{"headline":"Core Enterprise Support Offerings","bodyMarkdown":"Delivering high-availability workstation maintenance and rapid escalation resolution."}',
  '{"headline":"Core Enterprise Support Offerings","bodyMarkdown":"Delivering high-availability workstation maintenance and rapid escalation resolution."}',
  CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
);

-- 3. Team Members: Default Hidden (Disabled, Unpublished)
INSERT OR IGNORE INTO public_sections (
  id, section_key, title, description, category, display_order, is_enabled, publication_status,
  content_json, draft_content_json, published_content_json, created_at, updated_at
) VALUES (
  'sec-team-03',
  'team',
  'IT Operations Team & Escalation Leads',
  'Infrastructure support roster, escalation matrix engineers, and field technicians.',
  'Support & Services',
  3,
  0,
  'unpublished',
  '{"headline":"Operations & Systems Engineering Team","bodyMarkdown":"Meet our Tier-1 and Tier-2 systems specialists and escalation coordinators."}',
  '{"headline":"Operations & Systems Engineering Team","bodyMarkdown":"Meet our Tier-1 and Tier-2 systems specialists and escalation coordinators."}',
  '{}',
  CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
);

-- 4. Contact Information: Configurable (Default: Enabled, Published)
INSERT OR IGNORE INTO public_sections (
  id, section_key, title, description, category, display_order, is_enabled, publication_status,
  content_json, draft_content_json, published_content_json, created_at, updated_at
) VALUES (
  'sec-contact-04',
  'contact',
  'Contact Channels & Engagement',
  'Direct communication channels, verified LinkedIn, and enterprise email dispatch.',
  'Core Website',
  4,
  1,
  'published',
  '{"headline":"Initiate an Enterprise Inquiry","bodyMarkdown":"Available for Senior Desktop Support (L2) and systems administration roles in Pune or remote."}',
  '{"headline":"Initiate an Enterprise Inquiry","bodyMarkdown":"Available for Senior Desktop Support (L2) and systems administration roles in Pune or remote."}',
  '{"headline":"Initiate an Enterprise Inquiry","bodyMarkdown":"Available for Senior Desktop Support (L2) and systems administration roles in Pune or remote."}',
  CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
);

-- 5. Announcements: Default Hidden (Disabled, Unpublished)
INSERT OR IGNORE INTO public_sections (
  id, section_key, title, description, category, display_order, is_enabled, publication_status,
  content_json, draft_content_json, published_content_json, created_at, updated_at
) VALUES (
  'sec-announcements-05',
  'announcements',
  'Operational Announcements',
  'Scheduled maintenance notifications, infrastructure upgrades, and system alerts.',
  'Announcements & Updates',
  5,
  0,
  'unpublished',
  '{"headline":"Planned Infrastructure Advisory","bodyMarkdown":"No urgent maintenance windows currently scheduled."}',
  '{"headline":"Planned Infrastructure Advisory","bodyMarkdown":"No urgent maintenance windows currently scheduled."}',
  '{}',
  CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
);

-- 6. Public Documents: Default Hidden (Disabled, Unpublished)
INSERT OR IGNORE INTO public_sections (
  id, section_key, title, description, category, display_order, is_enabled, publication_status,
  content_json, draft_content_json, published_content_json, created_at, updated_at
) VALUES (
  'sec-documents-06',
  'documents',
  'Public IT Documentation & Runbooks',
  'Approved whitepapers, public support guides, compliance policies, and checklists.',
  'Public Resources',
  6,
  0,
  'unpublished',
  '{"headline":"Enterprise IT Guidelines & Compliance","bodyMarkdown":"Public technical guides and compliance runbooks."}',
  '{"headline":"Enterprise IT Guidelines & Compliance","bodyMarkdown":"Public technical guides and compliance runbooks."}',
  '{}',
  CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
);

-- 7. News & Updates: Default Hidden (Disabled, Unpublished)
INSERT OR IGNORE INTO public_sections (
  id, section_key, title, description, category, display_order, is_enabled, publication_status,
  content_json, draft_content_json, published_content_json, created_at, updated_at
) VALUES (
  'sec-news-07',
  'news',
  'Technology News & Articles',
  'Technical knowledge hub, incident analysis postmortems, and engineering insights.',
  'Announcements & Updates',
  7,
  0,
  'unpublished',
  '{"headline":"Technical Insights & Field Engineering Articles","bodyMarkdown":"Latest technical case studies and operational insights."}',
  '{"headline":"Technical Insights & Field Engineering Articles","bodyMarkdown":"Latest technical case studies and operational insights."}',
  '{}',
  CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
);

-- 8. Custom Sections: Default Hidden (Disabled, Draft)
INSERT OR IGNORE INTO public_sections (
  id, section_key, title, description, category, display_order, is_enabled, publication_status,
  content_json, draft_content_json, published_content_json, created_at, updated_at
) VALUES (
  'sec-custom-08',
  'custom-featured-showcase',
  'Custom Enterprise Showcase',
  'Configurable modular container for enterprise clients, partner integrations, or bespoke showcases.',
  'Custom',
  8,
  0,
  'draft',
  '{"headline":"Special Operations & Custom Showcase","bodyMarkdown":"Bespoke section content configured via Admin Panel."}',
  '{"headline":"Special Operations & Custom Showcase","bodyMarkdown":"Bespoke section content configured via Admin Panel."}',
  '{}',
  CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
);
