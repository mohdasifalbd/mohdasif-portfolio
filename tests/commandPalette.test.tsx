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

  it('mounts into document.body via portal and locks body scroll while open', () => {
    const handleClose = vi.fn()
    const { unmount } = render(
      <MemoryRouter>
        <CommandPalette
          isOpen={true}
          onClose={handleClose}
          theme="dark"
          toggleTheme={vi.fn()}
        />
      </MemoryRouter>
    )

    const dialog = screen.getByRole('dialog', { name: /Executive Command Palette/i })
    expect(dialog.parentElement).toBe(document.body)
    expect(document.body.style.overflow).toBe('hidden')

    unmount()
    expect(document.body.style.overflow).not.toBe('hidden')
  })

  it('displays exactly All (17), Navigation (9), Actions (4), Architecture (2), Case Studies (2) category chips', () => {
    render(
      <MemoryRouter>
        <CommandPalette
          isOpen={true}
          onClose={vi.fn()}
          theme="dark"
          toggleTheme={vi.fn()}
        />
      </MemoryRouter>
    )

    const tablist = screen.getByRole('tablist', { name: /Command Category Filters/i })
    expect(tablist).toBeInTheDocument()

    const allChip = screen.getByRole('tab', { name: /All/i })
    const navChip = screen.getByRole('tab', { name: /Navigation/i })
    const actChip = screen.getByRole('tab', { name: /Actions/i })
    const archChip = screen.getByRole('tab', { name: /Architecture/i })
    const caseChip = screen.getByRole('tab', { name: /Case Studies/i })

    expect(allChip).toHaveAttribute('aria-selected', 'true')
    expect(allChip).toHaveTextContent('17')
    expect(navChip).toHaveAttribute('aria-selected', 'false')
    expect(navChip).toHaveTextContent('9')
    expect(actChip).toHaveAttribute('aria-selected', 'false')
    expect(actChip).toHaveTextContent('4')
    expect(archChip).toHaveAttribute('aria-selected', 'false')
    expect(archChip).toHaveTextContent('2')
    expect(caseChip).toHaveAttribute('aria-selected', 'false')
    expect(caseChip).toHaveTextContent('2')
  })

  it('filters by category chip and resets selection to top item', () => {
    render(
      <MemoryRouter>
        <CommandPalette
          isOpen={true}
          onClose={vi.fn()}
          theme="dark"
          toggleTheme={vi.fn()}
        />
      </MemoryRouter>
    )

    // Switch to Actions (4)
    const actChip = screen.getByRole('tab', { name: /Actions/i })
    fireEvent.click(actChip)

    expect(actChip).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByText(/Copy Email/i)).toBeInTheDocument()
    expect(screen.getByText(/Switch to Light Mode/i)).toBeInTheDocument()
    expect(screen.queryByText('Home')).not.toBeInTheDocument()

    // Switch to Architecture (2)
    const archChip = screen.getByRole('tab', { name: /Architecture/i })
    fireEvent.click(archChip)

    expect(archChip).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByText(/Architecture: Hybrid Active Directory/i)).toBeInTheDocument()
    expect(screen.getByText(/Architecture: M365 Zero-Trust/i)).toBeInTheDocument()
    expect(screen.queryByText(/Copy Email/i)).not.toBeInTheDocument()

    // Switch back to All (17)
    const allChip = screen.getByRole('tab', { name: /All/i })
    fireEvent.click(allChip)
    expect(screen.getByText('Home')).toBeInTheDocument()
  })

  it('supports arrow-key navigation and updates active option', () => {
    render(
      <MemoryRouter>
        <CommandPalette
          isOpen={true}
          onClose={vi.fn()}
          theme="dark"
          toggleTheme={vi.fn()}
        />
      </MemoryRouter>
    )

    const homeOption = screen.getByRole('option', { name: /Home/i })
    expect(homeOption).toHaveAttribute('aria-selected', 'true')

    // Navigate down to About Mohd Asif
    fireEvent.keyDown(window, { key: 'ArrowDown' })
    const aboutOption = screen.getByRole('option', { name: /About Mohd Asif/i })
    expect(aboutOption).toHaveAttribute('aria-selected', 'true')
    expect(homeOption).toHaveAttribute('aria-selected', 'false')

    // Navigate up back to Home
    fireEvent.keyDown(window, { key: 'ArrowUp' })
    expect(homeOption).toHaveAttribute('aria-selected', 'true')
  })

  it('clearing a query restores all results', () => {
    render(
      <MemoryRouter>
        <CommandPalette
          isOpen={true}
          onClose={vi.fn()}
          theme="dark"
          toggleTheme={vi.fn()}
        />
      </MemoryRouter>
    )

    const searchInput = screen.getByRole('combobox')
    fireEvent.change(searchInput, { target: { value: 'resume' } })
    expect(screen.getByText(/Verified Resume/i)).toBeInTheDocument()
    expect(screen.queryByText('Home')).not.toBeInTheDocument()

    // Clear search query
    const clearBtn = screen.getByRole('button', { name: /Clear search/i })
    fireEvent.click(clearBtn)
    expect(screen.getByText('Home')).toBeInTheDocument()
    expect(screen.getByText(/Verified Resume/i)).toBeInTheDocument()
  })

  it('applies light-mode class to backdrop when theme is light', () => {
    render(
      <MemoryRouter>
        <CommandPalette
          isOpen={true}
          onClose={vi.fn()}
          theme="light"
          toggleTheme={vi.fn()}
        />
      </MemoryRouter>
    )

    const dialog = screen.getByRole('dialog', { name: /Executive Command Palette/i })
    expect(dialog.classList.contains('light-mode')).toBe(true)
  })
})
