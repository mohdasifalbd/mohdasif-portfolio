import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { getAdminEnvironment } from '../src/admin/utils/environment'
import { AdminTopBar } from '../src/admin/components/AdminTopBar'
import { AdminSidebar } from '../src/admin/components/AdminSidebar'
import { PublishModal } from '../src/admin/components/PublishModal'
import { SiteLayout } from '../src/components/SiteLayout'
import { PowerShellTerminal } from '../src/components/PowerShellTerminal'
import { CmsDataProvider } from '../src/admin/context/CmsDataContext'
import { AdminAuthProvider } from '../src/admin/context/AdminAuthContext'
import { ToastProvider } from '../src/admin/components/Toast'

describe('Phase 1 Improvements Verification Test Suite', () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
  })

  describe('1. Environment Detection Utility (getAdminEnvironment)', () => {
    it('accurately identifies production domains with amber badge and production flag', () => {
      const prod1 = getAdminEnvironment('mohdasif.co.in')
      expect(prod1.env).toBe('production')
      expect(prod1.label).toBe('PRODUCTION')
      expect(prod1.isProduction).toBe(true)
      expect(prod1.isStaging).toBe(false)
      expect(prod1.badgeColor).toBe('amber')
      expect(prod1.hostname).toBe('mohdasif.co.in')

      const prod2 = getAdminEnvironment('www.mohdasif.co.in')
      expect(prod2.env).toBe('production')
      expect(prod2.isProduction).toBe(true)
    })

    it('accurately identifies staging domains with cyan badge and staging flag', () => {
      const staging1 = getAdminEnvironment('staging.mohdasif-portfolio.pages.dev')
      expect(staging1.env).toBe('staging')
      expect(staging1.label).toBe('STAGING SANDBOX')
      expect(staging1.isProduction).toBe(false)
      expect(staging1.isStaging).toBe(true)
      expect(staging1.badgeColor).toBe('cyan')

      const staging2 = getAdminEnvironment('staging.pages.dev')
      expect(staging2.env).toBe('staging')
      expect(staging2.isStaging).toBe(true)
    })

    it('accurately identifies local development servers with neutral grey badge', () => {
      const local1 = getAdminEnvironment('localhost')
      expect(local1.env).toBe('local')
      expect(local1.label).toBe('LOCAL DEVELOPMENT')
      expect(local1.isProduction).toBe(false)
      expect(local1.isStaging).toBe(false)
      expect(local1.badgeColor).toBe('slate')

      const local2 = getAdminEnvironment('127.0.0.1')
      expect(local2.env).toBe('local')
    })

    it('accurately maps unknown/unmapped preview hosts to PREVIEW / UNMAPPED', () => {
      const preview = getAdminEnvironment('feature-xyz.mohdasif-portfolio.pages.dev')
      expect(preview.env).toBe('preview')
      expect(preview.label).toBe('PREVIEW / UNMAPPED')
      expect(preview.isProduction).toBe(false)
      expect(preview.isStaging).toBe(false)
      expect(preview.badgeColor).toBe('purple')
    })
  })

  describe('2. Admin Environment Indicator in TopBar and Sidebar', () => {
    it('renders environment indicator badge in AdminTopBar', () => {
      render(
        <MemoryRouter>
          <AdminAuthProvider>
            <CmsDataProvider>
              <ToastProvider>
                <AdminTopBar onToggleSidebar={() => {}} />
              </ToastProvider>
            </CmsDataProvider>
          </AdminAuthProvider>
        </MemoryRouter>
      )

      const badge = screen.getByTestId('admin-env-badge')
      expect(badge).toBeInTheDocument()
      expect(badge).toHaveTextContent(/LOCAL DEVELOPMENT/i)
    })

    it('renders environment indicator and dynamic hostname in AdminSidebar', () => {
      render(
        <MemoryRouter>
          <AdminAuthProvider>
            <CmsDataProvider>
              <ToastProvider>
                <AdminSidebar isOpen={true} onClose={() => {}} />
              </ToastProvider>
            </CmsDataProvider>
          </AdminAuthProvider>
        </MemoryRouter>
      )

      const sidebarBadge = screen.getByTestId('admin-sidebar-env-badge')
      expect(sidebarBadge).toBeInTheDocument()
      expect(sidebarBadge).toHaveTextContent(/LOCAL DEVELOPMENT/i)

      // Ensure the "Visit Live Website" link displays dynamic hostname, NOT hardcoded mohdasif.co.in in local/staging
      expect(screen.getByText('localhost')).toBeInTheDocument()
    })
  })

  describe('3. PublishModal Environment-Aware Safety & Explicit Production Confirmation', () => {
    it('displays staging/local environment notice when not on production', () => {
      render(
        <MemoryRouter>
          <AdminAuthProvider>
            <CmsDataProvider>
              <ToastProvider>
                <PublishModal isOpen={true} onClose={() => {}} />
              </ToastProvider>
            </CmsDataProvider>
          </AdminAuthProvider>
        </MemoryRouter>
      )

      expect(screen.getByTestId('publish-env-notice')).toBeInTheDocument()
      expect(screen.queryByTestId('publish-prod-warning')).not.toBeInTheDocument()
    })

    it('displays caution banner and requires explicit checkbox confirmation when on production', async () => {
      // Mock window.location.hostname to production
      const originalLocation = window.location
      Object.defineProperty(window, 'location', {
        configurable: true,
        value: { ...originalLocation, hostname: 'mohdasif.co.in' },
      })

      try {
        render(
          <MemoryRouter>
            <AdminAuthProvider>
              <CmsDataProvider>
                <ToastProvider>
                  <PublishModal isOpen={true} onClose={() => {}} />
                </ToastProvider>
              </CmsDataProvider>
            </AdminAuthProvider>
          </MemoryRouter>
        )

        // Production warning is rendered
        const warning = screen.getByTestId('publish-prod-warning')
        expect(warning).toBeInTheDocument()
        expect(warning).toHaveTextContent(/PRODUCTION DEPLOYMENT WARNING/i)
        expect(warning).toHaveTextContent('mohdasif.co.in')

        // Checkbox exists
        const checkbox = screen.getByTestId('prod-confirm-checkbox') as HTMLInputElement
        expect(checkbox).toBeInTheDocument()
        expect(checkbox.checked).toBe(false)

        // Publish button should be disabled before checking the box
        const publishButton = screen.getByTestId('publish-submit-button')
        expect(publishButton).toBeDisabled()

        // Check the production confirmation box
        fireEvent.click(checkbox)
        expect(checkbox.checked).toBe(true)

        // Now publish button is enabled (with default selection)
        expect(publishButton).not.toBeDisabled()
      } finally {
        Object.defineProperty(window, 'location', {
          configurable: true,
          value: originalLocation,
        })
      }
    })
  })

  describe('4. Keyboard Accessibility & Skip to Main Content Link', () => {
    it('renders Skip to Main Content link pointing to #main-content', () => {
      render(
        <MemoryRouter>
          <SiteLayout>
            <div>Test Child Content</div>
          </SiteLayout>
        </MemoryRouter>
      )

      const skipLink = screen.getByRole('link', { name: /Skip to main content/i })
      expect(skipLink).toBeInTheDocument()
      expect(skipLink).toHaveAttribute('href', '#main-content')
      expect(skipLink).toHaveClass('skip-to-content')

      const mainElement = screen.getByRole('main')
      expect(mainElement).toHaveAttribute('id', 'main-content')
      expect(mainElement).toHaveAttribute('tabIndex', '-1')
    })
  })

  describe('5. PowerShell Terminal Light Theme Contrast & Fixed Dark Appearance', () => {
    it('renders terminal with elevated simulation badge and interactive commands', () => {
      render(<PowerShellTerminal />)

      expect(screen.getByText(/PowerShell 7.4.5 — Enterprise Admin Session/i)).toBeInTheDocument()
      expect(screen.getByText(/ONLINE · SIMULATION/i)).toBeInTheDocument()
      expect(screen.getByRole('log', { name: /Terminal command history output/i })).toBeInTheDocument()
      expect(screen.getByPlaceholderText(/Type 'help'/i)).toBeInTheDocument()
    })
  })
})
