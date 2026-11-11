import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import App from '../src/App'

describe('Privacy Policy Page and Route Test Suite', () => {
  it('renders official Privacy Policy page on /privacy with 5 finalized executive sections', () => {
    render(
      <MemoryRouter initialEntries={['/privacy']}>
        <App />
      </MemoryRouter>
    )

    // Heading and metadata
    expect(screen.getByRole('heading', { level: 1, name: /Privacy Policy/i })).toBeInTheDocument()
    expect(screen.getAllByText('Mohd Asif').length).toBeGreaterThan(0)
    expect(screen.getByText('November 11, 2026')).toBeInTheDocument()

    // 5 Finalized Section Headings
    expect(screen.getByRole('heading', { level: 2, name: /Overview & Portfolio Scope/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: /Information Collection & Usage/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: /Security, Cookies & Website Protection/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: /Data Rights, Retention & Safeguards/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: /Contact Information & Disclosures/i })).toBeInTheDocument()

    // Key compliance terms & verified real data flows
    expect(screen.getByText('Cloudflare Pages')).toBeInTheDocument()
    expect(screen.getByText('Cloudflare Access')).toBeInTheDocument()
    expect(screen.getByText(/responding to professional enquiries, employment opportunities, recruitment-related communications and collaboration requests/i)).toBeInTheDocument()
    expect(screen.getByText(/Technical information may be processed by Cloudflare to deliver website content, maintain security, detect malicious traffic and provide traffic-related service analytics/i)).toBeInTheDocument()
    expect(screen.getByText(/TLS 1.3/i)).toBeInTheDocument()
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
