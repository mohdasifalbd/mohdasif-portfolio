import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../src/App'
import { ContactForm } from '../src/components/ContactForm'
import Contact from '../src/pages/Contact'
import Projects from '../src/pages/Projects'
import { siteMeta, impactMetrics } from '../src/data/site'

describe('Phase 2 Improvements Verification Suite', () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
    vi.restoreAllMocks()
  })

  // 1. Primary 7 Navigation Items Test
  it('displays exactly the 7 primary canonical items in visible navigation, excluding duplicate aliases', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    )

    const nav = screen.getByRole('navigation', { name: 'Main Navigation' })
    const expectedPrimary = [
      'Home',
      'About',
      'Journey',
      'Skills',
      'Achievements',
      'Resume',
      'Contact',
    ]

    expectedPrimary.forEach((label) => {
      expect(within(nav).getByRole('link', { name: label })).toBeInTheDocument()
    })

    // Excluded aliases must NOT be in visible header navigation
    const excludedAliases = ['Experience', 'Projects', 'Certifications', 'Education', 'Blog']
    excludedAliases.forEach((alias) => {
      expect(within(nav).queryByRole('link', { name: alias })).not.toBeInTheDocument()
    })
  })

  // 2. Route Aliases Preservation Test
  it('preserves legacy route aliases (/experience, /certifications, /education) as redirects', () => {
    const { unmount: u1 } = render(
      <MemoryRouter initialEntries={['/experience']}>
        <App />
      </MemoryRouter>
    )
    expect(screen.getByRole('heading', { level: 1, name: /Professional Journey/i })).toBeInTheDocument()
    u1()

    const { unmount: u2 } = render(
      <MemoryRouter initialEntries={['/certifications']}>
        <App />
      </MemoryRouter>
    )
    expect(screen.getByRole('heading', { level: 1, name: /Achievements & Certifications/i })).toBeInTheDocument()
    u2()

    const { unmount: u3 } = render(
      <MemoryRouter initialEntries={['/education']}>
        <App />
      </MemoryRouter>
    )
    expect(screen.getByRole('heading', { level: 1, name: /About Mohd Asif/i })).toBeInTheDocument()
    u3()
  })

  // 3. Projects Dedicated Page & Applied Runbooks Framing Test
  it('renders dedicated Projects page transparently presenting incident scenarios as Applied Technical Runbooks / Simulation Scenarios', () => {
    render(
      <MemoryRouter initialEntries={['/projects']}>
        <Projects />
      </MemoryRouter>
    )

    expect(screen.getByRole('heading', { level: 1, name: /Technical Runbooks & Simulations/i })).toBeInTheDocument()
    expect(screen.getByText(/Transparent Technical Runbooks & Simulation Scenarios/i)).toBeInTheDocument()
    expect(screen.getByText(/APPLIED TECHNICAL RUNBOOKS \/ SIMULATION SCENARIOS/i)).toBeInTheDocument()
    expect(screen.getByText(/Simulation & Methodology Notice/i)).toBeInTheDocument()
    expect(screen.getByText(/Applied Troubleshooting Runbooks & RCA/i)).toBeInTheDocument()
  })

  // 4. Contact Form Notice Test
  it('displays accurate notice that submitting opens default email application with message prepared', () => {
    render(<ContactForm />)

    const notice = screen.getByRole('note')
    expect(notice).toBeInTheDocument()
    expect(notice).toHaveTextContent(/Submitting this form opens your default email application with your message prepared/i)
    expect(notice).toHaveTextContent(/This website does not collect or store your form submission/i)
    expect(notice).toHaveTextContent(/Your email provider's privacy practices apply after you send the message/i)
  })

  // 5. Contact Form Copy Email Address Test
  it('provides working Copy Email Address button with clipboard feedback in ContactForm', async () => {
    const writeTextMock = vi.fn().mockResolvedValue(undefined)
    Object.assign(navigator, {
      clipboard: {
        writeText: writeTextMock,
      },
    })

    render(<ContactForm />)

    const copyBtn = screen.getByTestId('contact-form-copy-email-btn')
    expect(copyBtn).toBeInTheDocument()
    expect(copyBtn).toHaveTextContent(/Copy Email Address/i)

    fireEvent.click(copyBtn)

    expect(writeTextMock).toHaveBeenCalledWith(siteMeta.emailPlaceholder)
    expect(await screen.findByText(/Copied to Clipboard!/i)).toBeInTheDocument()
  })

  // 6. Contact Page Copy Email Channel Test
  it('provides working Copy Email button on Contact channels list with visual feedback', async () => {
    const writeTextMock = vi.fn().mockResolvedValue(undefined)
    Object.assign(navigator, {
      clipboard: {
        writeText: writeTextMock,
      },
    })

    render(
      <MemoryRouter initialEntries={['/contact']}>
        <Contact />
      </MemoryRouter>
    )

    const copyBtn = screen.getByTestId('contact-sidebar-copy-email-btn')
    expect(copyBtn).toBeInTheDocument()

    fireEvent.click(copyBtn)

    expect(writeTextMock).toHaveBeenCalledWith(siteMeta.emailPlaceholder)
    expect(await screen.findByText('Copied!')).toBeInTheDocument()
  })

  // 7. Metric Clarification Test
  it('clarifies 95%+ SLA compliance as candidate-reported internal metric via OTRS', () => {
    const slaMetric = impactMetrics.find((m) => m.value === '95%+')
    expect(slaMetric).toBeDefined()
    expect(slaMetric?.verifiedStatus).toBe('Internal Performance Metric (OTRS)')
    expect(slaMetric?.subtext).toMatch(/candidate-reported internal performance metric/i)
  })

  // 8. Footer Links Verification Test
  it('renders refined footer links with primary navigation, Applied Runbooks, and Privacy Policy', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    )

    const footer = screen.getByRole('contentinfo')
    expect(within(footer).getByRole('link', { name: /Applied Runbooks/i })).toHaveAttribute('href', '/projects')
    expect(within(footer).getAllByRole('link', { name: /Privacy Policy/i }).length).toBeGreaterThan(0)
    expect(within(footer).getByRole('link', { name: /Career Journey/i })).toHaveAttribute('href', '/journey')
    expect(within(footer).getByRole('link', { name: /Technical Skills/i })).toHaveAttribute('href', '/skills')
  })
})
