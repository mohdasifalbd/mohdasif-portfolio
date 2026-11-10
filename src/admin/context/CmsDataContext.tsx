import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import type {
  CmsFullContent,
  CmsRevision,
  CmsResumeMetadata,
  PublicSection,
  PublicationHistoryItem,
  PublicSectionContent,
} from '../types'
import { cmsStorage } from '../services/cmsStorageService'

interface CmsDataContextType {
  draftContent: CmsFullContent
  publishedContent: CmsFullContent
  hasDraftChanges: boolean
  revisions: CmsRevision[]
  publicSections: PublicSection[]
  publicationHistory: PublicationHistoryItem[]
  activeTab: string
  setActiveTab: (tab: string) => void
  saveDraft: <K extends keyof CmsFullContent>(moduleKey: K, data: CmsFullContent[K]) => void
  discardDraft: () => void
  publish: (changeSummary: string) => Promise<CmsRevision>
  rollback: (revisionId: string) => Promise<boolean>
  uploadResume: (file: File) => Promise<CmsResumeMetadata>
  previewMode: 'draft' | 'published'
  setPreviewMode: (mode: 'draft' | 'published') => void
  isPreviewOpen: boolean
  setIsPreviewOpen: (open: boolean) => void
  refreshData: () => void
  // Public Website Management Actions
  updateSectionDraft: (
    id: string,
    updates: Partial<PublicSectionContent> & { title?: string; description?: string }
  ) => PublicSection
  toggleSectionEnabled: (id: string, isEnabled: boolean) => PublicSection
  reorderSections: (orderedIds: string[]) => PublicSection[]
  publishSection: (id: string, notes?: string) => Promise<PublicSection>
  unpublishSection: (id: string, notes?: string) => Promise<PublicSection>
  publishAllEnabled: (notes?: string) => Promise<PublicSection[]>
  unpublishAll: (notes?: string) => Promise<PublicSection[]>
  discardSectionDraft: (id: string) => PublicSection
  createCustomSection: (data: {
    title: string
    sectionKey?: string
    description?: string
    category?: PublicSection['category']
    content?: PublicSectionContent
  }) => PublicSection
  deleteCustomSection: (id: string) => boolean
}

const CmsDataContext = createContext<CmsDataContextType | undefined>(undefined)

export const CmsDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [draftContent, setDraftContent] = useState<CmsFullContent>(() => cmsStorage.getDraftContent())
  const [publishedContent, setPublishedContent] = useState<CmsFullContent>(() => cmsStorage.getPublishedContent())
  const [hasDraftChanges, setHasDraftChanges] = useState<boolean>(() => cmsStorage.hasDraftChanges())
  const [revisions, setRevisions] = useState<CmsRevision[]>(() => cmsStorage.getRevisions())
  const [publicSections, setPublicSections] = useState<PublicSection[]>(() => cmsStorage.getPublicSections(true))
  const [publicationHistory, setPublicationHistory] = useState<PublicationHistoryItem[]>(() => cmsStorage.getPublicationHistory())
  const [activeTab, setActiveTab] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search)
      const tabParam = params.get('tab')
      if (tabParam) return tabParam
    }
    return 'dashboard'
  })
  const [previewMode, setPreviewMode] = useState<'draft' | 'published'>('draft')
  const [isPreviewOpen, setIsPreviewOpen] = useState<boolean>(false)

  const refreshData = useCallback(() => {
    setDraftContent(cmsStorage.getDraftContent())
    setPublishedContent(cmsStorage.getPublishedContent())
    setHasDraftChanges(cmsStorage.hasDraftChanges())
    setRevisions(cmsStorage.getRevisions())
    setPublicSections(cmsStorage.getPublicSections(true))
    setPublicationHistory(cmsStorage.getPublicationHistory())
  }, [])

  useEffect(() => {
    refreshData()
  }, [refreshData])

  const saveDraft = <K extends keyof CmsFullContent>(moduleKey: K, data: CmsFullContent[K]) => {
    cmsStorage.saveDraft(moduleKey, data)
    setDraftContent((prev) => ({
      ...prev,
      [moduleKey]: data,
    }))
    setHasDraftChanges(true)
  }

  const discardDraft = () => {
    cmsStorage.discardDraft()
    refreshData()
  }

  const publish = async (changeSummary: string): Promise<CmsRevision> => {
    const rev = cmsStorage.publish(changeSummary)
    refreshData()
    return rev
  }

  const rollback = async (revisionId: string): Promise<boolean> => {
    const success = cmsStorage.rollback(revisionId)
    if (success) {
      refreshData()
    }
    return success
  }

  const uploadResume = async (file: File): Promise<CmsResumeMetadata> => {
    const meta = await cmsStorage.uploadAsset(file)
    refreshData()
    return meta
  }

  // Public Website Management Methods
  const updateSectionDraft = (
    id: string,
    updates: Partial<PublicSectionContent> & { title?: string; description?: string }
  ): PublicSection => {
    const updated = cmsStorage.updateSectionDraft(id, updates)
    refreshData()
    return updated
  }

  const toggleSectionEnabled = (id: string, isEnabled: boolean): PublicSection => {
    const updated = cmsStorage.toggleSectionEnabled(id, isEnabled)
    refreshData()
    return updated
  }

  const reorderSections = (orderedIds: string[]): PublicSection[] => {
    const updated = cmsStorage.reorderSections(orderedIds)
    refreshData()
    return updated
  }

  const publishSection = async (id: string, notes?: string): Promise<PublicSection> => {
    const updated = cmsStorage.publishSection(id, undefined, notes)
    refreshData()
    return updated
  }

  const unpublishSection = async (id: string, notes?: string): Promise<PublicSection> => {
    const updated = cmsStorage.unpublishSection(id, undefined, notes)
    refreshData()
    return updated
  }

  const publishAllEnabled = async (notes?: string): Promise<PublicSection[]> => {
    const updated = cmsStorage.publishAllEnabled(undefined, notes)
    refreshData()
    return updated
  }

  const unpublishAll = async (notes?: string): Promise<PublicSection[]> => {
    const updated = cmsStorage.unpublishAll(undefined, notes)
    refreshData()
    return updated
  }

  const discardSectionDraft = (id: string): PublicSection => {
    const updated = cmsStorage.discardSectionDraft(id)
    refreshData()
    return updated
  }

  const createCustomSection = (data: {
    title: string
    sectionKey?: string
    description?: string
    category?: PublicSection['category']
    content?: PublicSectionContent
  }): PublicSection => {
    const created = cmsStorage.createCustomSection(data)
    refreshData()
    return created
  }

  const deleteCustomSection = (id: string): boolean => {
    const result = cmsStorage.deleteCustomSection(id)
    refreshData()
    return result
  }

  return (
    <CmsDataContext.Provider
      value={{
        draftContent,
        publishedContent,
        hasDraftChanges,
        revisions,
        publicSections,
        publicationHistory,
        activeTab,
        setActiveTab,
        saveDraft,
        discardDraft,
        publish,
        rollback,
        uploadResume,
        previewMode,
        setPreviewMode,
        isPreviewOpen,
        setIsPreviewOpen,
        refreshData,
        updateSectionDraft,
        toggleSectionEnabled,
        reorderSections,
        publishSection,
        unpublishSection,
        publishAllEnabled,
        unpublishAll,
        discardSectionDraft,
        createCustomSection,
        deleteCustomSection,
      }}
    >
      {children}
    </CmsDataContext.Provider>
  )
}

export const useCmsData = () => {
  const context = useContext(CmsDataContext)
  if (!context) {
    throw new Error('useCmsData must be used within a CmsDataProvider')
  }
  return context
}
