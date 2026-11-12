import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import type {
  CmsFullContent,
  CmsRevision,
  CmsResumeMetadata,
  PublicSection,
  PublicationHistoryItem,
  PublicSectionContent,
  PublicNavItem,
  PublishableField,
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
  publishSelective: (selectedFieldIds: string[], changeSummary: string) => Promise<CmsRevision>
  getPublishableFields: () => PublishableField[]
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
  // Public Navigation Visibility Management Actions
  navItems: PublicNavItem[]
  publishedNavItems: PublicNavItem[]
  hasNavDraftChanges: boolean
  toggleNavItemEnabled: (idOrKey: string, isEnabled: boolean) => PublicNavItem
  reorderNavItems: (orderedIds: string[]) => PublicNavItem[]
  showAllNavItems: () => PublicNavItem[]
  hideAllNavItems: () => PublicNavItem[]
  resetNavItemsToDefault: () => PublicNavItem[]
  publishNavigation: (notes?: string) => Promise<PublicNavItem[]>
  discardNavigationDraft: () => void
  unreadMessagesCount: number
  refreshMessagesCount: () => void
}

const CmsDataContext = createContext<CmsDataContextType | undefined>(undefined)

export const CmsDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [draftContent, setDraftContent] = useState<CmsFullContent>(() => cmsStorage.getDraftContent())
  const [publishedContent, setPublishedContent] = useState<CmsFullContent>(() => cmsStorage.getPublishedContent())
  const [hasDraftChanges, setHasDraftChanges] = useState<boolean>(() => cmsStorage.hasDraftChanges())
  const [revisions, setRevisions] = useState<CmsRevision[]>(() => cmsStorage.getRevisions())
  const [publicSections, setPublicSections] = useState<PublicSection[]>(() => cmsStorage.getPublicSections(true))
  const [publicationHistory, setPublicationHistory] = useState<PublicationHistoryItem[]>(() => cmsStorage.getPublicationHistory())
  const [navItems, setNavItems] = useState<PublicNavItem[]>(() => cmsStorage.getNavItems(true))
  const [publishedNavItems, setPublishedNavItems] = useState<PublicNavItem[]>(() => cmsStorage.getNavItems(false))
  const [hasNavDraftChanges, setHasNavDraftChanges] = useState<boolean>(() => cmsStorage.hasNavigationDraftChanges())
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
  const [unreadMessagesCount, setUnreadMessagesCount] = useState<number>(() => cmsStorage.getUnreadMessageCount())

  const refreshMessagesCount = useCallback(() => {
    setUnreadMessagesCount(cmsStorage.getUnreadMessageCount())
  }, [])

  useEffect(() => {
    const handleMsgUpdate = () => {
      refreshMessagesCount()
    }
    window.addEventListener('cms-messages-updated', handleMsgUpdate)
    return () => window.removeEventListener('cms-messages-updated', handleMsgUpdate)
  }, [refreshMessagesCount])

  const refreshData = useCallback(() => {
    setDraftContent(cmsStorage.getDraftContent())
    setPublishedContent(cmsStorage.getPublishedContent())
    setHasDraftChanges(cmsStorage.hasDraftChanges())
    setRevisions(cmsStorage.getRevisions())
    setPublicSections(cmsStorage.getPublicSections(true))
    setPublicationHistory(cmsStorage.getPublicationHistory())
    setNavItems(cmsStorage.getNavItems(true))
    setPublishedNavItems(cmsStorage.getNavItems(false))
    setHasNavDraftChanges(cmsStorage.hasNavigationDraftChanges())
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

  const publishSelective = async (selectedFieldIds: string[], changeSummary: string): Promise<CmsRevision> => {
    const rev = cmsStorage.publishSelective(selectedFieldIds, changeSummary)
    refreshData()
    return rev
  }

  const getPublishableFields = useCallback((): PublishableField[] => {
    return cmsStorage.getPublishableFields()
  }, [])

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

  // Navigation handlers
  const toggleNavItemEnabled = (idOrKey: string, isEnabled: boolean) => {
    const result = cmsStorage.toggleNavItemEnabled(idOrKey, isEnabled)
    refreshData()
    return result
  }

  const reorderNavItems = (orderedIds: string[]) => {
    const result = cmsStorage.reorderNavItems(orderedIds)
    refreshData()
    return result
  }

  const showAllNavItems = () => {
    const result = cmsStorage.showAllNavItems()
    refreshData()
    return result
  }

  const hideAllNavItems = () => {
    const result = cmsStorage.hideAllNavItems()
    refreshData()
    return result
  }

  const resetNavItemsToDefault = () => {
    const result = cmsStorage.resetNavItemsToDefault()
    refreshData()
    return result
  }

  const publishNavigation = async (notes?: string) => {
    const result = await cmsStorage.publishNavigation(notes)
    refreshData()
    return result
  }

  const discardNavigationDraft = () => {
    cmsStorage.discardNavigationDraft()
    refreshData()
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
        publishSelective,
        getPublishableFields,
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
        navItems,
        publishedNavItems,
        hasNavDraftChanges,
        toggleNavItemEnabled,
        reorderNavItems,
        showAllNavItems,
        hideAllNavItems,
        resetNavItemsToDefault,
        publishNavigation,
        discardNavigationDraft,
        unreadMessagesCount,
        refreshMessagesCount,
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
