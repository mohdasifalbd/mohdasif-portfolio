import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import Skills from '../src/pages/Skills'

describe('Technical Skills Page Tests', () => {
  it('renders all 9 enterprise technical skill categories', () => {
    render(
      <MemoryRouter>
        <Skills />
      </MemoryRouter>
    )

    // Heading and methodology standard
    expect(screen.getByRole('heading', { level: 1, name: /Technical Skills/i })).toBeInTheDocument()
    expect(screen.getByText('Honest Proficiency Representation')).toBeInTheDocument()
    expect(screen.getByText('Proficiency Classification Standard')).toBeInTheDocument()

    // 9 Enterprise Categories
    expect(screen.getByText('IT Support & Troubleshooting')).toBeInTheDocument()
    expect(screen.getByText('Windows Administration')).toBeInTheDocument()
    expect(screen.getByText('Active Directory & Group Policy')).toBeInTheDocument()
    expect(screen.getAllByText('Microsoft 365')[0]).toBeInTheDocument()
    expect(screen.getAllByText('Exchange Online')[0]).toBeInTheDocument()
    expect(screen.getByText('Networking')).toBeInTheDocument()
    expect(screen.getByText('Infrastructure')).toBeInTheDocument()
    expect(screen.getByText('ITSM')).toBeInTheDocument()
    expect(screen.getByText('Automation and Scripting')).toBeInTheDocument()
  })

  it('filters skills interactively when clicking category filter tabs', () => {
    render(
      <MemoryRouter>
        <Skills />
      </MemoryRouter>
    )

    // Initially all 9 categories rendered
    const cloudFilter = screen.getByRole('tab', { name: 'Cloud & Identity (M365)' })
    fireEvent.click(cloudFilter)

    expect(screen.getAllByText('Microsoft 365')[0]).toBeInTheDocument()
    expect(screen.getAllByText('Exchange Online')[0]).toBeInTheDocument()

    // Query non-cloud category which should now be hidden
    expect(screen.queryByText('IT Support & Troubleshooting')).not.toBeInTheDocument()

    // Return to All Categories
    const allFilter = screen.getByRole('tab', { name: 'All 9 Categories' })
    fireEvent.click(allFilter)
    expect(screen.getByText('IT Support & Troubleshooting')).toBeInTheDocument()
  })
})
