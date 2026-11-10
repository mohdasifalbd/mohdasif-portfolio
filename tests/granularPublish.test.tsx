import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { cmsStorage } from '../src/admin/services/cmsStorageService'
import { CmsDataProvider } from '../src/admin/context/CmsDataContext'
import { AdminAuthProvider } from '../src/admin/context/AdminAuthContext'
import { ToastProvider } from '../src/admin/components/Toast'
import { PublishModal } from '../src/admin/components/PublishModal'

describe('Granular Field-Level Selective Publishing Test Suite', () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
  })

  it('lists all granular publishable fields across portfolio sections and navigation tabs', () => {
    const fields = cmsStorage.getPublishableFields()
    expect(fields.length).toBeGreaterThan(25)

    // Verify key fields exist
    const fieldIds = fields.map((f) => f.id)
    expect(fieldIds).toContain('profile.brand')
    expect(fieldIds).toContain('profile.role')
    expect(fieldIds).toContain('profile.tagline')
    expect(fieldIds).toContain('about.summary')
    expect(fieldIds).toContain('contact.email')
    expect(fieldIds).toContain('contact.location')
    expect(fieldIds).toContain('resume.all')
    expect(fieldIds).toContain('nav.blog')
    expect(fieldIds).toContain('nav.projects')

    // Initial state: core portfolio fields and navigation tabs are unmodified
    const coreFields = fields.filter((f) => f.sectionKey !== 'sections')
    expect(coreFields.length).toBeGreaterThan(20)
    coreFields.forEach((f) => {
      expect(f.isModified).toBe(false)
    })
  })

  it('accurately detects modified fields when draft changes are saved', () => {
    // Modify profile role in draft only
    const draft = cmsStorage.getDraftContent()
    const updatedProfile = {
      ...draft.profile,
      role: 'Staff Cloud Infrastructure Engineer',
    }
    cmsStorage.saveDraft('profile', updatedProfile)

    const fields = cmsStorage.getPublishableFields()
    const roleField = fields.find((f) => f.id === 'profile.role')
    const brandField = fields.find((f) => f.id === 'profile.brand')

    expect(roleField?.isModified).toBe(true)
    expect(roleField?.draftDisplay).toBe('Staff Cloud Infrastructure Engineer')
    expect(brandField?.isModified).toBe(false)
  })

  it('selectively publishes only chosen fields, leaving unselected draft changes isolated', () => {
    // 1. Edit profile.role AND about.summary in draft
    const draft = cmsStorage.getDraftContent()
    cmsStorage.saveDraft('profile', {
      ...draft.profile,
      role: 'Principal Cloud Architect',
    })
    cmsStorage.saveDraft('about', {
      ...draft.about,
      summary: 'Brand new confidential bio summary',
    })

    // Verify both are modified
    let fields = cmsStorage.getPublishableFields()
    expect(fields.find((f) => f.id === 'profile.role')?.isModified).toBe(true)
    expect(fields.find((f) => f.id === 'about.summary')?.isModified).toBe(true)

    // 2. Selectively publish ONLY 'profile.role'
    const revision = cmsStorage.publishSelective(['profile.role'], 'Publish role update only')

    expect(revision.publishedFields).toContain('profile.role')
    expect(revision.publishedFields).not.toContain('about.summary')

    // 3. Verify public published portfolio has new role, but original about summary
    const published = cmsStorage.getPublishedContent()
    expect(published.profile.role).toBe('Principal Cloud Architect')
    expect(published.about.summary).not.toBe('Brand new confidential bio summary')

    // 4. Verify draft still preserves unpublished about.summary
    const updatedDraft = cmsStorage.getDraftContent()
    expect(updatedDraft.about.summary).toBe('Brand new confidential bio summary')

    // 5. CMS should still have draft changes because about.summary is still uncommitted
    expect(cmsStorage.hasDraftChanges()).toBe(true)

    // 6. Now selectively publish 'about.summary'
    cmsStorage.publishSelective(['about.summary'], 'Publish about summary')
    const fullyPublished = cmsStorage.getPublishedContent()
    expect(fullyPublished.about.summary).toBe('Brand new confidential bio summary')

    // Now all changes are published, no remaining draft changes
    expect(cmsStorage.hasDraftChanges()).toBe(false)
  })

  it('renders PublishModal with granular field selectors and filters', async () => {
    // Prepare a modified draft
    const draft = cmsStorage.getDraftContent()
    cmsStorage.saveDraft('profile', {
      ...draft.profile,
      role: 'Senior DevOps Specialist',
    })

    let modalClosed = false

    render(
      <MemoryRouter>
        <AdminAuthProvider>
          <CmsDataProvider>
            <ToastProvider>
              <PublishModal isOpen={true} onClose={() => { modalClosed = true }} />
            </ToastProvider>
          </CmsDataProvider>
        </AdminAuthProvider>
      </MemoryRouter>
    )

    // Modal title & mode selectors
    expect(screen.getByText(/Granular Publication Console/i)).toBeInTheDocument()
    expect(screen.getByText(/Select Specific Fields/i)).toBeInTheDocument()
    expect(screen.getByText(/Publish Entire Portfolio/i)).toBeInTheDocument()

    // Modified field pill button
    const selectModifiedBtn = screen.getByRole('button', { name: /Select All Modified/i })
    expect(selectModifiedBtn).toBeInTheDocument()

    // Click select all modified
    fireEvent.click(selectModifiedBtn)

    // Verify counter shows selected items
    expect(screen.getAllByText(/selected/i).length).toBeGreaterThan(0)

    // Test search filter
    const searchInput = screen.getByPlaceholderText(/Search fields/i)
    fireEvent.change(searchInput, { target: { value: 'role' } })
    expect(screen.getByText(/Primary Role Title/i)).toBeInTheDocument()
  })
})
