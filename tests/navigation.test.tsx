import { render, screen, fireEvent, within } from '@testing-library/react'
import { describe, it, expect, beforeEach } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import App from '../src/App'

describe('Portfolio Navigation and Route Tests', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('renders homepage with brand, tagline, and navigation', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    )

    // Check brand marks
    expect(screen.getAllByText('MOHD ASIF').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Technology. Infrastructure. Innovation.').length).toBeGreaterThan(0)

    // Check hero elements
    expect(screen.getByText('Hello, I’m')).toBeInTheDocument()
    expect(screen.getByText('Mohd Asif.')).toBeInTheDocument()

    // Check 7 primary canonical navigation links exist
    const nav = screen.getByRole('navigation', { name: 'Main Navigation' })
    expect(nav).toBeInTheDocument()
    expect(within(nav).getByRole('link', { name: 'Home' })).toBeInTheDocument()
    expect(within(nav).getByRole('link', { name: 'About' })).toBeInTheDocument()
    expect(within(nav).getByRole('link', { name: 'Journey' })).toBeInTheDocument()
    expect(within(nav).getByRole('link', { name: 'Skills' })).toBeInTheDocument()
    expect(within(nav).getByRole('link', { name: 'Achievements' })).toBeInTheDocument()
    expect(within(nav).getByRole('link', { name: 'Resume' })).toBeInTheDocument()
    expect(within(nav).getByRole('link', { name: 'Contact' })).toBeInTheDocument()
  })

  it('renders About page correctly when navigating to /about', () => {
    render(
      <MemoryRouter initialEntries={['/about']}>
        <App />
      </MemoryRouter>
    )
    expect(screen.getByRole('heading', { level: 1, name: /About Mohd Asif/i })).toBeInTheDocument()
    expect(screen.getByText(/Solving technical challenges with discipline and curiosity/i)).toBeInTheDocument()
  })

  it('renders Journey page correctly when navigating to /journey', () => {
    render(
      <MemoryRouter initialEntries={['/journey']}>
        <App />
      </MemoryRouter>
    )
    expect(screen.getByRole('heading', { level: 1, name: /Professional Journey/i })).toBeInTheDocument()
    expect(screen.getByText(/Verified Career Progression/i)).toBeInTheDocument()
  })

  it('renders Skills page correctly when navigating to /skills', () => {
    render(
      <MemoryRouter initialEntries={['/skills']}>
        <App />
      </MemoryRouter>
    )
    expect(screen.getByRole('heading', { level: 1, name: /Technical Skills/i })).toBeInTheDocument()
    expect(screen.getByText('IT Support & Troubleshooting')).toBeInTheDocument()
    expect(screen.getByText('Windows Administration')).toBeInTheDocument()
    expect(screen.getByText('Active Directory & Group Policy')).toBeInTheDocument()
  })

  it('renders dedicated Projects page with Applied Technical Runbooks and Simulation Scenarios', () => {
    render(
      <MemoryRouter initialEntries={['/projects']}>
        <App />
      </MemoryRouter>
    )
    expect(screen.getByRole('heading', { level: 1, name: /Technical Runbooks & Simulations/i })).toBeInTheDocument()
    expect(screen.getByText(/Transparent Technical Runbooks & Simulation Scenarios/i)).toBeInTheDocument()
    expect(screen.getByText(/APPLIED TECHNICAL RUNBOOKS \/ SIMULATION SCENARIOS/i)).toBeInTheDocument()
  })

  it('redirects legacy alias routes (/experience, /certifications, /education) to canonical pages', () => {
    const { unmount: unmount1 } = render(
      <MemoryRouter initialEntries={['/experience']}>
        <App />
      </MemoryRouter>
    )
    expect(screen.getByRole('heading', { level: 1, name: /Professional Journey/i })).toBeInTheDocument()
    unmount1()

    const { unmount: unmount2 } = render(
      <MemoryRouter initialEntries={['/certifications']}>
        <App />
      </MemoryRouter>
    )
    expect(screen.getByRole('heading', { level: 1, name: /Achievements & Certifications/i })).toBeInTheDocument()
    unmount2()

    const { unmount: unmount3 } = render(
      <MemoryRouter initialEntries={['/education']}>
        <App />
      </MemoryRouter>
    )
    expect(screen.getByRole('heading', { level: 1, name: /About Mohd Asif/i })).toBeInTheDocument()
    unmount3()
  })

  it('renders Achievements page correctly when navigating to /achievements', () => {
    render(
      <MemoryRouter initialEntries={['/achievements']}>
        <App />
      </MemoryRouter>
    )
    expect(screen.getByRole('heading', { level: 1, name: /Achievements & Certifications/i })).toBeInTheDocument()
    expect(screen.getByText(/Enterprise IT Operations & Support Mastery/i)).toBeInTheDocument()
  })

  it('renders Blog page correctly when navigating to /blog', () => {
    render(
      <MemoryRouter initialEntries={['/blog']}>
        <App />
      </MemoryRouter>
    )
    expect(screen.getByRole('heading', { level: 1, name: /Technical Notes/i })).toBeInTheDocument()
    expect(screen.getByText(/Enterprise Group Policy Architecture/i)).toBeInTheDocument()
  })

  it('renders Resume page correctly when navigating to /resume', () => {
    render(
      <MemoryRouter initialEntries={['/resume']}>
        <App />
      </MemoryRouter>
    )
    expect(screen.getByRole('heading', { level: 1, name: /Professional Resume/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Save as PDF/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Print Resume/i })).toBeInTheDocument()
  })

  it('renders Contact page correctly when navigating to /contact', () => {
    render(
      <MemoryRouter initialEntries={['/contact']}>
        <App />
      </MemoryRouter>
    )
    expect(screen.getByRole('heading', { level: 1, name: /Get in Touch/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Dispatch Inquiry/i })).toBeInTheDocument()
  })

  it('renders 404 NotFound page for invalid route', () => {
    render(
      <MemoryRouter initialEntries={['/nonexistent-route']}>
        <App />
      </MemoryRouter>
    )
    expect(screen.getByRole('heading', { level: 1, name: /Page Not Found/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Return to Homepage/i })).toBeInTheDocument()
  })
})
