import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { ContactForm } from '../src/components/ContactForm'

describe('Contact Form Validation & State Tests', () => {
  it('validates required fields on empty submit', () => {
    render(<ContactForm />)

    const submitBtn = screen.getByRole('button', { name: /Dispatch Inquiry/i })
    fireEvent.click(submitBtn)

    expect(screen.getByText('Please provide your name.')).toBeInTheDocument()
    expect(screen.getByText('Please provide your professional email address.')).toBeInTheDocument()
    expect(screen.getByText('Please specify the subject of your inquiry.')).toBeInTheDocument()
    expect(screen.getByText('Please include a message describing your inquiry.')).toBeInTheDocument()
    expect(screen.getByText(/Please correct the highlighted fields before sending/i)).toBeInTheDocument()
  })

  it('validates invalid email format', () => {
    render(<ContactForm />)

    const emailInput = screen.getByLabelText(/Professional Email Address/i)
    fireEvent.change(emailInput, { target: { value: 'invalid-email-address' } })
    fireEvent.blur(emailInput)

    expect(
      screen.getByText('Please provide a valid email address (e.g., name@domain.com).')
    ).toBeInTheDocument()
  })

  it('validates minimum character length on message', () => {
    render(<ContactForm />)

    const messageInput = screen.getByLabelText(/Detailed Message/i)
    fireEvent.change(messageInput, { target: { value: 'short' } })
    fireEvent.blur(messageInput)

    expect(screen.getByText('Message must be at least 15 characters.')).toBeInTheDocument()
  })

  it('blocks spam bots via honeypot field', () => {
    render(<ContactForm />)

    const honeypotInput = screen.getByLabelText(/Leave this blank/i)
    fireEvent.change(honeypotInput, { target: { value: 'spambot-payload' } })

    const submitBtn = screen.getByRole('button', { name: /Dispatch Inquiry/i })
    fireEvent.click(submitBtn)

    expect(screen.getByText('Spam submission detected.')).toBeInTheDocument()
  })

  it('prepares valid submission and provides mailto dispatch confirmation', async () => {
    render(<ContactForm />)

    fireEvent.change(screen.getByLabelText(/Your Full Name/i), {
      target: { value: 'Sarah Jenkins' },
    })
    fireEvent.change(screen.getByLabelText(/Professional Email Address/i), {
      target: { value: 's.jenkins@enterprise.com' },
    })
    fireEvent.change(screen.getByLabelText(/Inquiry Subject/i), {
      target: { value: 'Senior IT Support Engineering Opportunity' },
    })
    fireEvent.change(screen.getByLabelText(/Detailed Message/i), {
      target: {
        value: 'We would like to discuss a Senior IT Support and Infrastructure role at our enterprise firm.',
      },
    })

    const submitBtn = screen.getByRole('button', { name: /Dispatch Inquiry/i })
    fireEvent.click(submitBtn)

    // Should indicate validating
    expect(screen.getByText(/Validating & Preparing.../i)).toBeInTheDocument()

    // Wait for the ready_to_send confirmation banner
    const successHeading = await screen.findByText('Inquiry Ready for Dispatch')
    expect(successHeading).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Open in Email Client/i })).toBeInTheDocument()
  })
})
