-- Migration 0004: Recruiter Messages & Inquiry Inbox
-- Project: MOHD ASIF Professional Portfolio
-- Description: Creates table for storing recruiter inquiries and message management

CREATE TABLE IF NOT EXISTS recruiter_messages (
  id TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  organization TEXT,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'New', -- 'New', 'Read', 'Archived'
  is_read INTEGER NOT NULL DEFAULT 0, -- 0 = false/unread, 1 = true/read
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Performance indices for status filtering, sorting, and unread count queries
CREATE INDEX IF NOT EXISTS idx_recruiter_messages_status ON recruiter_messages(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_recruiter_messages_created ON recruiter_messages(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_recruiter_messages_read ON recruiter_messages(is_read);

-- Seed Initial Representative Inquiries for Local Staging/Dev
INSERT OR IGNORE INTO recruiter_messages (id, full_name, email, organization, subject, message, status, is_read, created_at, updated_at) VALUES
  ('msg-rec-001', 'Sarah Jenkins', 's.jenkins@enterprise-tech.example.com', 'Enterprise Tech Partners', 'Senior IT Support & Infrastructure Engineering Role', 'Hello Mohd Asif, I came across your professional portfolio and was thoroughly impressed by your 5+ years of verified enterprise infrastructure support and 95%+ SLA track record. We have an active senior opening in Pune/hybrid supporting 300+ workstations, Hybrid Active Directory, and M365 tenant administration. Would you be open to an introductory discussion this week?', 'New', 0, datetime('now', '-2 hours'), datetime('now', '-2 hours')),
  ('msg-rec-002', 'David Vance', 'd.vance@global-cloud.example.com', 'Global Cloud Solutions', 'Tier-2/3 Systems Administrator Opportunity', 'Hi Asif, reviewing your technical runbooks and RCA documentation regarding Kerberos drift and DHCP exhaustion. Your systematic troubleshooting approach aligns directly with our enterprise support standards. Let us connect regarding our Infrastructure Operations vacancy.', 'Read', 1, datetime('now', '-1 day'), datetime('now', '-1 day'));
