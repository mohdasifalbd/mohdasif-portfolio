import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { cmsStorage } from '../src/admin/services/cmsStorageService'
import { CmsDataProvider } from '../src/admin/context/CmsDataContext'
import { AdminAuthProvider } from '../src/admin/context/AdminAuthContext'
import { ToastProvider } from '../src/admin/components/Toast'
import { PublicWebsiteManagement } from '../src/admin/pages/PublicWebsiteManagement'
import App from '../src/App'

describe('Public Website Management Module Test Suite', () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
  })

  // 1. Initial State & Default Requirements Test
  it('initializes with all 8 baseline sections matching strict publication requirements', () => {
    const sections = cmsStorage.getPublicSections(true)
    expect(sections.length).toBeGreaterThanOrEqual(8)

    // Check specific baseline section publication statuses
    const about = sections.find((s) => s.sectionKey === 'about')
    const services = sections.find((s) => s.sectionKey === 'services')
    const team = sections.find((s) => s.sectionKey === 'team')
    const contact = sections.find((s) => s.sectionKey === 'contact')
    const announcements = sections.find((s) => s.sectionKey === 'announcements')
    const documents = sections.find((s) => s.sectionKey === 'documents')
    const news = sections.find((s) => s.sectionKey === 'news')
    const custom = sections.find((s) => s.category === 'Custom')

    // About Us: Configurable (Default: Enabled, Published)
    expect(about).toBeDefined()
    expect(about?.isEnabled).toBe(true)
    expect(about?.publicationStatus).toBe('published')

    // Services: Configurable (Default: Enabled, Published)
    expect(services).toBeDefined()
    expect(services?.isEnabled).toBe(true)
    expect(services?.publicationStatus).toBe('published')

    // Team Members: Default Hidden (Disabled, Unpublished)
    expect(team).toBeDefined()
    expect(team?.isEnabled).toBe(false)
    expect(team?.publicationStatus).toBe('unpublished')

    // Contact Information: Configurable (Default: Enabled, Published)
    expect(contact).toBeDefined()
    expect(contact?.isEnabled).toBe(true)
    expect(contact?.publicationStatus).toBe('published')

    // Announcements: Default Hidden (Disabled, Unpublished)
    expect(announcements).toBeDefined()
    expect(announcements?.isEnabled).toBe(false)
    expect(announcements?.publicationStatus).toBe('unpublished')

    // Public Documents: Default Hidden (Disabled, Unpublished)
    expect(documents).toBeDefined()
    expect(documents?.isEnabled).toBe(false)
    expect(documents?.publicationStatus).toBe('unpublished')

    // News & Updates: Default Hidden (Disabled, Unpublished)
    expect(news).toBeDefined()
    expect(news?.isEnabled).toBe(false)
    expect(news?.publicationStatus).toBe('unpublished')

    // Custom Sections: Default Hidden (Disabled, Draft)
    expect(custom).toBeDefined()
    expect(custom?.isEnabled).toBe(false)
    expect(custom?.publicationStatus).toBe('draft')
  })

  // 2. Visibility Toggling & State Transitions
  it('toggles section visibility and transitions publication status accordingly', () => {
    const sections = cmsStorage.getPublicSections(true)
    const about = sections.find((s) => s.sectionKey === 'about')!

    // Toggle off (Disable)
    const disabledAbout = cmsStorage.toggleSectionEnabled(about.id, false)
    expect(disabledAbout.isEnabled).toBe(false)
    expect(disabledAbout.publicationStatus).toBe('disabled')

    // Toggle on (Re-enable)
    const reenabledAbout = cmsStorage.toggleSectionEnabled(about.id, true)
    expect(reenabledAbout.isEnabled).toBe(true)
    expect(reenabledAbout.publicationStatus).toBe('published')
  })

  // 3. Custom Section Creation, Default Status & Deletion Protection
  it('creates custom sections as hidden draft and prevents deletion of core baseline sections', () => {
    // Create new custom section
    const newCustom = cmsStorage.createCustomSection({
      title: 'Partner Enterprise Roster',
      description: 'Vendor partners and hardware logistics network',
      category: 'Custom',
      content: {
        headline: 'Verified Hardware Partners',
        bodyMarkdown: 'Dell, HP, Lenovo enterprise authorized vendors',
      },
    })

    expect(newCustom.isEnabled).toBe(false) // Never automatically enabled
    expect(newCustom.publicationStatus).toBe('draft') // Never automatically published
    expect(newCustom.category).toBe('Custom')

    // Verify deletion of custom section succeeds
    const deleted = cmsStorage.deleteCustomSection(newCustom.id)
    expect(deleted).toBe(true)

    // Verify core baseline sections cannot be deleted
    const coreAbout = cmsStorage.getPublicSection('about')!
    expect(() => {
      cmsStorage.deleteCustomSection(coreAbout.id)
    }).toThrow(/Core website sections cannot be deleted/i)
  })

  // 4. Input Sanitization & Draft Editing
  it('sanitizes malicious script tags and updates draft content without modifying published state', () => {
    const about = cmsStorage.getPublicSection('about')!
    const publishedHeadlineBefore = about.publishedContent?.headline

    const updated = cmsStorage.updateSectionDraft(about.id, {
      headline: '<script>alert("XSS")</script>Secure Enterprise Operations',
      bodyMarkdown: 'Clean and safe content<img src=x onerror=alert(1)>',
    })

    // XSS tags must be stripped
    expect(updated.draftContent.headline).not.toContain('<script>')
    expect(updated.draftContent.headline).toContain('Secure Enterprise Operations')
    expect(updated.publicationStatus).toBe('draft')

    // Published content must remain untouched until published
    const refetched = cmsStorage.getPublicSection('about')!
    expect(refetched.publishedContent.headline).toBe(publishedHeadlineBefore)
  })

  // 5. Publishing Controls & RBAC Enforcement
  it('enforces Super Administrator role for publishing and logs audit history', () => {
    const team = cmsStorage.getPublicSection('team')!

    // Attempt publish as non-admin editor
    expect(() => {
      cmsStorage.publishSection(team.id, 'Unauthorized User')
    }).toThrow(/Only Super Administrators/i)

    // Publish as Super Administrator
    const publishedTeam = cmsStorage.publishSection(team.id, 'Mohd Asif (Administrator)', 'Production release')
    expect(publishedTeam.publicationStatus).toBe('published')
    expect(publishedTeam.publishedContent.headline).toBe(publishedTeam.draftContent.headline)

    // Verify audit record was created
    const history = cmsStorage.getPublicationHistory()
    const latestEvent = history[0]
    expect(latestEvent.action).toBe('publish')
    expect(latestEvent.sectionKey).toBe('team')
    expect(latestEvent.performedBy).toBe('Mohd Asif (Administrator)')
  })

  // 6. Bulk Publishing and Emergency Unpublish All
  it('supports bulk publish of all enabled sections and emergency unpublish all', () => {
    // Bulk publish all enabled sections
    const bulkPublished = cmsStorage.publishAllEnabled('Mohd Asif (Administrator)', 'Bulk release')
    bulkPublished.forEach((sec) => {
      if (sec.isEnabled) {
        expect(sec.publicationStatus).toBe('published')
      }
    })

    // Emergency Unpublish All
    const allUnpublished = cmsStorage.unpublishAll('Mohd Asif (Administrator)', 'Emergency maintenance')
    allUnpublished.forEach((sec) => {
      expect(sec.publicationStatus).toBe('unpublished')
    })

    // Verify audit logs
    const history = cmsStorage.getPublicationHistory()
    expect(history.some((h) => h.action === 'unpublish_all')).toBe(true)
  })

  // 7. Strict Public API & Data Isolation Engine
  it('strictly isolates public API data: never returns unpublished, disabled or draft content to visitors', () => {
    // Stage custom section with sensitive draft notes
    const custom = cmsStorage.createCustomSection({
      title: 'Confidential Internal Operations',
      description: 'Internal project plan',
      content: {
        headline: 'Confidential Internal Project',
        bodyMarkdown: 'Do not leak to public',
      },
    })

    // Update draft of an enabled section
    cmsStorage.updateSectionDraft('about', {
      headline: 'Unpublished Draft Headline',
    })

    // Retrieve public website content
    const publicContent = cmsStorage.getPublicWebsiteContent()

    // 1. Must only contain enabled AND published sections
    publicContent.sections.forEach((sec) => {
      expect(sec.isEnabled).toBe(true)
      expect(sec.publicationStatus).toBe('published')
      // Must NOT leak draftContent object
      expect((sec as unknown as Record<string, unknown>).draftContent).toBeUndefined()
    })

    // 2. Must not contain the custom draft section
    const foundCustom = publicContent.sections.find((s) => s.id === custom.id)
    expect(foundCustom).toBeUndefined()

    // 3. Must return publishedContent, not the unpublished draft headline
    const publicAbout = publicContent.sections.find((s) => s.sectionKey === 'about')!
    expect(publicAbout.content.headline).not.toBe('Unpublished Draft Headline')
  })

  // 8. UI Rendering Test in Admin Panel
  it('renders Public Website Management UI with tabs, metrics, and section controls', async () => {
    render(
      <MemoryRouter>
        <AdminAuthProvider>
          <CmsDataProvider>
            <ToastProvider>
              <PublicWebsiteManagement />
            </ToastProvider>
          </CmsDataProvider>
        </AdminAuthProvider>
      </MemoryRouter>
    )

    // Header & Stats
    expect(screen.getByText(/Public Website Management/i)).toBeInTheDocument()
    expect(screen.getByText(/Total Sections/i)).toBeInTheDocument()
    expect(screen.getByText(/Live & Published/i)).toBeInTheDocument()
    expect(screen.getAllByText(/Draft Pending/i).length).toBeGreaterThan(0)

    // Bulk buttons
    expect(screen.getByRole('button', { name: /Add Custom Section/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Publish All Enabled/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Unpublish All/i })).toBeInTheDocument()

    // Sub-tabs
    expect(screen.getByRole('button', { name: /Visibility & Content Management/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Public Preview/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Publication Audit Log/i })).toBeInTheDocument()

    // Baseline sections in list
    expect(screen.getByText(/About Us & Executive Summary/i)).toBeInTheDocument()
    expect(screen.getByText(/IT Services & Support Operations/i)).toBeInTheDocument()
    expect(screen.getByText(/Contact Information & Inquiries/i)).toBeInTheDocument()
  })

  // 9. Integration with Homepage
  it('respects section visibility toggles on the live public homepage', async () => {
    // Disable 'services' section
    cmsStorage.toggleSectionEnabled('services', false)

    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    )

    // The homepage renders successfully
    expect(screen.getAllByText(/Mohd Asif/i).length).toBeGreaterThan(0)

    // Services focus area should be suppressed when disabled
    await waitFor(() => {
      expect(screen.queryByLabelText(/Areas of Expertise/i)).not.toBeInTheDocument()
    })
  })
})
