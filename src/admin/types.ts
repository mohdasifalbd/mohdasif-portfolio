import type {
  SkillCategory,
  JourneyMilestone,
  Achievement,
  EcosystemCategory,
  OperationalMetric,
  CaseStudy,
  BlogPost,
} from '../data/site'

export interface CmsProfileData {
  brand: string
  monogram: string
  domain: string
  tagline: string
  role: string
  experienceYears: string
  bioSummary: string
  location: string
  emailPlaceholder: string
  linkedinPlaceholder: string
  linkedinDisplay: string
  verificationNotice: string
  statusPillText: string
  statusPillActive: boolean
}

export interface CmsAboutData {
  summary: string
  careerNarrative: string[]
  strengths: string[]
  languages: string[]
  focusAreas: {
    iconName: string
    title: string
    detail: string
  }[]
}

export interface CmsEducationItem {
  id: string
  degree: string
  field: string
  institution: string
  details: string
  year?: string
}

export interface CmsProjectItem {
  id: string
  title: string
  clientOrContext: string
  category: 'Enterprise Infrastructure' | 'Active Directory & Identity' | 'Network Operations' | 'Automation & Scripting'
  status: 'In Production' | 'Completed' | 'Archived'
  description: string
  metrics: string[]
  techStack: string[]
  architectureHighlights: string[]
  liveUrl?: string
  isVisible: boolean
}

export interface CmsContactData {
  email: string
  linkedinUrl: string
  linkedinDisplay: string
  location: string
  availabilityNote: string
  phonePlaceholder?: string
}

export interface CmsSeoData {
  siteTitle: string
  titleTemplate: string
  metaDescription: string
  canonicalUrl: string
  keywords: string[]
  ogImageUrl: string
  robotsDirective: string
}

export interface CmsResumeMetadata {
  filename: string
  fileSizeFormatted: string
  lastModifiedDate: string
  downloadUrl: string
  versionTag: string
  mimeType: string
}

export interface PublishableField {
  id: string
  sectionKey: string
  sectionLabel: string
  fieldLabel: string
  description?: string
  isModified: boolean
  draftDisplay: string
  publishedDisplay: string
}

export interface CmsRevision {
  id: string
  version: number
  changeSummary: string
  publishedAt: string
  publishedBy: string
  snapshot: CmsFullContent
  publishedFields?: string[]
}

export interface CmsFullContent {
  profile: CmsProfileData
  about: CmsAboutData
  experience: JourneyMilestone[]
  skills: SkillCategory[]
  certifications: Achievement[]
  education: CmsEducationItem[]
  projects: CmsProjectItem[]
  resume: CmsResumeMetadata
  contact: CmsContactData
  seo: CmsSeoData
  metrics: OperationalMetric[]
  ecosystem: EcosystemCategory[]
  caseStudies: CaseStudy[]
  blogPosts: BlogPost[]
  publicWebsite: PublicWebsiteState
}

export interface AdminUser {
  id: string
  username: string
  email: string
  displayName: string
  role: 'Super Administrator' | 'Editor'
  avatarUrl?: string
}

export type PublicSectionPublicationStatus = 'published' | 'draft' | 'unpublished' | 'disabled'

export interface PublicSectionContent {
  headline?: string
  bodyMarkdown?: string
  items?: { title: string; subtitle?: string; description?: string; link?: string; icon?: string }[]
  publicLinks?: { label: string; url: string; isExternal?: boolean }[]
  approvedImages?: { id: string; url: string; altText: string; caption?: string }[]
  extraMetadata?: Record<string, unknown>
}

export interface PublicSection {
  id: string
  sectionKey: string
  title: string
  description: string
  category: 'Core Website' | 'Support & Services' | 'Announcements & Updates' | 'Public Resources' | 'Custom'
  content: PublicSectionContent
  displayOrder: number
  isEnabled: boolean
  publicationStatus: PublicSectionPublicationStatus
  draftContent?: PublicSectionContent
  publishedContent: PublicSectionContent
  createdAt: string
  updatedAt: string
  createdBy: string
  updatedBy: string
}

export interface PublicNavItem {
  id: string
  key: string
  label: string
  path: string
  description: string
  displayOrder: number
  isEnabled: boolean
  publicationStatus: PublicSectionPublicationStatus
  isDraftModified?: boolean
}

export interface PublicationHistoryItem {
  id: string
  sectionId?: string
  sectionKey?: string
  sectionTitle?: string
  action:
    | 'publish'
    | 'unpublish'
    | 'unpublish_all'
    | 'bulk_publish'
    | 'draft_save'
    | 'create'
    | 'delete'
    | 'toggle_enabled'
    | 'reorder'
    | 'nav_toggle'
    | 'nav_reorder'
    | 'nav_publish'
    | 'nav_show_all'
    | 'nav_hide_all'
    | 'nav_reset'
  previousValue?: string
  newValue?: string
  performedBy: string
  performedAt: string
  notes?: string
}

export interface PublicWebsiteState {
  sections: PublicSection[]
  navItems?: PublicNavItem[]
  lastPublishedAt?: string
  publishedVersion: number
}

// Recruiter Messages & Inquiries
export type RecruiterMessageStatus = 'New' | 'Read' | 'Archived'

export interface RecruiterMessage {
  id: string
  fullName: string
  email: string
  organization?: string
  subject: string
  message: string
  status: RecruiterMessageStatus
  isRead: boolean
  createdAt: string
  updatedAt: string
}

export interface RecruiterMessageSubmitPayload {
  fullName: string
  email: string
  organization?: string
  subject: string
  message: string
  website_trap?: string
}

export interface RecruiterInboxMetrics {
  total: number
  new: number
  read: number
  archived: number
}

