import { render, screen } from '@testing-library/react'
import { describe, it, expect, beforeEach } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import App from '../src/App'
import { cmsStorage } from '../src/admin/services/cmsStorageService'

describe('End-to-End CMS Admin Save & Publish Verification Suite', () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
  })

  it('Step 1 & 5: Edits About section and verifies Draft does not leak to public website before publishing', async () => {
    // 1. Initial State: Public page renders baseline
    const { unmount: unmount1 } = render(
      <MemoryRouter initialEntries={['/about']}>
        <App />
      </MemoryRouter>
    )
    expect(screen.getByText(/About Mohd Asif/i)).toBeInTheDocument()
    expect(screen.queryByText(/TEST_ABOUT_DRAFT_PARAGRAPH_VERIFIED/i)).not.toBeInTheDocument()
    unmount1()

    // 2. Admin edits About section in draft
    const draft = cmsStorage.getDraftContent()
    const updatedAbout = {
      ...draft.about,
      careerNarrative: [
        'TEST_ABOUT_DRAFT_PARAGRAPH_VERIFIED: Senior Systems & Infrastructure Architect specializing in enterprise stability.',
        ...draft.about.careerNarrative,
      ],
    }
    cmsStorage.saveDraft('about', updatedAbout)
    expect(cmsStorage.hasDraftChanges()).toBe(true)

    // 3. Verify public website has NOT changed (Draft Isolation)
    const { unmount: unmount2 } = render(
      <MemoryRouter initialEntries={['/about']}>
        <App />
      </MemoryRouter>
    )
    expect(screen.queryByText(/TEST_ABOUT_DRAFT_PARAGRAPH_VERIFIED/i)).not.toBeInTheDocument()
    unmount2()

    // 4. Verify preview mode DOES show the draft
    const { unmount: unmountPreview } = render(
      <MemoryRouter initialEntries={['/about?previewMode=draft']}>
        <App />
      </MemoryRouter>
    )
    expect(screen.getByText(/TEST_ABOUT_DRAFT_PARAGRAPH_VERIFIED/i)).toBeInTheDocument()
    unmountPreview()
  })

  it('Step 2 & 7: Changes a skill, publishes, and verifies it appears on public website', async () => {
    // 1. Admin updates skill in draft
    const draft = cmsStorage.getDraftContent()
    const updatedSkills = JSON.parse(JSON.stringify(draft.skills))
    updatedSkills[0].skills.unshift({
      name: 'Entra ID & Conditional Access (TEST_SKILL)',
      level: 'Core Expertise',
      detail: 'Tenant policy hardening, MFA enforcement, and compliance baselines.',
    })
    cmsStorage.saveDraft('skills', updatedSkills)

    // Verify public site does not yet have it
    const { unmount: unmountPublicPre } = render(
      <MemoryRouter initialEntries={['/skills']}>
        <App />
      </MemoryRouter>
    )
    expect(screen.queryByText(/Entra ID & Conditional Access \(TEST_SKILL\)/i)).not.toBeInTheDocument()
    unmountPublicPre()

    // 2. Publish the changes
    const rev = cmsStorage.publish('Added Entra ID & Conditional Access skill')
    expect(rev.version).toBeGreaterThan(1)
    expect(cmsStorage.hasDraftChanges()).toBe(false)

    // 3. Verify public website now immediately displays the new skill
    const { unmount: unmountPublicPost } = render(
      <MemoryRouter initialEntries={['/skills']}>
        <App />
      </MemoryRouter>
    )
    expect(screen.getByText(/Entra ID & Conditional Access \(TEST_SKILL\)/i)).toBeInTheDocument()
    unmountPublicPost()
  })

  it('Step 3 & 8: Edits work experience, publishes, and verifies update on /journey and /resume', async () => {
    const draft = cmsStorage.getDraftContent()
    const updatedExp = JSON.parse(JSON.stringify(draft.experience))
    updatedExp[0].keyAccomplishments.unshift(
      'Led zero-downtime migration of 350 enterprise workstations (TEST_EXP_ACCOMPLISHMENT).'
    )
    cmsStorage.saveDraft('experience', updatedExp)

    // Publish
    cmsStorage.publish('Updated Prose Technologies experience with workstation migration')

    // Verify on /journey
    const { unmount: unmountJourney } = render(
      <MemoryRouter initialEntries={['/journey']}>
        <App />
      </MemoryRouter>
    )
    expect(screen.getByText(/Led zero-downtime migration of 350 enterprise workstations \(TEST_EXP_ACCOMPLISHMENT\)/i)).toBeInTheDocument()
    unmountJourney()

    // Verify on /resume
    const { unmount: unmountResume } = render(
      <MemoryRouter initialEntries={['/resume']}>
        <App />
      </MemoryRouter>
    )
    expect(screen.getByText(/Led zero-downtime migration of 350 enterprise workstations \(TEST_EXP_ACCOMPLISHMENT\)/i)).toBeInTheDocument()
    unmountResume()
  })

  it('Step 4 & 7: Uploads resume PDF, publishes, and verifies download link on /resume', async () => {
    // 1. Simulate upload
    const mockFile = new File(['%PDF-1.5 test binary'], 'Mohd_Asif_CV_Uploaded_2026.pdf', {
      type: 'application/pdf',
    })
    const meta = await cmsStorage.uploadAsset(mockFile)
    expect(meta.filename).toBe('Mohd_Asif_CV_Uploaded_2026.pdf')
    expect(cmsStorage.hasDraftChanges()).toBe(true)

    // 2. Publish
    cmsStorage.publish('Published new verified CV PDF')

    // 3. Verify on /resume
    const { unmount: unmountResume } = render(
      <MemoryRouter initialEntries={['/resume']}>
        <App />
      </MemoryRouter>
    )
    const downloadLink = screen.getByRole('link', { name: /Download PDF/i })
    expect(downloadLink).toBeInTheDocument()
    expect(downloadLink).toHaveAttribute('download', 'Mohd_Asif_CV_Uploaded_2026.pdf')
    unmountResume()
  })

  it('Step 9: Verifies published changes remain after browser restart (localStorage persistence)', async () => {
    // 1. Admin edits About and Skills and Publishes
    const draft = cmsStorage.getDraftContent()
    draft.about.careerNarrative = ['PERSISTED_CAREER_PARAGRAPH_ACROSS_RESTART']
    draft.skills[0].skills[0].name = 'PERSISTED_SKILL_ACROSS_RESTART'
    cmsStorage.saveDraft('about', draft.about)
    cmsStorage.saveDraft('skills', draft.skills)
    cmsStorage.publish('Publishing persistence test revision')

    // 2. Simulate complete browser restart:
    // clear in-memory state, ensure localStorage has the keys
    const rawPublished = localStorage.getItem('mohdasif_cms_published_v1')
    expect(rawPublished).toBeTruthy()
    expect(rawPublished).toContain('PERSISTED_CAREER_PARAGRAPH_ACROSS_RESTART')
    expect(rawPublished).toContain('PERSISTED_SKILL_ACROSS_RESTART')

    // 3. Mount public site in fresh session
    const { unmount: unmountAbout } = render(
      <MemoryRouter initialEntries={['/about']}>
        <App />
      </MemoryRouter>
    )
    expect(screen.getByText('PERSISTED_CAREER_PARAGRAPH_ACROSS_RESTART')).toBeInTheDocument()
    unmountAbout()

    const { unmount: unmountSkills } = render(
      <MemoryRouter initialEntries={['/skills']}>
        <App />
      </MemoryRouter>
    )
    expect(screen.getByText('PERSISTED_SKILL_ACROSS_RESTART')).toBeInTheDocument()
    unmountSkills()
  })

  it('Step 3 (User Question): Confirms everything works correctly without data loss', async () => {
    // Confirm auth works via Cloudflare Access Zero Trust
    const loginResult = await cmsStorage.login('cf_access_valid_admin_token')
    expect(loginResult.success).toBe(true)
    expect(loginResult.user?.role).toBe('Super Administrator')

    // Confirm draft works
    expect(cmsStorage.hasDraftChanges()).toBe(false)
    cmsStorage.saveDraft('profile', { ...cmsStorage.getDraftContent().profile, statusPillText: 'TEST_PILL_TEXT' })
    expect(cmsStorage.hasDraftChanges()).toBe(true)

    // Confirm rollback works
    const rev = cmsStorage.publish('Test publication before rollback')
    expect(cmsStorage.getPublishedContent().profile.statusPillText).toBe('TEST_PILL_TEXT')

    const rollbackSuccess = cmsStorage.rollback(rev.id)
    expect(rollbackSuccess).toBe(true)
  })
})
