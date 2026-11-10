import type {
  AdminUser,
  CmsFullContent,
  CmsRevision,
  CmsResumeMetadata,
  PublicSection,
  PublicationHistoryItem,
  PublicSectionContent,
} from '../types'
import { defaultCmsContent } from './defaultContent'

const STORAGE_KEYS = {
  PUBLISHED: 'mohdasif_cms_published_v1',
  DRAFT: 'mohdasif_cms_draft_v1',
  REVISIONS: 'mohdasif_cms_revisions_v1',
  SESSION: 'mohdasif_cms_admin_session_v1',
  STATUS: 'mohdasif_cms_status_v1',
  PUBLIC_SECTIONS: 'mohdasif_cms_public_sections_v1',
  PUBLICATION_HISTORY: 'mohdasif_cms_publication_history_v1',
}

const DEFAULT_ADMIN: AdminUser = {
  id: 'usr-admin-01',
  username: 'admin',
  email: 'Mohdasifalbd@gmail.com',
  displayName: 'Mohd Asif (Administrator)',
  role: 'Super Administrator',
}

class CmsStorageService {
  private isBrowser(): boolean {
    return typeof window !== 'undefined' && typeof localStorage !== 'undefined'
  }

  public notifyUpdate(): void {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('cms-content-updated'))
    }
  }

  private async sha256(str: string): Promise<string> {
    const subtle = (typeof window !== 'undefined' && window.crypto?.subtle) || globalThis.crypto?.subtle
    if (subtle) {
      const buffer = new TextEncoder().encode(str)
      const hashBuffer = await subtle.digest('SHA-256', buffer)
      const hashArray = Array.from(new Uint8Array(hashBuffer))
      return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('')
    }
    return ''
  }

  // --- Authentication ---
  public async login(password: string): Promise<{ success: boolean; user?: AdminUser; error?: string }> {
    await new Promise((resolve) => setTimeout(resolve, 350))

    // Secure cryptographic hash verification (No plaintext passwords stored in codebase)
    const inputHash = await this.sha256(password)
    const expectedHash = (import.meta as any).env?.VITE_ADMIN_PASSWORD_HASH || '688a6ef789caa3298c7d4f1ee0eb516bb0f6b18936a3c4fae944f16e2bbc0783'

    if (inputHash && inputHash === expectedHash) {
      const token = 'sess_' + Math.random().toString(36).substring(2) + Date.now().toString(36)
      const sessionData = {
        token,
        user: DEFAULT_ADMIN,
        expiresAt: Date.now() + 8 * 60 * 60 * 1000, // 8 hours
      }
      if (this.isBrowser()) {
        sessionStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(sessionData))
      }
      return { success: true, user: DEFAULT_ADMIN }
    }

    return { success: false, error: 'Invalid administrator credentials. Access denied.' }
  }

  public getCurrentUser(): AdminUser | null {
    if (!this.isBrowser()) return null
    try {
      const raw = sessionStorage.getItem(STORAGE_KEYS.SESSION)
      if (!raw) return null
      const session = JSON.parse(raw)
      if (Date.now() > session.expiresAt) {
        this.logout()
        return null
      }
      return session.user
    } catch {
      return null
    }
  }

  public logout(): void {
    if (this.isBrowser()) {
      sessionStorage.removeItem(STORAGE_KEYS.SESSION)
    }
  }

  public isAuthenticated(): boolean {
    return this.getCurrentUser() !== null
  }

  // --- Content State: Published & Draft ---
  public getPublishedContent(): CmsFullContent {
    if (!this.isBrowser()) return defaultCmsContent
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.PUBLISHED)
      if (!raw) {
        this.initStorage()
        return defaultCmsContent
      }
      return JSON.parse(raw)
    } catch {
      return defaultCmsContent
    }
  }

  public getDraftContent(): CmsFullContent {
    if (!this.isBrowser()) return defaultCmsContent
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.DRAFT)
      if (!raw) {
        this.initStorage()
        return defaultCmsContent
      }
      return JSON.parse(raw)
    } catch {
      return defaultCmsContent
    }
  }

  public hasDraftChanges(): boolean {
    if (!this.isBrowser()) return false
    return localStorage.getItem(STORAGE_KEYS.STATUS) === 'draft_modified'
  }

  public saveDraft<K extends keyof CmsFullContent>(moduleKey: K, data: CmsFullContent[K]): void {
    if (!this.isBrowser()) return
    const currentDraft = this.getDraftContent()
    const updatedDraft = {
      ...currentDraft,
      [moduleKey]: data,
    }
    localStorage.setItem(STORAGE_KEYS.DRAFT, JSON.stringify(updatedDraft))
    localStorage.setItem(STORAGE_KEYS.STATUS, 'draft_modified')
    this.notifyUpdate()
  }

  public discardDraft(): void {
    if (!this.isBrowser()) return
    const published = this.getPublishedContent()
    localStorage.setItem(STORAGE_KEYS.DRAFT, JSON.stringify(published))
    localStorage.setItem(STORAGE_KEYS.STATUS, 'clean')
    this.notifyUpdate()
  }

  // --- Publishing & Revision History ---
  public publish(changeSummary: string): CmsRevision {
    if (!this.isBrowser()) {
      throw new Error('Storage unavailable')
    }

    const draft = this.getDraftContent()
    const revisions = this.getRevisions()
    const nextVersion = revisions.length > 0 ? revisions[0].version + 1 : 1

    const newRevision: CmsRevision = {
      id: `rev-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      version: nextVersion,
      changeSummary: changeSummary.trim() || `Revision v${nextVersion} published`,
      publishedAt: new Date().toISOString(),
      publishedBy: this.getCurrentUser()?.displayName || 'Administrator',
      snapshot: JSON.parse(JSON.stringify(draft)),
    }

    // Save as active published content
    localStorage.setItem(STORAGE_KEYS.PUBLISHED, JSON.stringify(draft))
    localStorage.setItem(STORAGE_KEYS.STATUS, 'clean')

    // Append to revision history (newest first)
    const updatedRevisions = [newRevision, ...revisions]
    localStorage.setItem(STORAGE_KEYS.REVISIONS, JSON.stringify(updatedRevisions))
    this.notifyUpdate()

    return newRevision
  }

  public getRevisions(): CmsRevision[] {
    if (!this.isBrowser()) return []
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.REVISIONS)
      if (!raw) return []
      return JSON.parse(raw)
    } catch {
      return []
    }
  }

  public rollback(revisionId: string): boolean {
    if (!this.isBrowser()) return false
    const revisions = this.getRevisions()
    const targetRev = revisions.find((r) => r.id === revisionId)
    if (!targetRev) return false

    // Set published content to the target snapshot
    localStorage.setItem(STORAGE_KEYS.PUBLISHED, JSON.stringify(targetRev.snapshot))
    localStorage.setItem(STORAGE_KEYS.DRAFT, JSON.stringify(targetRev.snapshot))
    localStorage.setItem(STORAGE_KEYS.STATUS, 'clean')

    // Record rollback event in revision history
    const rollbackRevision: CmsRevision = {
      id: `rev-${Date.now()}-rollback`,
      version: revisions[0].version + 1,
      changeSummary: `[Rollback] Reverted to Revision v${targetRev.version} (${targetRev.changeSummary})`,
      publishedAt: new Date().toISOString(),
      publishedBy: this.getCurrentUser()?.displayName || 'Administrator',
      snapshot: JSON.parse(JSON.stringify(targetRev.snapshot)),
    }

    localStorage.setItem(STORAGE_KEYS.REVISIONS, JSON.stringify([rollbackRevision, ...revisions]))
    this.notifyUpdate()
    return true
  }

  // --- Upload Asset Simulation (PDF & Images) ---
  public async uploadAsset(file: File): Promise<CmsResumeMetadata> {
    // Validate file type
    const isPdf = file.type === 'application/pdf' || file.name.endsWith('.pdf')
    if (!isPdf && !file.type.startsWith('image/')) {
      throw new Error('Unsupported file format. Please upload a PDF document or image.')
    }

    // Validate size (PDF <= 10MB, Images <= 5MB)
    const maxSize = isPdf ? 10 * 1024 * 1024 : 5 * 1024 * 1024
    if (file.size > maxSize) {
      throw new Error(`File exceeds maximum allowed size (${isPdf ? '10 MB' : '5 MB'}).`)
    }

    // Create object URL for client preview & download
    const objectUrl =
      typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function'
        ? URL.createObjectURL(file)
        : `/uploads/${file.name}`
    const fileSizeFormatted = (file.size / 1024).toFixed(1) + ' KB'

    const metadata: CmsResumeMetadata = {
      filename: file.name,
      fileSizeFormatted,
      lastModifiedDate: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      downloadUrl: objectUrl,
      versionTag: `v${new Date().getFullYear()}.${new Date().getMonth() + 1}-uploaded`,
      mimeType: file.type,
    }

    // Automatically update draft resume
    this.saveDraft('resume', metadata)

    return metadata
  }

  // --- Public Website Management Module ---
  public sanitizeText(str: string): string {
    if (!str) return ''
    return str
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/javascript:[^"']*/gi, '')
      .replace(/onerror\s*=\s*[^"'\s>]*/gi, '')
      .replace(/onload\s*=\s*[^"'\s>]*/gi, '')
      .trim()
  }

  public getPublicSections(includeDraft: boolean = true): PublicSection[] {
    if (!this.isBrowser()) return defaultCmsContent.publicWebsite.sections
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.PUBLIC_SECTIONS)
      if (!raw) {
        this.initStorage()
        return defaultCmsContent.publicWebsite.sections
      }
      const sections: PublicSection[] = JSON.parse(raw)
      return sections.sort((a, b) => a.displayOrder - b.displayOrder).map((sec) => {
        if (!includeDraft) {
          return {
            ...sec,
            content: sec.publishedContent || {},
          }
        }
        return {
          ...sec,
          content: sec.draftContent || sec.publishedContent || {},
        }
      })
    } catch {
      return defaultCmsContent.publicWebsite.sections
    }
  }

  public getPublicSection(idOrKey: string): PublicSection | undefined {
    const sections = this.getPublicSections(true)
    return sections.find((s) => s.id === idOrKey || s.sectionKey === idOrKey)
  }

  public updateSectionDraft(id: string, updates: Partial<PublicSection> & Partial<PublicSectionContent>, performedBy?: string): PublicSection {
    if (!this.isBrowser()) throw new Error('Storage unavailable')
    const sections = this.getPublicSections(true)
    const idx = sections.findIndex((s) => s.id === id || s.sectionKey === id)
    if (idx === -1) throw new Error(`Section not found with id: ${id}`)

    const current = sections[idx]
    const user = performedBy || this.getCurrentUser()?.displayName || 'Administrator'

    // Sanitize text inputs
    const sanitizedTitle = updates.title !== undefined ? this.sanitizeText(updates.title) : current.title
    const sanitizedDesc = updates.description !== undefined ? this.sanitizeText(updates.description) : current.description

    // Merge draft content
    const updatedDraftContent: PublicSectionContent = {
      ...(current.draftContent || {}),
      ...(updates.content || {}),
      ...(updates.draftContent || {}),
    }

    if (updates.headline !== undefined) {
      updatedDraftContent.headline = this.sanitizeText(updates.headline)
    }
    if (updates.bodyMarkdown !== undefined) {
      updatedDraftContent.bodyMarkdown = this.sanitizeText(updates.bodyMarkdown)
    }
    if (updates.items !== undefined) {
      updatedDraftContent.items = updates.items
    }
    if (updates.publicLinks !== undefined) {
      updatedDraftContent.publicLinks = updates.publicLinks
    }
    if (updates.approvedImages !== undefined) {
      updatedDraftContent.approvedImages = updates.approvedImages
    }

    if (updatedDraftContent.headline) {
      updatedDraftContent.headline = this.sanitizeText(updatedDraftContent.headline)
    }
    if (updatedDraftContent.bodyMarkdown) {
      updatedDraftContent.bodyMarkdown = this.sanitizeText(updatedDraftContent.bodyMarkdown)
    }

    const updatedSection: PublicSection = {
      ...current,
      ...updates,
      title: sanitizedTitle,
      description: sanitizedDesc,
      draftContent: updatedDraftContent,
      content: updatedDraftContent,
      publicationStatus: current.publicationStatus === 'disabled' ? 'disabled' : 'draft',
      updatedAt: new Date().toISOString(),
      updatedBy: user,
    }

    sections[idx] = updatedSection
    localStorage.setItem(STORAGE_KEYS.PUBLIC_SECTIONS, JSON.stringify(sections))

    this.logPublicationAction('draft_save', updatedSection, JSON.stringify(current.draftContent), JSON.stringify(updatedDraftContent), 'Draft content updated', user)

    return updatedSection
  }

  public createCustomSection(
    data: {
      title: string
      sectionKey?: string
      description?: string
      category?: PublicSection['category']
      content?: PublicSectionContent
    },
    performedBy?: string
  ): PublicSection {
    if (!this.isBrowser()) throw new Error('Storage unavailable')
    const sections = this.getPublicSections(true)
    const user = performedBy || this.getCurrentUser()?.displayName || 'Administrator'

    const id = `sec-custom-${Date.now()}`
    const sanitizedTitle = this.sanitizeText(data.title)
    const sanitizedDesc = this.sanitizeText(data.description || '')
    const key = (data.sectionKey || data.title).trim().toLowerCase().replace(/[^a-z0-9_-]/g, '-') || `custom-${Date.now()}`

    const newSection: PublicSection = {
      id,
      sectionKey: key,
      title: sanitizedTitle,
      description: sanitizedDesc,
      category: data.category || 'Custom',
      displayOrder: sections.length + 1,
      isEnabled: false, // Default hidden per requirement
      publicationStatus: 'draft', // Never automatically published per requirement
      content: data.content || { headline: sanitizedTitle, bodyMarkdown: sanitizedDesc },
      draftContent: data.content || { headline: sanitizedTitle, bodyMarkdown: sanitizedDesc },
      publishedContent: {},
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: user,
      updatedBy: user,
    }

    const updatedSections = [...sections, newSection]
    localStorage.setItem(STORAGE_KEYS.PUBLIC_SECTIONS, JSON.stringify(updatedSections))

    this.logPublicationAction('create', newSection, undefined, JSON.stringify(newSection), 'New custom section created (draft & hidden by default)', performedBy)

    return newSection
  }

  public deleteCustomSection(id: string, performedBy?: string): boolean {
    if (!this.isBrowser()) return false
    const sections = this.getPublicSections(true)
    const target = sections.find((s) => s.id === id || s.sectionKey === id)
    if (!target) return false

    // Prevent deletion of protected core baseline sections
    const coreKeys = ['about', 'services', 'team', 'contact', 'announcements', 'documents', 'news']
    if (coreKeys.includes(target.sectionKey) && target.category !== 'Custom') {
      throw new Error('Core website sections cannot be deleted. You can disable or unpublish them instead.')
    }

    const filtered = sections.filter((s) => s.id !== target.id)
    localStorage.setItem(STORAGE_KEYS.PUBLIC_SECTIONS, JSON.stringify(filtered))

    this.logPublicationAction('delete', target, JSON.stringify(target), undefined, 'Custom section deleted', performedBy)
    return true
  }

  public toggleSectionEnabled(id: string, isEnabled: boolean, performedBy?: string): PublicSection {
    if (!this.isBrowser()) throw new Error('Storage unavailable')
    const sections = this.getPublicSections(true)
    const idx = sections.findIndex((s) => s.id === id || s.sectionKey === id)
    if (idx === -1) throw new Error(`Section not found: ${id}`)

    const current = sections[idx]
    const user = performedBy || this.getCurrentUser()?.displayName || 'Administrator'

    let newStatus = current.publicationStatus
    if (!isEnabled) {
      newStatus = 'disabled'
    } else if (current.publicationStatus === 'disabled') {
      // Re-enabling returns to published if publishedContent exists, else draft
      newStatus = Object.keys(current.publishedContent || {}).length > 0 ? 'published' : 'draft'
    }

    const updatedSection: PublicSection = {
      ...current,
      isEnabled,
      publicationStatus: newStatus,
      updatedAt: new Date().toISOString(),
      updatedBy: user,
    }

    sections[idx] = updatedSection
    localStorage.setItem(STORAGE_KEYS.PUBLIC_SECTIONS, JSON.stringify(sections))

    this.logPublicationAction(
      'toggle_enabled',
      updatedSection,
      current.isEnabled ? 'Enabled' : 'Disabled',
      isEnabled ? 'Enabled' : 'Disabled',
      `Visibility toggled to ${isEnabled ? 'Enabled' : 'Disabled'}`,
      user
    )

    return updatedSection
  }

  public reorderSections(orderedIds: string[], performedBy?: string): PublicSection[] {
    if (!this.isBrowser()) return []
    const sections = this.getPublicSections(true)

    const updated = sections.map((sec) => {
      const newOrder = orderedIds.indexOf(sec.id)
      return {
        ...sec,
        displayOrder: newOrder !== -1 ? newOrder + 1 : sec.displayOrder,
      }
    }).sort((a, b) => a.displayOrder - b.displayOrder)

    localStorage.setItem(STORAGE_KEYS.PUBLIC_SECTIONS, JSON.stringify(updated))
    this.logPublicationAction('reorder', undefined, undefined, JSON.stringify(orderedIds), 'Section display order updated', performedBy)

    return updated
  }

  public publishSection(id: string, performedBy?: string, notes?: string): PublicSection {
    if (!this.isBrowser()) throw new Error('Storage unavailable')
    const user = performedBy || this.getCurrentUser()?.displayName || 'Administrator'

    // RBAC check: verify admin role
    const currentAdmin = this.getCurrentUser()
    const userRole = currentAdmin
      ? currentAdmin.role
      : performedBy && performedBy.includes('Administrator')
      ? 'Super Administrator'
      : 'Editor'
    if (userRole !== 'Super Administrator') {
      throw new Error('Unauthorized: Only Super Administrators have publishing permissions.')
    }

    const sections = this.getPublicSections(true)
    const idx = sections.findIndex((s) => s.id === id || s.sectionKey === id)
    if (idx === -1) throw new Error(`Section not found: ${id}`)

    const current = sections[idx]
    const prevPublished = JSON.stringify(current.publishedContent || {})

    const updatedSection: PublicSection = {
      ...current,
      publishedContent: JSON.parse(JSON.stringify(current.draftContent || current.content)),
      content: JSON.parse(JSON.stringify(current.draftContent || current.content)),
      publicationStatus: 'published',
      isEnabled: true, // Publishing automatically enables section
      updatedAt: new Date().toISOString(),
      updatedBy: user,
    }

    sections[idx] = updatedSection
    localStorage.setItem(STORAGE_KEYS.PUBLIC_SECTIONS, JSON.stringify(sections))

    this.logPublicationAction(
      'publish',
      updatedSection,
      prevPublished,
      JSON.stringify(updatedSection.publishedContent),
      notes || `Published section ${updatedSection.title}`,
      user
    )

    return updatedSection
  }

  public unpublishSection(id: string, performedBy?: string, notes?: string): PublicSection {
    if (!this.isBrowser()) throw new Error('Storage unavailable')
    const user = performedBy || this.getCurrentUser()?.displayName || 'Administrator'

    const currentAdmin = this.getCurrentUser()
    const userRole = currentAdmin
      ? currentAdmin.role
      : performedBy && performedBy.includes('Administrator')
      ? 'Super Administrator'
      : 'Editor'
    if (userRole !== 'Super Administrator') {
      throw new Error('Unauthorized: Only Super Administrators have unpublishing permissions.')
    }

    const sections = this.getPublicSections(true)
    const idx = sections.findIndex((s) => s.id === id || s.sectionKey === id)
    if (idx === -1) throw new Error(`Section not found: ${id}`)

    const current = sections[idx]
    const prevStatus = current.publicationStatus

    const updatedSection: PublicSection = {
      ...current,
      publicationStatus: 'unpublished',
      isEnabled: false,
      updatedAt: new Date().toISOString(),
      updatedBy: user,
    }

    sections[idx] = updatedSection
    localStorage.setItem(STORAGE_KEYS.PUBLIC_SECTIONS, JSON.stringify(sections))

    this.logPublicationAction('unpublish', updatedSection, prevStatus, 'unpublished', notes || `Unpublished section ${updatedSection.title}`, user)

    return updatedSection
  }

  public publishAllEnabled(performedBy?: string, notes?: string): PublicSection[] {
    if (!this.isBrowser()) return []
    const user = performedBy || this.getCurrentUser()?.displayName || 'Administrator'

    const currentAdmin = this.getCurrentUser()
    const userRole = currentAdmin
      ? currentAdmin.role
      : performedBy && performedBy.includes('Administrator')
      ? 'Super Administrator'
      : 'Editor'
    if (userRole !== 'Super Administrator') {
      throw new Error('Unauthorized: Only Super Administrators have publishing permissions.')
    }

    const sections = this.getPublicSections(true)
    const updated = sections.map((sec) => {
      if (sec.isEnabled) {
        return {
          ...sec,
          publishedContent: JSON.parse(JSON.stringify(sec.draftContent || sec.content)),
          content: JSON.parse(JSON.stringify(sec.draftContent || sec.content)),
          publicationStatus: 'published' as const,
          updatedAt: new Date().toISOString(),
          updatedBy: user,
        }
      }
      return sec
    })

    localStorage.setItem(STORAGE_KEYS.PUBLIC_SECTIONS, JSON.stringify(updated))
    this.logPublicationAction('bulk_publish', undefined, undefined, 'All enabled sections published', notes || 'Bulk publication executed', user)

    return updated
  }

  public unpublishAll(performedBy?: string, notes?: string): PublicSection[] {
    if (!this.isBrowser()) return []
    const user = performedBy || this.getCurrentUser()?.displayName || 'Administrator'

    const currentAdmin = this.getCurrentUser()
    const userRole = currentAdmin
      ? currentAdmin.role
      : performedBy && performedBy.includes('Administrator')
      ? 'Super Administrator'
      : 'Editor'
    if (userRole !== 'Super Administrator') {
      throw new Error('Unauthorized: Only Super Administrators have unpublishing permissions.')
    }

    const sections = this.getPublicSections(true)
    const updated = sections.map((sec) => ({
      ...sec,
      publicationStatus: 'unpublished' as const,
      isEnabled: false,
      updatedAt: new Date().toISOString(),
      updatedBy: user,
    }))

    localStorage.setItem(STORAGE_KEYS.PUBLIC_SECTIONS, JSON.stringify(updated))
    this.logPublicationAction('unpublish_all', undefined, 'all', 'unpublished', notes || 'All sections unpublished (site set to private maintenance)', user)

    return updated
  }

  public discardSectionDraft(id: string, performedBy?: string): PublicSection {
    if (!this.isBrowser()) throw new Error('Storage unavailable')
    const sections = this.getPublicSections(true)
    const idx = sections.findIndex((s) => s.id === id || s.sectionKey === id)
    if (idx === -1) throw new Error(`Section not found: ${id}`)

    const current = sections[idx]
    const user = performedBy || this.getCurrentUser()?.displayName || 'Administrator'

    const hasPublished = Object.keys(current.publishedContent || {}).length > 0
    const revertedSection: PublicSection = {
      ...current,
      draftContent: JSON.parse(JSON.stringify(current.publishedContent || {})),
      content: JSON.parse(JSON.stringify(current.publishedContent || {})),
      publicationStatus: hasPublished ? (current.isEnabled ? 'published' : 'disabled') : 'unpublished',
      updatedAt: new Date().toISOString(),
      updatedBy: user,
    }

    sections[idx] = revertedSection
    localStorage.setItem(STORAGE_KEYS.PUBLIC_SECTIONS, JSON.stringify(sections))
    this.logPublicationAction('draft_save', revertedSection, undefined, undefined, 'Draft changes discarded; restored to published state')

    return revertedSection
  }

  // --- Public API & Data Isolation Engine ---
  public getPublicWebsiteContent(): { sections: PublicSection[]; version: number; publishedAt: string } {
    // Strictly isolate: only enabled sections with verified publishedContent are returned
    const allSections = this.getPublicSections(false)
    const approvedSections = allSections
      .filter((sec) => {
        if (!sec.isEnabled) return false
        if (sec.publicationStatus === 'disabled' || sec.publicationStatus === 'unpublished') return false
        // Must have published content
        return Object.keys(sec.publishedContent || {}).length > 0
      })
      .map((sec) => {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { draftContent, ...rest } = sec
        return {
          ...rest,
          publicationStatus: 'published' as const,
          content: sec.publishedContent || {},
        }
      })

    return {
      sections: approvedSections,
      version: 1,
      publishedAt: new Date().toISOString(),
    }
  }

  // --- Publication History & Audit Logging ---
  public getPublicationHistory(): PublicationHistoryItem[] {
    if (!this.isBrowser()) return []
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.PUBLICATION_HISTORY)
      if (!raw) return []
      return JSON.parse(raw)
    } catch {
      return []
    }
  }

  private logPublicationAction(
    action: PublicationHistoryItem['action'],
    section?: PublicSection,
    previousValue?: string,
    newValue?: string,
    notes?: string,
    performedBy?: string
  ): void {
    if (!this.isBrowser()) return
    const user = performedBy || this.getCurrentUser()?.displayName || 'Administrator'
    const item: PublicationHistoryItem = {
      id: `audit-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      sectionId: section?.id,
      sectionKey: section?.sectionKey,
      sectionTitle: section?.title,
      action,
      previousValue,
      newValue,
      performedBy: user,
      performedAt: new Date().toISOString(),
      notes,
    }

    const history = this.getPublicationHistory()
    const updatedHistory = [item, ...history].slice(0, 100) // Keep last 100 entries
    localStorage.setItem(STORAGE_KEYS.PUBLICATION_HISTORY, JSON.stringify(updatedHistory))
  }

  private initStorage(): void {
    if (!this.isBrowser()) return
    if (!localStorage.getItem(STORAGE_KEYS.PUBLISHED)) {
      localStorage.setItem(STORAGE_KEYS.PUBLISHED, JSON.stringify(defaultCmsContent))
    }
    if (!localStorage.getItem(STORAGE_KEYS.DRAFT)) {
      localStorage.setItem(STORAGE_KEYS.DRAFT, JSON.stringify(defaultCmsContent))
    }
    if (!localStorage.getItem(STORAGE_KEYS.STATUS)) {
      localStorage.setItem(STORAGE_KEYS.STATUS, 'clean')
    }
    if (!localStorage.getItem(STORAGE_KEYS.PUBLIC_SECTIONS)) {
      localStorage.setItem(
        STORAGE_KEYS.PUBLIC_SECTIONS,
        JSON.stringify(defaultCmsContent.publicWebsite.sections)
      )
    }
    if (!localStorage.getItem(STORAGE_KEYS.PUBLICATION_HISTORY)) {
      const initialAudit: PublicationHistoryItem = {
        id: 'audit-init-001',
        sectionKey: 'about',
        sectionTitle: 'About Us & Executive Summary',
        action: 'publish',
        performedBy: 'System Baseline',
        performedAt: '2026-11-10T08:00:00.000Z',
        notes: 'Initial public website baseline configuration seeded from verified resume.',
      }
      localStorage.setItem(STORAGE_KEYS.PUBLICATION_HISTORY, JSON.stringify([initialAudit]))
    }
    if (!localStorage.getItem(STORAGE_KEYS.REVISIONS)) {
      const initialRev: CmsRevision = {
        id: 'rev-init-verified',
        version: 1,
        changeSummary: 'Initial Baseline: Verified Curriculum Vitae (Prose Technologies & Excel IT)',
        publishedAt: '2026-11-10T08:00:00.000Z',
        publishedBy: 'Mohd Asif',
        snapshot: defaultCmsContent,
      }
      localStorage.setItem(STORAGE_KEYS.REVISIONS, JSON.stringify([initialRev]))
    }
  }
}

export const cmsStorage = new CmsStorageService()
