import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { ContactForm } from '../src/components/ContactForm'
import { cmsStorage } from '../src/admin/services/cmsStorageService'

describe('Contact Form Validation & State Tests', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('validates required fields on empty submit', () => {
    render(<ContactForm />)

    const submitBtn = screen.getByRole('button', { name: /Submit Inquiry/i })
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

  it('handles spam bots via honeypot field with silent absorption', () => {
    render(<ContactForm />)

    const honeypotInput = screen.getByLabelText(/Leave this blank/i)
    fireEvent.change(honeypotInput, { target: { value: 'spambot-payload' } })

    const submitBtn = screen.getByRole('button', { name: /Submit Inquiry/i })
    fireEvent.click(submitBtn)

    // Should display success message silently without notifying spambot of trap
    expect(screen.getByRole('status')).toBeInTheDocument()
    expect(
      screen.getByText(
        'Your message has been submitted successfully. Thank you for contacting Mohd Asif. Your inquiry has been recorded and will be reviewed.'
      )
    ).toBeInTheDocument()
  })

  it('submits valid inquiry, stores in D1 backend, displays confirmation, and resets fields', async () => {
    const submitSpy = vi.spyOn(cmsStorage, 'submitRecruiterMessage').mockResolvedValue({
      success: true,
      message: 'Inquiry submitted successfully.',
      id: 'rec_test_123',
    })

    render(<ContactForm />)

    fireEvent.change(screen.getByLabelText(/Your Full Name/i), {
      target: { value: 'Sarah Jenkins' },
    })
    fireEvent.change(screen.getByLabelText(/Professional Email Address/i), {
      target: { value: 's.jenkins@enterprise.com' },
    })
    fireEvent.change(screen.getByLabelText(/Company \/ Organization/i), {
      target: { value: 'Enterprise Global Corp' },
    })
    fireEvent.change(screen.getByLabelText(/Inquiry Subject/i), {
      target: { value: 'Senior IT Support Engineering Opportunity' },
    })
    fireEvent.change(screen.getByLabelText(/Detailed Message/i), {
      target: {
        value: 'We would like to discuss a Senior IT Support and Infrastructure role at our enterprise firm.',
      },
    })

    const submitBtn = screen.getByRole('button', { name: /Submit Inquiry/i })
    fireEvent.click(submitBtn)

    await waitFor(() => {
      expect(submitSpy).toHaveBeenCalledWith({
        fullName: 'Sarah Jenkins',
        email: 's.jenkins@enterprise.com',
        organization: 'Enterprise Global Corp',
        subject: 'Senior IT Support Engineering Opportunity',
        message: 'We would like to discuss a Senior IT Support and Infrastructure role at our enterprise firm.',
        website_trap: '',
      })
    })

    // Success banner assertion
    const successHeading = await screen.findByText('Inquiry Submitted Successfully')
    expect(successHeading).toBeInTheDocument()
    expect(
      screen.getByText(
        'Your message has been submitted successfully. Thank you for contacting Mohd Asif. Your inquiry has been recorded and will be reviewed.'
      )
    ).toBeInTheDocument()

    // Click "Send Another Inquiry" to verify fields were reset
    fireEvent.click(screen.getByRole('button', { name: /Send Another Inquiry/i }))
    expect(screen.getByLabelText(/Your Full Name/i)).toHaveValue('')
    expect(screen.getByLabelText(/Professional Email Address/i)).toHaveValue('')
    expect(screen.getByLabelText(/Company \/ Organization/i)).toHaveValue('')
    expect(screen.getByLabelText(/Inquiry Subject/i)).toHaveValue('')
    expect(screen.getByLabelText(/Detailed Message/i)).toHaveValue('')
  })

  it('preserves form fields when backend submission fails', async () => {
    vi.spyOn(cmsStorage, 'submitRecruiterMessage').mockResolvedValue({
      success: false,
      message: 'Database temporarily unavailable. Please retry shortly.',
    })

    render(<ContactForm />)

    fireEvent.change(screen.getByLabelText(/Your Full Name/i), {
      target: { value: 'Alex Morgan' },
    })
    fireEvent.change(screen.getByLabelText(/Professional Email Address/i), {
      target: { value: 'alex.m@cloudcorp.io' },
    })
    fireEvent.change(screen.getByLabelText(/Inquiry Subject/i), {
      target: { value: 'Cloud Systems Architecture Role' },
    })
    fireEvent.change(screen.getByLabelText(/Detailed Message/i), {
      target: {
        value: 'Reaching out to explore leadership positions within our infrastructure operations group.',
      },
    })

    const submitBtn = screen.getByRole('button', { name: /Submit Inquiry/i })
    fireEvent.click(submitBtn)

    const errorBanner = await screen.findByRole('alert')
    expect(errorBanner).toHaveTextContent('Database temporarily unavailable. Please retry shortly.')

    // Verify fields are preserved
    expect(screen.getByLabelText(/Your Full Name/i)).toHaveValue('Alex Morgan')
    expect(screen.getByLabelText(/Professional Email Address/i)).toHaveValue('alex.m@cloudcorp.io')
    expect(screen.getByLabelText(/Inquiry Subject/i)).toHaveValue('Cloud Systems Architecture Role')
    expect(screen.getByLabelText(/Detailed Message/i)).toHaveValue(
      'Reaching out to explore leadership positions within our infrastructure operations group.'
    )
  })
})
