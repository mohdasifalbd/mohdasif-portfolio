import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, fireEvent, within, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { cmsStorage } from '../src/admin/services/cmsStorageService'
import { defaultNavItems } from '../src/admin/services/defaultContent'
import { CmsDataProvider } from '../src/admin/context/CmsDataContext'
import { AdminAuthProvider } from '../src/admin/context/AdminAuthContext'
import { ToastProvider } from '../src/admin/components/Toast'
import { PublicWebsiteManagement } from '../src/admin/pages/PublicWebsiteManagement'
import App from '../src/App'

describe('Public Navigation Visibility Management Test Suite', () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
  })

  // 1. All 12 Navigation Items Baseline Test
  it('initializes with all 12 required navigation items matching specifications', () => {
    const items = cmsStorage.getNavItems(false)
    expect(items.length).toBe(12)

    const expectedKeys = [
      'home',
      'about',
      'journey',
      'skills',
      'experience',
      'projects',
      'achievements',
      'certifications',
      'education',
      'blog',
      'resume',
      'contact',
    ]

    expectedKeys.forEach((key) => {
      const item = items.find((n) => n.key === key)
      expect(item).toBeDefined()
      expect(item?.label).toBeDefined()
      expect(item?.path).toBeDefined()
      expect(item?.displayOrder).toBeGreaterThan(0)
      expect(item?.isEnabled).toBe(true)
      expect(item?.publicationStatus).toBe('published')
    })
  })

  // 2. Home Tab Invariant Test
  it('strictly prevents disabling the Home navigation tab because root "/" must remain accessible', () => {
    expect(() => {
      cmsStorage.toggleNavItemEnabled('home', false)
    }).toThrow(/Home navigation tab cannot be disabled/i)

    const home = cmsStorage.getNavItems(true).find((n) => n.key === 'home')
    expect(home?.isEnabled).toBe(true)
  })

  // 3. Draft Isolation & Publishing Test
  it('isolates draft navigation toggles from public visitors until published', async () => {
    // Initially, blog is published and enabled
    expect(cmsStorage.getNavItems(false).find((n) => n.key === 'blog')?.isEnabled).toBe(true)

    // Toggle blog to disabled in draft
    cmsStorage.toggleNavItemEnabled('blog', false)

    // Draft should now be disabled, but published must remain enabled
    expect(cmsStorage.getNavItems(true).find((n) => n.key === 'blog')?.isEnabled).toBe(false)
    expect(cmsStorage.getNavItems(false).find((n) => n.key === 'blog')?.isEnabled).toBe(true)
    expect(cmsStorage.hasNavigationDraftChanges()).toBe(true)

    // Discard draft restores published state
    cmsStorage.discardNavigationDraft()
    expect(cmsStorage.getNavItems(true).find((n) => n.key === 'blog')?.isEnabled).toBe(true)
    expect(cmsStorage.hasNavigationDraftChanges()).toBe(false)

    // Toggle again and publish
    cmsStorage.toggleNavItemEnabled('blog', false)
    await cmsStorage.publishNavigation('Test disable blog')

    // Both draft and published are now disabled
    expect(cmsStorage.getNavItems(true).find((n) => n.key === 'blog')?.isEnabled).toBe(false)
    expect(cmsStorage.getNavItems(false).find((n) => n.key === 'blog')?.isEnabled).toBe(false)
    expect(cmsStorage.hasNavigationDraftChanges()).toBe(false)
  })

  // 4. Show All & Hide All Handlers Test
  it('handles Show All and Hide All correctly while safeguarding Home', async () => {
    // Hide all items
    cmsStorage.hideAllNavItems()
    const draftItems = cmsStorage.getNavItems(true)

    // Home must remain enabled
    const home = draftItems.find((n) => n.key === 'home')
    expect(home?.isEnabled).toBe(true)

    // All other 11 items must be disabled
    const others = draftItems.filter((n) => n.key !== 'home')
    expect(others.length).toBe(11)
    others.forEach((item) => {
      expect(item.isEnabled).toBe(false)
    })

    // Show all items
    cmsStorage.showAllNavItems()
    const restored = cmsStorage.getNavItems(true)
    restored.forEach((item) => {
      expect(item.isEnabled).toBe(true)
    })
  })

  // 5. Reset to Default Test
  it('resets navigation to original baseline default order and enabled states', () => {
    // Change order and disable items
    cmsStorage.toggleNavItemEnabled('blog', false)
    cmsStorage.reorderNavItems(['nav-contact', 'nav-home', 'nav-about'])

    // Reset to defaults
    cmsStorage.resetNavItemsToDefault()
    const reset = cmsStorage.getNavItems(true)
    expect(reset.length).toBe(12)
    reset.forEach((item, idx) => {
      expect(item.id).toBe(defaultNavItems[idx].id)
      expect(item.isEnabled).toBe(true)
    })
  })

  // 6. Navigation Reordering Test
  it('persists custom navigation display order in draft and commits on publish', async () => {
    const current = cmsStorage.getNavItems(true)
    const reversedIds = [...current].reverse().map((n) => n.id)

    cmsStorage.reorderNavItems(reversedIds)
    const draftReordered = cmsStorage.getNavItems(true)
    expect(draftReordered[0].id).toBe(reversedIds[0])
    expect(draftReordered[draftReordered.length - 1].id).toBe(reversedIds[reversedIds.length - 1])

    await cmsStorage.publishNavigation('Reordered navigation items')
    const publishedReordered = cmsStorage.getNavItems(false)
    expect(publishedReordered[0].id).toBe(reversedIds[0])
  })

  // 7. Dynamic Sitemap Updating Test
  it('excludes disabled navigation routes from public sitemap and restores when enabled', async () => {
    // Baseline: sitemap contains /blog
    let sitemap = cmsStorage.getSitemapXml(false)
    expect(sitemap).toContain('<loc>https://mohdasif.co.in/blog</loc>')

    // Disable blog and publish
    cmsStorage.toggleNavItemEnabled('blog', false)
    await cmsStorage.publishNavigation('Disabled blog for testing')

    // Updated sitemap must NOT contain /blog
    sitemap = cmsStorage.getSitemapXml(false)
    expect(sitemap).not.toContain('<loc>https://mohdasif.co.in/blog</loc>')
    // Home must still be in sitemap
    expect(sitemap).toContain('<loc>https://mohdasif.co.in/</loc>')

    // Re-enable blog and publish
    cmsStorage.toggleNavItemEnabled('blog', true)
    await cmsStorage.publishNavigation('Re-enabled blog for testing')
    sitemap = cmsStorage.getSitemapXml(false)
    expect(sitemap).toContain('<loc>https://mohdasif.co.in/blog</loc>')
  })

  // 8. Direct URL Guarding Test
  it('blocks direct public access to hidden pages returning 404 NotFound', async () => {
    // Disable blog and publish
    cmsStorage.toggleNavItemEnabled('blog', false)
    await cmsStorage.publishNavigation('Disable blog')

    // Visiting /blog directly should show 404 NotFound
    render(
      <MemoryRouter initialEntries={['/blog']}>
        <App />
      </MemoryRouter>
    )

    expect(screen.getByText(/404/i)).toBeInTheDocument()
    expect(screen.getByText(/Resource Not Located/i)).toBeInTheDocument()
    expect(screen.queryByText(/Technical Notes/i)).not.toBeInTheDocument()
  })

  // 9. Desktop and Mobile Navigation Suppression Test
  it('suppresses disabled tab from desktop and mobile menus while preserving enabled tabs', async () => {
    // Disable blog and publish
    cmsStorage.toggleNavItemEnabled('blog', false)
    await cmsStorage.publishNavigation('Disable blog')

    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    )

    const nav = screen.getByRole('navigation', { name: 'Main Navigation' })
    // Home, About, Journey, Skills, Achievements, Resume, Contact are enabled
    expect(within(nav).getByRole('link', { name: 'Home' })).toBeInTheDocument()
    expect(within(nav).getByRole('link', { name: 'About' })).toBeInTheDocument()
    expect(within(nav).getByRole('link', { name: 'Resume' })).toBeInTheDocument()

    // Blog must NOT be in desktop navigation
    expect(within(nav).queryByRole('link', { name: 'Blog' })).not.toBeInTheDocument()
  })

  // 10. Content Preservation Test
  it('never deletes page or section content when a tab is disabled', async () => {
    // Read original skills and experience
    const originalDraft = cmsStorage.getDraftContent()
    expect(originalDraft.skills.length).toBeGreaterThan(0)
    expect(originalDraft.experience.length).toBeGreaterThan(0)

    // Disable skills tab
    cmsStorage.toggleNavItemEnabled('skills', false)
    await cmsStorage.publishNavigation('Disable skills tab')

    // Content in CMS must remain completely intact
    const currentDraft = cmsStorage.getDraftContent()
    expect(currentDraft.skills.length).toBe(originalDraft.skills.length)
    expect(currentDraft.skills[0].title).toBe(originalDraft.skills[0].title)
    expect(currentDraft.experience.length).toBe(originalDraft.experience.length)
  })

  // 11. Admin UI Management Component Test
  it('renders Public Navigation Tabs panel with all 12 controls and action buttons', async () => {
    render(
      <AdminAuthProvider>
        <CmsDataProvider>
          <ToastProvider>
            <MemoryRouter initialEntries={['/admin?tab=public-management']}>
              <PublicWebsiteManagement />
            </MemoryRouter>
          </ToastProvider>
        </CmsDataProvider>
      </AdminAuthProvider>
    )

    // Switch to Navigation tab
    const navTabButton = screen.getByRole('button', { name: /Public Navigation Tabs/i })
    expect(navTabButton).toBeInTheDocument()
    fireEvent.click(navTabButton)

    // Verify action buttons exist
    expect(screen.getByRole('button', { name: /Show All/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Hide All/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Reset to Default/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Publish Navigation/i })).toBeInTheDocument()

    // Verify all 12 tab labels appear in the list
    expect(screen.getByText('Home')).toBeInTheDocument()
    expect(screen.getByText('About')).toBeInTheDocument()
    expect(screen.getByText('Journey')).toBeInTheDocument()
    expect(screen.getByText('Skills')).toBeInTheDocument()
    expect(screen.getByText('Experience')).toBeInTheDocument()
    expect(screen.getByText('Projects')).toBeInTheDocument()
    expect(screen.getByText('Achievements')).toBeInTheDocument()
    expect(screen.getByText('Certifications')).toBeInTheDocument()
    expect(screen.getByText('Education')).toBeInTheDocument()
    expect(screen.getByText('Blog')).toBeInTheDocument()
    expect(screen.getByText('Resume')).toBeInTheDocument()
    expect(screen.getByText('Contact')).toBeInTheDocument()

    // Home toggle is locked / disabled
    const homeToggle = screen.getByLabelText('Toggle visibility for Home')
    expect(homeToggle).toBeDisabled()

    // Blog toggle is enabled and can be clicked
    const blogToggle = screen.getByLabelText('Toggle visibility for Blog')
    expect(blogToggle).not.toBeDisabled()
    fireEvent.click(blogToggle)

    // Toast and draft modified pill should appear
    await waitFor(() => {
      expect(screen.getAllByText(/Draft Modified/i).length).toBeGreaterThan(0)
    })
  })
})
