import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../src/App'
import { cmsStorage } from '../src/admin/services/cmsStorageService'

describe('Private Admin CMS Suite', () => {
  beforeEach(() => {
    sessionStorage.clear()
    localStorage.clear()
    cmsStorage.setAuthenticatedUser(null)
  })

  it('renders admin login screen on /admin/login with branding and security notice', async () => {
    render(
      <MemoryRouter initialEntries={['/admin/login']}>
        <App />
      </MemoryRouter>
    )

    expect(screen.getByText(/Executive IT Console/i)).toBeInTheDocument()
    expect(screen.getByText(/Cloudflare Zero Trust Protected/i)).toBeInTheDocument()
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Authenticate with Cloudflare Access/i })).toBeInTheDocument()
    })
    expect(screen.getByText(/Server-Verified JWT Assertion/i)).toBeInTheDocument()
  })

  it('rejects invalid password and displays access denied error', async () => {
    render(
      <MemoryRouter initialEntries={['/admin/login']}>
        <App />
      </MemoryRouter>
    )

    // Open token verification input
    fireEvent.click(screen.getByText(/Verify Assertion \/ Test Token/i))

    const assertionInput = screen.getByPlaceholderText(/Enter Access Assertion JWT/i)
    const submitBtn = screen.getByRole('button', { name: /Authenticate Session/i })

    fireEvent.change(assertionInput, { target: { value: 'WrongPassword123' } })
    fireEvent.click(submitBtn)

    await waitFor(() => {
      expect(screen.getByText(/Invalid administrator credentials/i)).toBeInTheDocument()
    })
  })

  it('strictly rejects the deprecated simple password admin', async () => {
    render(
      <MemoryRouter initialEntries={['/admin/login']}>
        <App />
      </MemoryRouter>
    )

    // Open token verification input
    fireEvent.click(screen.getByText(/Verify Assertion \/ Test Token/i))

    const assertionInput = screen.getByPlaceholderText(/Enter Access Assertion JWT/i)
    const submitBtn = screen.getByRole('button', { name: /Authenticate Session/i })

    fireEvent.change(assertionInput, { target: { value: 'admin' } })
    fireEvent.click(submitBtn)

    await waitFor(() => {
      expect(screen.getByText(/Invalid administrator credentials/i)).toBeInTheDocument()
    })
  })

  it('successfully logs in with valid Cloudflare Access assertion and renders Admin Dashboard', async () => {
    render(
      <MemoryRouter initialEntries={['/admin/login']}>
        <App />
      </MemoryRouter>
    )

    // Open token verification input
    fireEvent.click(screen.getByText(/Verify Assertion \/ Test Token/i))

    const assertionInput = screen.getByPlaceholderText(/Enter Access Assertion JWT/i)
    const submitBtn = screen.getByRole('button', { name: /Authenticate Session/i })

    fireEvent.change(assertionInput, { target: { value: 'cf_access_valid_admin_token' } })
    fireEvent.click(submitBtn)

    await waitFor(() => {
      expect(screen.getByText(/System Overview/i)).toBeInTheDocument()
      expect(screen.getByText(/Welcome, MOHD ASIF/i)).toBeInTheDocument()
      expect(screen.getByText(/Content Management Modules/i)).toBeInTheDocument()
    })
  })

  it('redirects unauthenticated user accessing /admin to /admin/login', async () => {
    render(
      <MemoryRouter initialEntries={['/admin']}>
        <App />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getByText(/Executive IT Console/i)).toBeInTheDocument()
    })
  })

  it('tracks draft modification status and allows discard', async () => {
    // Pre-authenticate session via setAuthenticatedUser
    cmsStorage.setAuthenticatedUser({
      id: 'usr-1',
      username: 'admin',
      email: 'Mohdasifalbd@gmail.com',
      displayName: 'Mohd Asif',
      role: 'Super Administrator',
    })

    render(
      <MemoryRouter initialEntries={['/admin']}>
        <App />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getByText(/Welcome, MOHD ASIF/i)).toBeInTheDocument()
    })

    // Modify a draft item directly via cmsStorage
    cmsStorage.saveDraft('profile', {
      ...cmsStorage.getDraftContent().profile,
      role: 'Lead Systems Engineer (L3)',
    })

    expect(cmsStorage.hasDraftChanges()).toBe(true)

    // Discard draft
    cmsStorage.discardDraft()
    expect(cmsStorage.hasDraftChanges()).toBe(false)
  })
})
