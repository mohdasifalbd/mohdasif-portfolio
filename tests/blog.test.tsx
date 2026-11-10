import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import App from '../src/App'

describe('Blog & Article Pages Tests', () => {
  it('renders all blog articles on /blog', () => {
    render(
      <MemoryRouter initialEntries={['/blog']}>
        <App />
      </MemoryRouter>
    )

    expect(screen.getByRole('heading', { level: 1, name: /Technical Notes/i })).toBeInTheDocument()
    expect(
      screen.getByText(/Enterprise Group Policy Architecture: Clean OU Hierarchy and Minimal GPO Bloat/i)
    ).toBeInTheDocument()
    expect(
      screen.getByText(/Microsoft 365 Tenant Security Baseline: Practical Hardening for Enterprise IT/i)
    ).toBeInTheDocument()
    expect(
      screen.getByText(/A 7-Step Methodical Framework for Troubleshooting Corporate Network Outages/i)
    ).toBeInTheDocument()
    expect(
      screen.getByText(/Enterprise Offboarding Automation: A Zero-Trust PowerShell Runbook/i)
    ).toBeInTheDocument()
  })

  it('renders specific article detail page on /blog/:slug', () => {
    render(
      <MemoryRouter initialEntries={['/blog/mastering-active-directory-gpo-hygiene']}>
        <App />
      </MemoryRouter>
    )

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /Enterprise Group Policy Architecture/i,
      })
    ).toBeInTheDocument()
    expect(screen.getByText(/Executive & Practical Takeaways/i)).toBeInTheDocument()
    expect(screen.getByText(/In growing enterprise environments, Group Policy Objects/i)).toBeInTheDocument()
    expect(screen.getByText(/Written by Mohd Asif/i)).toBeInTheDocument()
  })

  it('shows Article Not Found for nonexistent slug', () => {
    render(
      <MemoryRouter initialEntries={['/blog/nonexistent-article-slug']}>
        <App />
      </MemoryRouter>
    )

    expect(screen.getByText('Article Not Found')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Back to All Articles/i })).toBeInTheDocument()
  })
})
