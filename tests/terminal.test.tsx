import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { PowerShellTerminal } from '../src/components/PowerShellTerminal'

describe('Interactive PowerShell Terminal Tests', () => {
  it('renders terminal window with titlebar, elevation badge, and command chips', () => {
    render(<PowerShellTerminal />)

    expect(screen.getByText(/PowerShell 7.4.5 — Enterprise Admin Session/i)).toBeInTheDocument()
    expect(screen.getByText(/ONLINE · SIMULATION/i)).toBeInTheDocument()

    // Verify command chips are visible
    expect(screen.getByTitle('Execute help')).toBeInTheDocument()
    expect(screen.getByTitle('Execute ad-audit')).toBeInTheDocument()
    expect(screen.getByTitle('Execute network-test')).toBeInTheDocument()
    expect(screen.getByTitle('Execute runbook')).toBeInTheDocument()
    expect(screen.getByTitle('Execute whoami')).toBeInTheDocument()
  })

  it('executes help command and displays supported diagnostic commands', () => {
    render(<PowerShellTerminal />)

    const input = screen.getByLabelText(/PowerShell interactive command prompt/i)
    fireEvent.change(input, { target: { value: 'help' } })
    const runBtn = screen.getByRole('button', { name: /Execute entered command/i })
    fireEvent.click(runBtn)

    expect(screen.getByText(/Available Simulated Diagnostic Commands:/i)).toBeInTheDocument()
    expect(screen.getAllByText('network-test')[0]).toBeInTheDocument()
    expect(screen.getAllByText('ad-audit')[0]).toBeInTheDocument()
    expect(screen.getAllByText('runbook')[0]).toBeInTheDocument()
  })

  it('executes whoami command and displays verified engineer identity', () => {
    render(<PowerShellTerminal />)

    const input = screen.getByLabelText(/PowerShell interactive command prompt/i)
    fireEvent.change(input, { target: { value: 'whoami' } })
    const runBtn = screen.getByRole('button', { name: /Execute entered command/i })
    fireEvent.click(runBtn)

    expect(screen.getByText(/Enterprise Domain Admin/i)).toBeInTheDocument()
    expect(screen.getByText(/CORP\.LOCAL/i)).toBeInTheDocument()
  })

  it('executes network-test command and displays structured layer-by-layer triage', () => {
    render(<PowerShellTerminal />)

    const input = screen.getByLabelText(/PowerShell interactive command prompt/i)
    fireEvent.change(input, { target: { value: 'network-test' } })
    const runBtn = screen.getByRole('button', { name: /Execute entered command/i })
    fireEvent.click(runBtn)

    expect(screen.getByText(/Executing 7-Step Methodical Network Diagnostics/i)).toBeInTheDocument()
    expect(screen.getByText(/Local Loopback/i)).toBeInTheDocument()
  })

  it('executes ad-audit command and displays DC telemetry and Kerberos status', () => {
    render(<PowerShellTerminal />)

    const input = screen.getByLabelText(/PowerShell interactive command prompt/i)
    fireEvent.change(input, { target: { value: 'ad-audit' } })
    const runBtn = screen.getByRole('button', { name: /Execute entered command/i })
    fireEvent.click(runBtn)

    expect(screen.getByText(/Executing Active Directory Forest Health Assessment/i)).toBeInTheDocument()
    expect(screen.getByText(/PDC Emulator NTP Sync/i)).toBeInTheDocument()
  })

  it('clears terminal history upon clear command', () => {
    render(<PowerShellTerminal />)

    const input = screen.getByLabelText(/PowerShell interactive command prompt/i)
    fireEvent.change(input, { target: { value: 'whoami' } })
    const runBtn = screen.getByRole('button', { name: /Execute entered command/i })
    fireEvent.click(runBtn)

    expect(screen.getByText(/Enterprise Domain Admin/i)).toBeInTheDocument()

    // Execute clear
    fireEvent.change(input, { target: { value: 'clear' } })
    fireEvent.click(runBtn)

    expect(screen.queryByText(/Enterprise Domain Admin/i)).not.toBeInTheDocument()
  })

  it('clicking a command chip automatically executes that command', () => {
    render(<PowerShellTerminal />)

    const runbookChip = screen.getByTitle('Execute runbook')
    fireEvent.click(runbookChip)

    expect(screen.getByText(/PowerShell Runbook: Zero-Trust Enterprise User Offboarding/i)).toBeInTheDocument()
  })
})
