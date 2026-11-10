import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { CommandPalette } from '../src/components/CommandPalette'
import App from '../src/App'

describe('Command Palette Tests', () => {
  it('renders command palette when open with search input and default commands', () => {
    const handleClose = vi.fn()
    const handleToggleTheme = vi.fn()

    render(
      <MemoryRouter>
        <CommandPalette
          isOpen={true}
          onClose={handleClose}
          theme="dark"
          toggleTheme={handleToggleTheme}
        />
      </MemoryRouter>
    )

    expect(screen.getByRole('dialog', { name: /Executive Command Palette/i })).toBeInTheDocument()
    expect(screen.getByPlaceholderText(/Search commands, runbooks/i)).toBeInTheDocument()
    expect(screen.getByText('Home')).toBeInTheDocument()
    expect(screen.getByText(/Professional Journey & Incident RCA/i)).toBeInTheDocument()
  })

  it('filters commands accurately when searching for Kerberos', () => {
    const handleClose = vi.fn()
    const handleToggleTheme = vi.fn()

    render(
      <MemoryRouter>
        <CommandPalette
          isOpen={true}
          onClose={handleClose}
          theme="dark"
          toggleTheme={handleToggleTheme}
        />
      </MemoryRouter>
    )

    const searchInput = screen.getByPlaceholderText(/Search commands, runbooks/i)
    fireEvent.change(searchInput, { target: { value: 'Kerberos' } })

    expect(screen.getByText(/Incident RCA: Multi-Domain Kerberos Clock Skew/i)).toBeInTheDocument()
    // Irrelevant item should not be shown
    expect(screen.queryByText(/Factory Floor DHCP Scope Exhaustion/i)).not.toBeInTheDocument()
  })

  it('closes palette on Escape key press', () => {
    const handleClose = vi.fn()
    const handleToggleTheme = vi.fn()

    render(
      <MemoryRouter>
        <CommandPalette
          isOpen={true}
          onClose={handleClose}
          theme="dark"
          toggleTheme={handleToggleTheme}
        />
      </MemoryRouter>
    )

    fireEvent.keyDown(window, { key: 'Escape' })
    expect(handleClose).toHaveBeenCalled()
  })

  it('opens command palette from header Quick Search button and through Ctrl+K key shortcut', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    )

    // Palette is initially closed
    expect(screen.queryByRole('dialog', { name: /Executive Command Palette/i })).not.toBeInTheDocument()

    // Click header quick search button
    const searchBtn = screen.getByRole('button', { name: /Open Command Palette \(Ctrl\+K\)/i })
    fireEvent.click(searchBtn)

    expect(screen.getByRole('dialog', { name: /Executive Command Palette/i })).toBeInTheDocument()

    // Close via Esc
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(screen.queryByRole('dialog', { name: /Executive Command Palette/i })).not.toBeInTheDocument()

    // Trigger via Ctrl+K
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true })
    expect(screen.getByRole('dialog', { name: /Executive Command Palette/i })).toBeInTheDocument()
  })
})
