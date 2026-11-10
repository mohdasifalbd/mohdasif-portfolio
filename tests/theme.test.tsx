import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, beforeEach } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import App from '../src/App'

describe('Theme Switcher & Mobile Menu Tests', () => {
  beforeEach(() => {
    localStorage.clear()
    document.documentElement.className = ''
  })

  it('toggles between dark and light themes and persists in localStorage', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    )

    const themeBtn = screen.getByRole('button', { name: /Switch to light mode/i })
    expect(themeBtn).toBeInTheDocument()

    // Click to switch to light mode
    fireEvent.click(themeBtn)
    expect(localStorage.getItem('asif_portfolio_theme')).toBe('light')
    expect(document.documentElement.classList.contains('light-mode')).toBe(true)

    // Button title/aria should now indicate switching back to dark mode
    const darkToggleBtn = screen.getByRole('button', { name: /Switch to dark mode/i })
    expect(darkToggleBtn).toBeInTheDocument()

    // Click to switch back to dark mode
    fireEvent.click(darkToggleBtn)
    expect(localStorage.getItem('asif_portfolio_theme')).toBe('dark')
    expect(document.documentElement.classList.contains('dark-mode')).toBe(true)
  })

  it('opens and closes mobile menu drawer properly', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    )

    const menuToggle = screen.getByRole('button', { name: /Open navigation menu/i })
    expect(menuToggle).toBeInTheDocument()

    // Open mobile menu
    fireEvent.click(menuToggle)

    const mobileDrawer = screen.getByRole('dialog', { name: /Mobile Navigation/i })
    expect(mobileDrawer).toBeInTheDocument()

    // Close mobile menu via close button
    const closeBtn = screen.getByRole('button', { name: /Close menu/i })
    fireEvent.click(closeBtn)

    expect(screen.queryByRole('dialog', { name: /Mobile Navigation/i })).not.toBeInTheDocument()
  })
})
