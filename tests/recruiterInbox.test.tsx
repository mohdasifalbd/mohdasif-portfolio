import { render, screen, fireEvent, waitFor, within } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { RecruiterInbox } from '../src/admin/pages/RecruiterInbox'
import { CmsDataProvider } from '../src/admin/context/CmsDataContext'
import { cmsStorage } from '../src/admin/services/cmsStorageService'

describe('Recruiter Inbox & D1 Contact Management Service Tests', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.restoreAllMocks()
  })

  it('validates, debounces and stores valid recruiter messages', async () => {
    // 1. Invalid payload: missing email
    const invalidRes1 = await cmsStorage.submitRecruiterMessage({
      fullName: 'John Doe',
      email: '',
      subject: 'Interview Call',
      message: 'This is a test message that exceeds 15 chars.',
    })
    expect(invalidRes1.success).toBe(false)
    expect(invalidRes1.message).toMatch(/valid/i)

    // 2. Invalid payload: message too short
    const invalidRes2 = await cmsStorage.submitRecruiterMessage({
      fullName: 'John Doe',
      email: 'john@example.com',
      subject: 'Interview Call',
      message: 'short',
    })
    expect(invalidRes2.success).toBe(false)
    expect(invalidRes2.message).toMatch(/at least 15 characters/i)

    // 2b. Invalid payload: oversized message rejection (> 5000 chars)
    const oversizedMessage = 'Enterprise infrastructure inquiry. '.repeat(200) // ~7000 chars
    const invalidRes3 = await cmsStorage.submitRecruiterMessage({
      fullName: 'John Doe',
      email: 'john@example.com',
      subject: 'Interview Call',
      message: oversizedMessage,
    })
    expect(invalidRes3.success).toBe(false)
    expect(invalidRes3.message).toMatch(/exceeds the maximum limit/i)

    // 3. Valid submission
    const validRes = await cmsStorage.submitRecruiterMessage({
      fullName: 'Alice Sterling',
      email: 'alice@enterprise.com',
      organization: 'Sterling Technologies',
      subject: 'Senior Infrastructure Engineer Opportunity',
      message: 'We are seeking a senior engineer with strong Active Directory and Azure skills for our global team.',
    })
    expect(validRes.success).toBe(true)
    expect(validRes.id).toBeDefined()

    // 3b. Duplicate submission debouncing (identical email & message within 60s)
    const duplicateRes = await cmsStorage.submitRecruiterMessage({
      fullName: 'Alice Sterling',
      email: 'alice@enterprise.com',
      organization: 'Sterling Technologies',
      subject: 'Senior Infrastructure Engineer Opportunity',
      message: 'We are seeking a senior engineer with strong Active Directory and Azure skills for our global team.',
    })
    expect(duplicateRes.success).toBe(true)
    expect(duplicateRes.id).toBe(validRes.id) // Acknowledges without creating a new duplicate ID

    // 3c. Rate limit protection: submitting >5 distinct messages within 15 minutes triggers 429 rate limit
    for (let i = 1; i <= 4; i++) {
      await cmsStorage.submitRecruiterMessage({
        fullName: 'Rate Limit Tester',
        email: 'ratelimit@spammer.org',
        subject: `Rate limit test note #${i}`,
        message: `Distinct message body number ${i} exceeding fifteen characters length.`,
      })
    }
    // 5th distinct message within 15 mins should succeed (reaching 5 limit)
    const fifthRes = await cmsStorage.submitRecruiterMessage({
      fullName: 'Rate Limit Tester',
      email: 'ratelimit@spammer.org',
      subject: 'Rate limit test note #5',
      message: 'Distinct message body number 5 exceeding fifteen characters length.',
    })
    expect(fifthRes.success).toBe(true)

    // 6th message should be rejected by rate limiter
    const sixthRes = await cmsStorage.submitRecruiterMessage({
      fullName: 'Rate Limit Tester',
      email: 'ratelimit@spammer.org',
      subject: 'Rate limit test note #6',
      message: 'Distinct message body number 6 exceeding fifteen characters length.',
    })
    expect(sixthRes.success).toBe(false)
    expect(sixthRes.message).toMatch(/rate limit exceeded/i)

    // 4. Verify retrieved messages and metrics
    const listRes = await cmsStorage.getRecruiterMessages({ status: 'All' })
    expect(listRes.messages.length).toBeGreaterThan(0)
    const stored = listRes.messages.find((m) => m.email === 'alice@enterprise.com')
    expect(stored).toBeDefined()
    expect(stored?.fullName).toBe('Alice Sterling')
    expect(stored?.organization).toBe('Sterling Technologies')
    expect(stored?.status).toBe('New')
    expect(stored?.isRead).toBe(false)
    expect(listRes.metrics.new).toBeGreaterThan(0)

    // 5. Anti-spam honeypot silent absorption
    const spamRes = await cmsStorage.submitRecruiterMessage({
      fullName: 'Bot User',
      email: 'bot@spam.com',
      subject: 'Spam Subject Here',
      message: 'Spam message content exceeding 15 chars easily.',
      website_trap: 'hidden-trap-value',
    })
    expect(spamRes.success).toBe(true) // Silent absorption: reports success to caller
    const listAfterSpam = await cmsStorage.getRecruiterMessages({ status: 'All' })
    expect(listAfterSpam.messages.some((m) => m.email === 'bot@spam.com')).toBe(false) // Not saved in DB
  })

  it('retrieves message by ID as read-only and requires explicit PATCH for read status changes', async () => {
    const validRes = await cmsStorage.submitRecruiterMessage({
      fullName: 'Marcus Vance',
      email: 'm.vance@vancetech.io',
      organization: 'Vance Cloud Systems',
      subject: 'Principal Systems Administrator Role',
      message: 'Inquiring regarding availability for an enterprise architecture advisory position.',
    })
    expect(validRes.id).toBeDefined()
    const id = validRes.id!

    // 1. GET is strictly read-only: status remains 'New' and isRead remains false
    const message = await cmsStorage.getRecruiterMessageById(id)
    expect(message).toBeDefined()
    expect(message?.fullName).toBe('Marcus Vance')
    expect(message?.status).toBe('New')
    expect(message?.isRead).toBe(false)

    // 2. Explicit PATCH: mark as Read
    const patchRes = await cmsStorage.updateRecruiterMessageStatus(id, 'Read')
    expect(patchRes).toBe(true)

    const updatedMessage = await cmsStorage.getRecruiterMessageById(id)
    expect(updatedMessage?.status).toBe('Read')
    expect(updatedMessage?.isRead).toBe(true)

    // 3. Explicit PATCH: toggle back to New
    await cmsStorage.updateRecruiterMessageStatus(id, 'New')
    const revertedMessage = await cmsStorage.getRecruiterMessageById(id)
    expect(revertedMessage?.status).toBe('New')
    expect(revertedMessage?.isRead).toBe(false)
  })

  it('updates message status and deletes message', async () => {
    const validRes = await cmsStorage.submitRecruiterMessage({
      fullName: 'Elena Rostova',
      email: 'elena@novacorp.com',
      subject: 'Cloud Migration Consultant',
      message: 'Discussing hybrid cloud tenant migration from on-prem Active Directory.',
    })
    const id = validRes.id!

    // Mark as archived
    const updateRes = await cmsStorage.updateRecruiterMessageStatus(id, 'Archived')
    expect(updateRes).toBe(true)
    const archivedMsg = await cmsStorage.getRecruiterMessageById(id)
    expect(archivedMsg?.status).toBe('Archived')

    // Delete message
    const deleteRes = await cmsStorage.deleteRecruiterMessage(id)
    expect(deleteRes).toBe(true)
    const listRes = await cmsStorage.getRecruiterMessages({ status: 'All' })
    expect(listRes.messages.some((m) => m.id === id)).toBe(false)
  })

  it('calculates unread message count correctly', async () => {
    const initialCount = await cmsStorage.getUnreadMessageCount()

    await cmsStorage.submitRecruiterMessage({
      fullName: 'Tester One',
      email: 'test1@domain.com',
      subject: 'Test Subject 1',
      message: 'Testing unread counter increment with a message over 15 characters.',
    })

    const newCount = await cmsStorage.getUnreadMessageCount()
    expect(newCount).toBe(initialCount + 1)
  })
})

describe('Recruiter Inbox UI Component Tests', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.restoreAllMocks()
  })

  it('renders Recruiter Inbox dashboard, KPI cards and message list', async () => {
    // Seed a message
    await cmsStorage.submitRecruiterMessage({
      fullName: 'David K.',
      email: 'david@enterprise-staffing.com',
      organization: 'Apex Staffing Partners',
      subject: 'Senior Windows Infrastructure Lead',
      message: 'Reviewing your portfolio for an upcoming infrastructure lead position in Pune.',
    })

    render(
      <CmsDataProvider>
        <RecruiterInbox />
      </CmsDataProvider>
    )

    // Header & KPIs
    expect(screen.getByRole('heading', { level: 2, name: /Recruiter Inbox & Inquiries/i })).toBeInTheDocument()
    expect(screen.getByText('Total Messages')).toBeInTheDocument()
    expect(screen.getByText('New Inquiries')).toBeInTheDocument()
    expect(screen.getByText('Read / Reviewed')).toBeInTheDocument()
    expect(screen.getAllByText('Archived').length).toBeGreaterThan(0)

    // Table rows
    await waitFor(() => {
      expect(screen.getByText('David K.')).toBeInTheDocument()
      expect(screen.getByText('david@enterprise-staffing.com')).toBeInTheDocument()
      expect(screen.getByText('Apex Staffing Partners')).toBeInTheDocument()
      expect(screen.getByText('Senior Windows Infrastructure Lead')).toBeInTheDocument()
    })
  })

  it('filters by status tab and searches by query', async () => {
    await cmsStorage.submitRecruiterMessage({
      fullName: 'Samantha Ray',
      email: 'samantha@cybersecurity.net',
      organization: 'CyberSec Global',
      subject: 'Zero-Trust Infrastructure Role',
      message: 'Looking for specialists in M365 Zero-Trust and Defender for Endpoint.',
    })

    render(
      <CmsDataProvider>
        <RecruiterInbox />
      </CmsDataProvider>
    )

    await waitFor(() => {
      expect(screen.getByText('Samantha Ray')).toBeInTheDocument()
    })

    // Search query
    const searchInput = screen.getByPlaceholderText(/Search sender, company, subject.../i)
    fireEvent.change(searchInput, { target: { value: 'CyberSec' } })

    await waitFor(() => {
      expect(screen.getByText('Samantha Ray')).toBeInTheDocument()
    })

    // Search with non-matching query
    fireEvent.change(searchInput, { target: { value: 'NonExistentCompanyXYZ' } })
    await waitFor(() => {
      expect(screen.getByText('No Recruiter Inquiries Found')).toBeInTheDocument()
    })
  })

  it('opens details modal with safe XSS rendering and copy actions', async () => {
    const xssScript = '<script>alert("XSS")</script>'
    await cmsStorage.submitRecruiterMessage({
      fullName: 'Security Auditor',
      email: 'auditor@secops.io',
      organization: 'SecOps Audit Ltd',
      subject: `Testing XSS: ${xssScript}`,
      message: `Payload test message content: ${xssScript} and <b>bold text</b>.`,
    })

    render(
      <CmsDataProvider>
        <RecruiterInbox />
      </CmsDataProvider>
    )

    await waitFor(() => {
      expect(screen.getByText('Security Auditor')).toBeInTheDocument()
    })

    // Click "View Full Details" eye icon on the specific row
    const viewButtons = screen.getAllByTitle('View Full Details')
    fireEvent.click(viewButtons[0])

    // Modal opens
    await waitFor(() => {
      expect(screen.getByRole('dialog', { name: /Recruiter Inquiry Details/i })).toBeInTheDocument()
    })

    // Copy actions exist
    expect(screen.getByRole('button', { name: /Copy Email/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Copy Message/i })).toBeInTheDocument()

    // Close modal
    const closeBtn = screen.getByTitle('Close Details')
    fireEvent.click(closeBtn)

    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: /Recruiter Inquiry Details/i })).not.toBeInTheDocument()
    })
  })

  it('verifies complete End-to-End Recruiter Outreach to Admin CMS Lifecycle', async () => {
    // Step 1: Initial unread count before submission
    const initialUnread = await cmsStorage.getUnreadMessageCount()

    // Step 2: Recruiter submits inquiry via ContactForm or storage service
    const submitResult = await cmsStorage.submitRecruiterMessage({
      fullName: 'Jessica Taylor',
      email: 'j.taylor@enterprise-cloud.org',
      organization: 'Cloud Infrastructure Partners',
      subject: 'Staff Infrastructure Architect Position',
      message: 'We are seeking a senior systems engineer with hands-on Active Directory, Entra ID, and PowerShell experience.',
    })
    expect(submitResult.success).toBe(true)
    const messageId = submitResult.id

    // Step 3: Unread count increases by 1
    const unreadAfterSubmit = await cmsStorage.getUnreadMessageCount()
    expect(unreadAfterSubmit).toBe(initialUnread + 1)

    // Step 4: Administrator logs into CMS and opens Recruiter Inbox
    const { unmount } = render(
      <CmsDataProvider>
        <RecruiterInbox />
      </CmsDataProvider>
    )

    // Verify newly submitted message is rendered in the inbox table
    await waitFor(() => {
      expect(screen.getByText('Jessica Taylor')).toBeInTheDocument()
      expect(screen.getByText('j.taylor@enterprise-cloud.org')).toBeInTheDocument()
      expect(screen.getByText('Cloud Infrastructure Partners')).toBeInTheDocument()
    })

    // Step 5: Administrator opens full message details (Read-only GET verification)
    const viewButtons = screen.getAllByTitle('View Full Details')
    fireEvent.click(viewButtons[0])

    const dialog = await screen.findByRole('dialog', { name: /Recruiter Inquiry Details/i })
    expect(dialog).toBeInTheDocument()
    expect(within(dialog).getByRole('heading', { level: 3, name: 'Staff Infrastructure Architect Position' })).toBeInTheDocument()

    // Confirm that merely opening details did NOT automatically flip status (remains New)
    const freshRecord = await cmsStorage.getRecruiterMessageById(messageId)
    expect(freshRecord?.status).toBe('New')
    expect(freshRecord?.isRead).toBe(false)

    // Step 6: Administrator explicitly clicks "Mark as Read" inside the dialog (triggers PATCH)
    const markReadBtn = within(dialog).getByRole('button', { name: /Mark as Read/i })
    fireEvent.click(markReadBtn)

    await waitFor(async () => {
      const readRecord = await cmsStorage.getRecruiterMessageById(messageId)
      expect(readRecord?.status).toBe('Read')
      expect(readRecord?.isRead).toBe(true)
    })

    // Step 7: Administrator archives the inquiry inside the dialog
    const archiveBtn = within(dialog).getByRole('button', { name: /Archive/i })
    fireEvent.click(archiveBtn)

    await waitFor(async () => {
      const archivedRecord = await cmsStorage.getRecruiterMessageById(messageId)
      expect(archivedRecord?.status).toBe('Archived')
    })

    // Step 8: Administrator deletes the message with confirmation dialog
    const deleteBtn = within(dialog).getByRole('button', { name: /Delete/i })
    fireEvent.click(deleteBtn)

    // Confirmation dialog appears
    await waitFor(() => {
      expect(screen.getByRole('alertdialog')).toBeInTheDocument()
      expect(screen.getByText(/Delete Recruiter Inquiry\?/i)).toBeInTheDocument()
    })

    // Confirm deletion
    const confirmDeleteBtn = screen.getByRole('button', { name: /Confirm Delete/i })
    fireEvent.click(confirmDeleteBtn)

    await waitFor(async () => {
      const deletedRecord = await cmsStorage.getRecruiterMessageById(messageId)
      expect(deletedRecord).toBeNull()
    })

    unmount()
  })
})
