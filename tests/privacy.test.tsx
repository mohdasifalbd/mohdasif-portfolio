import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import App from '../src/App'

describe('Privacy Policy Page and Route Test Suite', () => {
  it('renders official Privacy Policy page on /privacy with 5 consolidated sections', () => {
    render(
      <MemoryRouter initialEntries={['/privacy']}>
        <App />
      </MemoryRouter>
    )

    // Heading and metadata
    expect(screen.getByRole('heading', { level: 1, name: /Privacy Policy/i })).toBeInTheDocument()
    expect(screen.getAllByText('Mohd Asif').length).toBeGreaterThan(0)
    expect(screen.getByText('November 11, 2026')).toBeInTheDocument()

    // 5 Consolidated Section Headings
    expect(screen.getByRole('heading', { level: 2, name: /Overview & Portfolio Scope/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: /Information We Collect & How It Is Used/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: /Cloudflare Edge Infrastructure & Zero Trust Security/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: /Data Rights, Retention & Security Safeguards/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: /Contact Information & Disclosures/i })).toBeInTheDocument()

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
