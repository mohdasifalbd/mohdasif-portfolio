import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import App from '../src/App'

describe('Privacy Policy Page and Route Test Suite', () => {
  it('renders official Privacy Policy page on /privacy with all 14 sections', () => {
    render(
      <MemoryRouter initialEntries={['/privacy']}>
        <App />
      </MemoryRouter>
    )

    // Heading and metadata
    expect(screen.getByRole('heading', { level: 1, name: /Privacy Policy/i })).toBeInTheDocument()
    expect(screen.getAllByText('Mohd Asif').length).toBeGreaterThan(0)
    expect(screen.getByText('November 11, 2026')).toBeInTheDocument()

    // 14 Core Section Headings
    expect(screen.getByRole('heading', { level: 2, name: /Introduction/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: /Information We Collect/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: /How We Use Information/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: /Hosting and Third-Party Infrastructure/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: /Administrative Access and Security/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: /Cookies and Similar Technologies/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: /Information Sharing/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: /Data Storage and Retention/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: /Data Security/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: /Your Privacy Choices and Requests/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: /Children's Privacy/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: /External Websites and Links/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: /Changes to This Privacy Policy/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: /Contact Information/i })).toBeInTheDocument()

    // Key compliance terms
    expect(screen.getByText('Cloudflare Pages:')).toBeInTheDocument()
    expect(screen.getByText('Cloudflare D1:')).toBeInTheDocument()
    expect(screen.getByText('Cloudflare Access:')).toBeInTheDocument()
    expect(screen.getAllByText(/Mohdasifalbd@gmail.com/i).length).toBeGreaterThan(0)
    expect(screen.getByText(/Pune, Maharashtra, India/i)).toBeInTheDocument()
  })

  it('redirects from /privacy-policy to /privacy', () => {
    render(
      <MemoryRouter initialEntries={['/privacy-policy']}>
        <App />
      </MemoryRouter>
    )

    expect(screen.getByRole('heading', { level: 1, name: /Privacy Policy/i })).toBeInTheDocument()
  })
})
