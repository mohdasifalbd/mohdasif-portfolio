import React, { useState, useMemo } from 'react'
import {
  Globe,
  Eye,
  History,
  Plus,
  Trash2,
  Edit3,
  CheckCircle2,
  RotateCcw,
  Upload,
  ArrowUp,
  ArrowDown,
  Monitor,
  Smartphone,
  Search,
  ExternalLink,
  ShieldCheck,
  Power,
  X,
  FileText,
  Sparkles,
  ArrowLeft,
  Navigation,
  Lock,
} from 'lucide-react'
import { useCmsData } from '../context/CmsDataContext'
import { useAdminAuth } from '../context/AdminAuthContext'
import { useToast } from '../components/Toast'
import { ConfirmModal } from '../components/ConfirmModal'
import type { PublicSection, PublicNavItem } from '../types'

export const PublicWebsiteManagement: React.FC = () => {
  const {
    publicSections,
    publicationHistory,
    toggleSectionEnabled,
    reorderSections,
    publishSection,
    unpublishSection,
    publishAllEnabled,
    unpublishAll,
    discardSectionDraft,
    updateSectionDraft,
    createCustomSection,
    deleteCustomSection,
    setActiveTab,
    navItems,
    hasNavDraftChanges,
    toggleNavItemEnabled,
    reorderNavItems,
    showAllNavItems,
    hideAllNavItems,
    resetNavItemsToDefault,
    publishNavigation,
    discardNavigationDraft,
  } = useCmsData()

  const { user } = useAdminAuth()
  const { showToast } = useToast()

  // State management
  const [activeSubTab, setActiveSubTab] = useState<'visibility' | 'navigation' | 'preview' | 'history'>('visibility')
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<string>('All')
  const [statusFilter, setStatusFilter] = useState<string>('All')
  const [previewViewport, setPreviewViewport] = useState<'desktop' | 'mobile'>('desktop')

  // Modals state
  const [editingSection, setEditingSection] = useState<PublicSection | null>(null)
  const [editFormData, setEditFormData] = useState<{
    title: string
    description: string
    headline: string
    bodyMarkdown: string
    items: { title: string; subtitle?: string; description?: string; link?: string; icon?: string }[]
    publicLinks: { label: string; url: string; isExternal?: boolean }[]
    approvedImages: { id: string; url: string; altText: string; caption?: string }[]
  } | null>(null)

  const [isAddCustomModalOpen, setIsAddCustomModalOpen] = useState(false)
  const [customFormData, setCustomFormData] = useState<{
    title: string
    sectionKey: string
    category: PublicSection['category']
    description: string
    headline: string
    bodyMarkdown: string
  }>({
    title: '',
    sectionKey: '',
    category: 'Custom',
    description: '',
    headline: '',
    bodyMarkdown: '',
  })

  // Confirmation modals
  const [confirmModalConfig, setConfirmModalConfig] = useState<{
    isOpen: boolean
    title: string
    message: string
    isDestructive?: boolean
    confirmText?: string
    action: () => Promise<void> | void
  }>({
    isOpen: false,
    title: '',
    message: '',
    action: () => {},
  })

  // Quick stats
  const totalCount = publicSections.length
  const liveCount = publicSections.filter((s) => s.isEnabled && s.publicationStatus === 'published').length
  const draftPendingCount = publicSections.filter(
    (s) => s.publicationStatus === 'draft' || JSON.stringify(s.draftContent) !== JSON.stringify(s.publishedContent)
  ).length
  const hiddenCount = publicSections.filter((s) => !s.isEnabled || s.publicationStatus === 'disabled').length

  // Navigation Quick Stats
  const totalNavCount = navItems.length
  const liveNavCount = navItems.filter((n) => n.isEnabled).length
  const hiddenNavCount = navItems.filter((n) => !n.isEnabled).length

  // Navigation Handlers
  const handleToggleNav = (item: PublicNavItem) => {
    try {
      if (item.key === 'home') {
        showToast('info', 'Action Restricted', 'The Home tab cannot be disabled because the root homepage must remain accessible at "/".')
        return
      }
      const nextState = !item.isEnabled
      toggleNavItemEnabled(item.id, nextState)
      showToast(
        'info',
        nextState ? 'Tab Enabled in Draft' : 'Tab Hidden in Draft',
        `"${item.label}" is ${nextState ? 'now visible' : 'hidden'} in draft. Publish changes to update the live public site.`
      )
    } catch (err: unknown) {
      showToast('error', 'Toggle Failed', err instanceof Error ? err.message : 'Failed to toggle navigation item')
    }
  }

  const handleMoveNavOrder = (item: PublicNavItem, direction: 'up' | 'down') => {
    const currentIndex = navItems.findIndex((n) => n.id === item.id)
    if (currentIndex === -1) return
    const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1
    if (targetIndex < 0 || targetIndex >= navItems.length) return

    const newNav = [...navItems]
    const [moved] = newNav.splice(currentIndex, 1)
    newNav.splice(targetIndex, 0, moved)

    const orderedIds = newNav.map((n) => n.id)
    reorderNavItems(orderedIds)
    showToast('info', 'Order Updated', `Moved "${item.label}" ${direction}. Click Publish Navigation to apply live.`)
  }

  const handleShowAllNav = () => {
    showAllNavItems()
    showToast('success', 'All Tabs Enabled', 'All 12 navigation tabs have been enabled in draft.')
  }

  const handleHideAllNav = () => {
    setConfirmModalConfig({
      isOpen: true,
      title: 'Hide All Public Navigation Tabs?',
      message:
        'Warning: This action will hide all public navigation links from both desktop and mobile menus, except the Home tab. The root homepage will remain fully functional and accessible at "/". Are you sure you wish to proceed?',
      confirmText: 'Hide All Except Home',
      isDestructive: true,
      action: () => {
        hideAllNavItems()
        showToast('info', 'Navigation Hidden', 'All tabs except Home have been hidden in draft. Click Publish Navigation to apply live.')
      },
    })
  }

  const handleResetNavToDefault = () => {
    setConfirmModalConfig({
      isOpen: true,
      title: 'Reset Navigation to Baseline Defaults?',
      message:
        'This will reset all 12 navigation items to their default baseline ordering and enable all tabs in draft. Are you sure you want to reset?',
      confirmText: 'Reset to Defaults',
      isDestructive: false,
      action: () => {
        resetNavItemsToDefault()
        showToast('info', 'Navigation Reset', 'Navigation tabs reset to defaults in draft.')
      },
    })
  }

  const handleDiscardNavDraft = () => {
    setConfirmModalConfig({
      isOpen: true,
      title: 'Discard Navigation Draft Changes?',
      message:
        'Any unpublished draft modifications to navigation visibility and ordering will be discarded and reset to the currently published live navigation.',
      confirmText: 'Discard Draft',
      isDestructive: true,
      action: () => {
        discardNavigationDraft()
        showToast('info', 'Draft Discarded', 'Unpublished navigation draft changes have been discarded.')
      },
    })
  }

  const handlePublishNav = () => {
    setConfirmModalConfig({
      isOpen: true,
      title: 'Publish Navigation Changes to Live Site?',
      message:
        'This will immediately publish the proposed navigation tab visibility and ordering to the public website. Desktop visitors, mobile visitors, and public sitemaps will immediately reflect these changes. Proceed?',
      confirmText: 'Publish Navigation Live',
      isDestructive: false,
      action: async () => {
        try {
          await publishNavigation('Published navigation tab visibility and ordering')
          showToast('success', 'Published Live', 'Navigation changes are now active on the public website!')
        } catch (err: unknown) {
          showToast('error', 'Publish Failed', err instanceof Error ? err.message : 'Failed to publish navigation')
        }
      },
    })
  }

  // Filtered sections
  const filteredSections = useMemo(() => {
    return publicSections
      .filter((sec) => {
        if (searchQuery) {
          const q = searchQuery.toLowerCase()
          const matchesTitle = sec.title.toLowerCase().includes(q)
          const matchesDesc = sec.description.toLowerCase().includes(q)
          const matchesKey = sec.sectionKey.toLowerCase().includes(q)
          if (!matchesTitle && !matchesDesc && !matchesKey) return false
        }
        if (categoryFilter !== 'All' && sec.category !== categoryFilter) return false
        if (statusFilter !== 'All' && sec.publicationStatus !== statusFilter) return false
        return true
      })
      .sort((a, b) => a.displayOrder - b.displayOrder)
  }, [publicSections, searchQuery, categoryFilter, statusFilter])

  // Handlers for Visibility & Toggling
  const handleToggle = (sec: PublicSection) => {
    try {
      const nextState = !sec.isEnabled
      toggleSectionEnabled(sec.id, nextState)
      showToast(
        'success',
        nextState ? 'Section Enabled' : 'Section Disabled',
        nextState ? `"${sec.title}" is now enabled.` : `"${sec.title}" has been disabled and hidden from public view.`
      )
    } catch (err: unknown) {
      showToast('error', 'Toggle Failed', err instanceof Error ? err.message : 'Failed to toggle section')
    }
  }

  const handleMoveOrder = (sec: PublicSection, direction: 'up' | 'down') => {
    const currentIndex = publicSections.findIndex((s) => s.id === sec.id)
    if (currentIndex === -1) return
    const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1
    if (targetIndex < 0 || targetIndex >= publicSections.length) return

    const newSections = [...publicSections]
    const [moved] = newSections.splice(currentIndex, 1)
    newSections.splice(targetIndex, 0, moved)

    const orderedIds = newSections.map((s) => s.id)
    reorderSections(orderedIds)
    showToast('info', 'Order Updated', `Order updated for "${sec.title}".`)
  }

  // Publishing Handlers
  const handlePublishSection = (sec: PublicSection) => {
    setConfirmModalConfig({
      isOpen: true,
      title: `Publish "${sec.title}"?`,
      message: `Are you sure you want to publish the draft changes for "${sec.title}" directly to the public website? Visitors will immediately see this updated content.`,
      confirmText: 'Publish Live',
      isDestructive: false,
      action: async () => {
        try {
          await publishSection(sec.id, 'Published via Public Website Management')
          showToast('success', 'Published Live', `"${sec.title}" has been published to the live public website!`)
        } catch (err: unknown) {
          showToast('error', 'Publication Failed', err instanceof Error ? err.message : 'Publication failed')
        }
      },
    })
  }

  const handleUnpublishSection = (sec: PublicSection) => {
    setConfirmModalConfig({
      isOpen: true,
      title: `Unpublish "${sec.title}"?`,
      message: `This will take "${sec.title}" offline from the live public website. Visitors will no longer see this section.`,
      confirmText: 'Unpublish Section',
      isDestructive: true,
      action: async () => {
        try {
          await unpublishSection(sec.id, 'Unpublished via Public Website Management')
          showToast('info', 'Unpublished', `"${sec.title}" has been unpublished.`)
        } catch (err: unknown) {
          showToast('error', 'Unpublish Failed', err instanceof Error ? err.message : 'Unpublish failed')
        }
      },
    })
  }

  const handleDiscardDraft = (sec: PublicSection) => {
    setConfirmModalConfig({
      isOpen: true,
      title: `Discard Draft Changes for "${sec.title}"?`,
      message: `Any unpublished draft updates made to "${sec.title}" will be permanently discarded and reset back to the last published version.`,
      confirmText: 'Discard Draft',
      isDestructive: true,
      action: () => {
        try {
          discardSectionDraft(sec.id)
          showToast('info', 'Draft Discarded', `Draft changes for "${sec.title}" have been discarded.`)
        } catch (err: unknown) {
          showToast('error', 'Discard Failed', err instanceof Error ? err.message : 'Failed to discard draft')
        }
      },
    })
  }

  const handlePublishAllEnabled = () => {
    setConfirmModalConfig({
      isOpen: true,
      title: 'Publish All Enabled Sections?',
      message:
        'This bulk action will immediately publish all sections that are currently enabled, promoting their draft content to the public live website. Are you sure you wish to proceed?',
      confirmText: 'Publish All Enabled',
      isDestructive: false,
      action: async () => {
        try {
          await publishAllEnabled('Bulk publish of all enabled sections')
          showToast('success', 'Bulk Publish Complete', 'All enabled sections have been published live!')
        } catch (err: unknown) {
          showToast('error', 'Bulk Publish Failed', err instanceof Error ? err.message : 'Bulk publish failed')
        }
      },
    })
  }

  const handleUnpublishAll = () => {
    setConfirmModalConfig({
      isOpen: true,
      title: 'Unpublish All Website Sections?',
      message:
        'CAUTION: This emergency action will unpublish every section from the live public website, effectively hiding the public-facing content. Are you sure you want to unpublish everything?',
      confirmText: 'Unpublish All',
      isDestructive: true,
      action: async () => {
        try {
          await unpublishAll('Emergency unpublish of all website sections')
          showToast('error', 'All Unpublished', 'All sections have been taken offline from the public site.')
        } catch (err: unknown) {
          showToast('error', 'Emergency Unpublish Failed', err instanceof Error ? err.message : 'Emergency unpublish failed')
        }
      },
    })
  }

  // Custom Section Handlers
  const handleOpenAddCustomModal = () => {
    setCustomFormData({
      title: '',
      sectionKey: '',
      category: 'Custom',
      description: '',
      headline: '',
      bodyMarkdown: '',
    })
    setIsAddCustomModalOpen(true)
  }

  const handleSaveCustomSection = (e: React.FormEvent) => {
    e.preventDefault()
    if (!customFormData.title.trim()) {
      showToast('error', 'Validation Error', 'Section title is required')
      return
    }

    try {
      const created = createCustomSection({
        title: customFormData.title,
        sectionKey: customFormData.sectionKey || customFormData.title.toLowerCase().replace(/[^a-z0-9_-]/g, '-'),
        category: customFormData.category,
        description: customFormData.description,
        content: {
          headline: customFormData.headline || customFormData.title,
          bodyMarkdown: customFormData.bodyMarkdown,
          items: [],
          publicLinks: [],
          approvedImages: [],
        },
      })
      setIsAddCustomModalOpen(false)
      showToast(
        'success',
        'Section Created',
        `Custom section "${created.title}" created successfully as draft and disabled by default.`
      )
    } catch (err: unknown) {
      showToast('error', 'Creation Failed', err instanceof Error ? err.message : 'Failed to create section')
    }
  }

  const handleDeleteCustomSection = (sec: PublicSection) => {
    setConfirmModalConfig({
      isOpen: true,
      title: `Delete Custom Section "${sec.title}"?`,
      message: `Are you sure you want to permanently delete this custom section? This operation cannot be undone.`,
      confirmText: 'Delete Permanently',
      isDestructive: true,
      action: () => {
        try {
          deleteCustomSection(sec.id)
          showToast('info', 'Deleted', `Custom section "${sec.title}" has been deleted.`)
        } catch (err: unknown) {
          showToast('error', 'Delete Failed', err instanceof Error ? err.message : 'Failed to delete section')
        }
      },
    })
  }

  // Edit Section Content Handlers
  const handleOpenEditSection = (sec: PublicSection) => {
    setEditingSection(sec)
    const content = sec.draftContent || sec.content || {}
    setEditFormData({
      title: sec.title,
      description: sec.description,
      headline: content.headline || '',
      bodyMarkdown: content.bodyMarkdown || '',
      items: content.items ? JSON.parse(JSON.stringify(content.items)) : [],
      publicLinks: content.publicLinks ? JSON.parse(JSON.stringify(content.publicLinks)) : [],
      approvedImages: content.approvedImages ? JSON.parse(JSON.stringify(content.approvedImages)) : [],
    })
  }

  const handleSaveEditedContent = (publishDirectly: boolean = false) => {
    if (!editingSection || !editFormData) return

    try {
      const updated = updateSectionDraft(editingSection.id, {
        title: editFormData.title,
        description: editFormData.description,
        headline: editFormData.headline,
        bodyMarkdown: editFormData.bodyMarkdown,
        items: editFormData.items,
        publicLinks: editFormData.publicLinks,
        approvedImages: editFormData.approvedImages,
      })

      if (publishDirectly) {
        publishSection(editingSection.id, 'Saved and published directly from editor')
        showToast('success', 'Published Live', `"${updated.title}" updated and published live!`)
      } else {
        showToast('success', 'Draft Saved', `Draft changes for "${updated.title}" saved successfully.`)
      }

      setEditingSection(null)
      setEditFormData(null)
    } catch (err: unknown) {
      showToast('error', 'Save Failed', err instanceof Error ? err.message : 'Failed to save section content')
    }
  }

  // Dynamic Item Helpers for Edit Modal
  const handleAddItem = () => {
    if (!editFormData) return
    setEditFormData({
      ...editFormData,
      items: [...editFormData.items, { title: '', subtitle: '', description: '' }],
    })
  }

  const handleUpdateItem = (idx: number, field: string, val: string) => {
    if (!editFormData) return
    const updated = [...editFormData.items]
    updated[idx] = { ...updated[idx], [field]: val }
    setEditFormData({ ...editFormData, items: updated })
  }

  const handleRemoveItem = (idx: number) => {
    if (!editFormData) return
    setEditFormData({
      ...editFormData,
      items: editFormData.items.filter((_, i) => i !== idx),
    })
  }

  // Public Links Helpers for Edit Modal
  const handleAddLink = () => {
    if (!editFormData) return
    setEditFormData({
      ...editFormData,
      publicLinks: [...editFormData.publicLinks, { label: '', url: '', isExternal: true }],
    })
  }

  const handleUpdateLink = (idx: number, field: string, val: unknown) => {
    if (!editFormData) return
    const updated = [...editFormData.publicLinks]
    updated[idx] = { ...updated[idx], [field]: val }
    setEditFormData({ ...editFormData, publicLinks: updated })
  }

  const handleRemoveLink = (idx: number) => {
    if (!editFormData) return
    setEditFormData({
      ...editFormData,
      publicLinks: editFormData.publicLinks.filter((_, i) => i !== idx),
    })
  }

  // Status badge styling helper
  const renderStatusBadge = (status: PublicSection['publicationStatus'], isEnabled: boolean) => {
    if (!isEnabled || status === 'disabled') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
          Disabled / Suppressed
        </span>
      )
    }
    switch (status) {
      case 'published':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Live on Public Site
          </span>
        )
      case 'draft':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            Draft Changes Pending
          </span>
        )
      case 'unpublished':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-800 text-slate-300 border border-slate-700">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
            Unpublished / Staged
          </span>
        )
    }
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setActiveTab('dashboard')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-300 hover:text-white bg-slate-900 hover:bg-slate-800 border border-slate-800 transition-colors shadow-sm"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-cyan-400" />
          <span>Back to Dashboard Overview</span>
        </button>
      </div>

      {/* Top Banner & Header */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-cyan-950/40 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-medium bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <Globe className="w-3.5 h-3.5" />
              <span>ADMINISTRATION &middot; PRODUCTION GOVERNANCE</span>
            </div>
            <h1 className="text-2xl lg:text-3xl font-extrabold text-white tracking-tight">
              Public Website Management
            </h1>
            <p className="text-sm text-slate-400 max-w-2xl leading-relaxed">
              Control public section visibility, review draft updates, stage custom modules, and manage live website
              publications in real-time without modifying code or redeploying.
            </p>
          </div>

          {/* Quick Bulk Action Buttons */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleOpenAddCustomModal}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 transition-all shadow-lg shadow-cyan-600/20"
            >
              <Plus className="w-4 h-4" />
              <span>Add Custom Section</span>
            </button>

            <button
              onClick={handlePublishAllEnabled}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-emerald-300 bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 transition-all shadow-sm"
              title="Publish all enabled sections immediately"
            >
              <Upload className="w-4 h-4" />
              <span>Publish All Enabled</span>
            </button>

            <button
              onClick={handleUnpublishAll}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 transition-all"
              title="Unpublish all sections (Maintenance Mode)"
            >
              <Power className="w-4 h-4" />
              <span>Unpublish All</span>
            </button>
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-slate-800/80">
          <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
            <div className="text-[11px] font-mono uppercase text-slate-400">Total Sections</div>
            <div className="text-2xl font-black text-white mt-1">{totalCount}</div>
            <div className="text-[10px] text-slate-500 mt-0.5">Configured modules</div>
          </div>

          <div className="p-3.5 rounded-xl bg-emerald-950/20 border border-emerald-500/20">
            <div className="text-[11px] font-mono uppercase text-emerald-400">Live & Published</div>
            <div className="text-2xl font-black text-emerald-300 mt-1">{liveCount}</div>
            <div className="text-[10px] text-emerald-400/70 mt-0.5">Visible to public</div>
          </div>

          <div className="p-3.5 rounded-xl bg-amber-950/20 border border-amber-500/20">
            <div className="text-[11px] font-mono uppercase text-amber-400">Draft Pending</div>
            <div className="text-2xl font-black text-amber-300 mt-1">{draftPendingCount}</div>
            <div className="text-[10px] text-amber-400/70 mt-0.5">Unpublished edits</div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
            <div className="text-[11px] font-mono uppercase text-slate-400">Hidden / Disabled</div>
            <div className="text-2xl font-black text-slate-300 mt-1">{hiddenCount}</div>
            <div className="text-[10px] text-slate-500 mt-0.5">Suppressed from site</div>
          </div>
        </div>
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-3">
        <button
          onClick={() => setActiveSubTab('navigation')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeSubTab === 'navigation'
              ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
          }`}
        >
          <Navigation className="w-4 h-4" />
          <span>Public Navigation Tabs</span>
          <span className="px-1.5 py-0.2 rounded-md bg-slate-800 text-[10px] text-slate-300">
            {liveNavCount}/{totalNavCount} Visible
          </span>
          {hasNavDraftChanges && (
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" title="Draft changes pending publication" />
          )}
        </button>

        <button
          onClick={() => setActiveSubTab('visibility')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeSubTab === 'visibility'
              ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
          }`}
        >
          <Globe className="w-4 h-4" />
          <span>Visibility &amp; Content Management</span>
          <span className="px-1.5 py-0.2 rounded-md bg-slate-800 text-[10px] text-slate-300">
            {filteredSections.length}
          </span>
        </button>

        <button
          onClick={() => setActiveSubTab('preview')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeSubTab === 'preview'
              ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
          }`}
        >
          <Eye className="w-4 h-4" />
          <span>Public Preview</span>
          {(draftPendingCount > 0 || hasNavDraftChanges) && (
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
          )}
        </button>

        <button
          onClick={() => setActiveSubTab('history')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeSubTab === 'history'
              ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
          }`}
        >
          <History className="w-4 h-4" />
          <span>Publication Audit Log</span>
          <span className="px-1.5 py-0.2 rounded-md bg-slate-800 text-[10px] text-slate-300">
            {publicationHistory.length}
          </span>
        </button>
      </div>

      {/* SUB-TAB 0: PUBLIC NAVIGATION MANAGEMENT */}
      {activeSubTab === 'navigation' && (
        <div className="space-y-5">
          {/* Top Control Header Card */}
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 uppercase tracking-wider mb-1">
                  <Navigation className="w-4 h-4" />
                  <span>Public Navigation Governance</span>
                </div>
                <h2 className="text-xl font-bold text-white tracking-tight">
                  Public Website Navigation Tabs
                </h2>
                <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
                  Show or hide individual navigation tabs, reorder menu items, and preview changes without modifying source code.
                  Disabled tabs are suppressed from desktop &amp; mobile menus, removed from internal search, blocked from direct access, and excluded from the public sitemap.
                </p>
              </div>

              {/* Status & Quick Actions */}
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleShowAllNav}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-all shadow-sm"
                  title="Enable all 12 navigation tabs in draft"
                >
                  <Eye className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Show All</span>
                </button>

                <button
                  type="button"
                  onClick={handleHideAllNav}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 transition-all shadow-sm"
                  title="Hide all navigation tabs except Home (Home must remain at '/')"
                >
                  <Power className="w-3.5 h-3.5 text-rose-400" />
                  <span>Hide All</span>
                </button>

                <button
                  type="button"
                  onClick={handleResetNavToDefault}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-300 bg-slate-800/80 hover:bg-slate-700 border border-slate-700 transition-all shadow-sm"
                  title="Reset all tabs to default order and enabled state"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
                  <span>Reset to Default</span>
                </button>

                {hasNavDraftChanges && (
                  <button
                    type="button"
                    onClick={handleDiscardNavDraft}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-300 bg-slate-800 hover:bg-slate-700 border border-slate-600 transition-all shadow-sm"
                    title="Discard pending draft navigation changes"
                  >
                    <X className="w-3.5 h-3.5 text-slate-400" />
                    <span>Discard Draft</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setActiveSubTab('preview')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-cyan-300 bg-cyan-950/50 hover:bg-cyan-900/60 border border-cyan-800/60 transition-all shadow-sm"
                  title="Preview proposed navigation on public site"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Preview Proposed</span>
                </button>

                <button
                  type="button"
                  onClick={handlePublishNav}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white transition-all shadow-lg ${
                    hasNavDraftChanges
                      ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 shadow-emerald-900/30'
                      : 'bg-slate-800 text-slate-400 border border-slate-700 hover:bg-slate-700 hover:text-white'
                  }`}
                  title="Publish navigation changes live to public visitors"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Publish Navigation</span>
                  {hasNavDraftChanges && (
                    <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                  )}
                </button>
              </div>
            </div>

            {/* Quick Metrics Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 pt-4 border-t border-slate-800/80">
              <div className="p-3 rounded-xl bg-slate-950/50 border border-slate-800/60">
                <span className="text-[10px] font-mono uppercase text-slate-400">Total Configured Tabs</span>
                <div className="text-xl font-bold text-white mt-0.5">{totalNavCount}</div>
                <span className="text-[10px] text-slate-500">Core navigation routes</span>
              </div>
              <div className="p-3 rounded-xl bg-emerald-950/20 border border-emerald-500/20">
                <span className="text-[10px] font-mono uppercase text-emerald-400">Live Visible</span>
                <div className="text-xl font-bold text-emerald-300 mt-0.5">{liveNavCount}</div>
                <span className="text-[10px] text-emerald-400/70">Rendered in menu</span>
              </div>
              <div className="p-3 rounded-xl bg-rose-950/20 border border-rose-500/20">
                <span className="text-[10px] font-mono uppercase text-rose-400">Hidden / Disabled</span>
                <div className="text-xl font-bold text-rose-300 mt-0.5">{hiddenNavCount}</div>
                <span className="text-[10px] text-rose-400/70">Suppressed &amp; blocked</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/50 border border-slate-800/60">
                <span className="text-[10px] font-mono uppercase text-slate-400">Status</span>
                <div className="text-xs font-bold text-white mt-1.5 flex items-center gap-1.5">
                  {hasNavDraftChanges ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" /> Draft Modified
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      <CheckCircle2 className="w-3 h-3 text-emerald-400" /> Published (Live)
                    </span>
                  )}
                </div>
                <span className="text-[10px] text-slate-500">Source: Local CMS / D1 Ready</span>
              </div>
            </div>
          </div>

          {/* Navigation Items List */}
          <div className="space-y-3">
            {navItems.map((item, index) => {
              const isFirst = index === 0
              const isLast = index === navItems.length - 1
              const isHome = item.key === 'home'

              return (
                <div
                  key={item.id}
                  className={`p-4 sm:p-5 rounded-2xl border transition-all ${
                    item.isEnabled
                      ? 'bg-slate-900/90 border-slate-800 hover:border-slate-700 shadow-md'
                      : 'bg-slate-950/70 border-slate-800/50 opacity-75'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    {/* Left: Reorder Controls + Info */}
                    <div className="flex items-start sm:items-center gap-3.5">
                      {/* Reorder Buttons */}
                      <div className="flex sm:flex-col gap-1 items-center shrink-0">
                        <button
                          type="button"
                          disabled={isFirst}
                          onClick={() => handleMoveNavOrder(item, 'up')}
                          className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 disabled:opacity-20 disabled:hover:bg-transparent transition-colors"
                          title="Move Up in Menu"
                        >
                          <ArrowUp className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          disabled={isLast}
                          onClick={() => handleMoveNavOrder(item, 'down')}
                          className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 disabled:opacity-20 disabled:hover:bg-transparent transition-colors"
                          title="Move Down in Menu"
                        >
                          <ArrowDown className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Order Badge */}
                      <div className="w-8 h-8 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-center font-mono text-xs font-bold text-slate-400 shrink-0">
                        #{item.displayOrder}
                      </div>

                      {/* Tab Identity & Details */}
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-base font-bold text-white tracking-tight">{item.label}</h3>
                          <span className="font-mono text-[11px] text-cyan-400 bg-cyan-950/50 px-2 py-0.5 rounded-md border border-cyan-800/40">
                            {item.path}
                          </span>
                          {isHome && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-300 bg-slate-800 px-2 py-0.5 rounded-md border border-slate-700">
                              <Lock className="w-3 h-3 text-cyan-400" />
                              Root Homepage
                            </span>
                          )}
                          {item.isDraftModified ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                              Draft Modified
                            </span>
                          ) : item.isEnabled ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                              Published Live
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-500/15 text-rose-400 border border-rose-500/30">
                              <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
                              Disabled / Hidden
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-400 mt-1 max-w-xl">{item.description}</p>
                      </div>
                    </div>

                    {/* Right: Toggle Switch & Preview Action */}
                    <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 pl-11 sm:pl-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-800">
                      {/* Preview Option */}
                      <a
                        href={`${item.path}?previewMode=draft`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-400 hover:text-white bg-slate-800/60 hover:bg-slate-800 transition-colors"
                        title={`Preview ${item.label} in draft mode`}
                      >
                        <Eye className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Preview</span>
                      </a>

                      {/* Visibility Toggle Switch */}
                      <div className="flex items-center gap-2.5">
                        <span className="text-xs text-slate-400 font-medium">
                          {item.isEnabled ? 'Visible' : 'Hidden'}
                        </span>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={item.isEnabled}
                            disabled={isHome}
                            onChange={() => handleToggleNav(item)}
                            className="sr-only peer"
                            aria-label={`Toggle visibility for ${item.label}`}
                          />
                          <div
                            className={`w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all ${
                              isHome
                                ? 'opacity-60 cursor-not-allowed peer-checked:bg-cyan-700'
                                : 'peer-checked:bg-cyan-600 hover:peer-checked:bg-cyan-500'
                            }`}
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* SUB-TAB 1: VISIBILITY MANAGEMENT */}
      {activeSubTab === 'visibility' && (
        <div className="space-y-4">
          {/* Section vs Navigation Scope Guidance Banner */}
          <div className="p-4 rounded-2xl bg-cyan-950/30 border border-cyan-800/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 mt-0.5 sm:mt-0 shrink-0">
                <Globe className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">Homepage Section Content & Optional Modules</h4>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Managing on-page blocks. Optional modules (Team, Announcements, Documents) are disabled by default to focus on your verified experience.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveSubTab('navigation')}
              className="px-3 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/30 text-xs font-semibold flex items-center gap-1.5 transition-all shrink-0"
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>Manage 12 Navigation Tabs</span>
            </button>
          </div>

          {/* Filter Bar */}
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search sections by title or key..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span>Category:</span>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                >
                  <option value="All">All Categories</option>
                  <option value="Core Website">Core Website</option>
                  <option value="Support & Services">Support & Services</option>
                  <option value="Announcements & Updates">Announcements & Updates</option>
                  <option value="Public Resources">Public Resources</option>
                  <option value="Custom">Custom</option>
                </select>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span>Status:</span>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                >
                  <option value="All">All Statuses</option>
                  <option value="published">Published (Live)</option>
                  <option value="draft">Draft Pending</option>
                  <option value="disabled">Disabled</option>
                  <option value="unpublished">Unpublished</option>
                </select>
              </div>
            </div>
          </div>

          {/* Sections List */}
          <div className="space-y-3">
            {filteredSections.map((sec, index) => {
              const isFirst = index === 0
              const isLast = index === filteredSections.length - 1
              const hasDraft =
                sec.publicationStatus === 'draft' ||
                JSON.stringify(sec.draftContent) !== JSON.stringify(sec.publishedContent)
              const isCore = ['about', 'services', 'team', 'contact', 'announcements', 'documents', 'news'].includes(
                sec.sectionKey
              ) && sec.category !== 'Custom'

              return (
                <div
                  key={sec.id}
                  className={`p-5 rounded-2xl border transition-all ${
                    sec.isEnabled
                      ? 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
                      : 'bg-slate-950/60 border-slate-800/60 opacity-80'
                  }`}
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    {/* Left: Reorder controls & Title Info */}
                    <div className="flex items-start gap-4">
                      {/* Reorder Buttons */}
                      <div className="flex flex-col gap-1 pt-0.5">
                        <button
                          onClick={() => handleMoveOrder(sec, 'up')}
                          disabled={isFirst}
                          className="p-1 rounded text-slate-500 hover:text-cyan-400 hover:bg-slate-800 disabled:opacity-30 disabled:hover:bg-transparent"
                          title="Move section up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleMoveOrder(sec, 'down')}
                          disabled={isLast}
                          className="p-1 rounded text-slate-500 hover:text-cyan-400 hover:bg-slate-800 disabled:opacity-30 disabled:hover:bg-transparent"
                          title="Move section down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Info */}
                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-1.5">
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-slate-800 text-slate-300 border border-slate-700">
                            #{sec.displayOrder} &middot; {sec.category}
                          </span>
                          <span className="text-[10px] font-mono text-cyan-400/80 bg-cyan-950/30 px-2 py-0.5 rounded border border-cyan-800/40">
                            key: {sec.sectionKey}
                          </span>
                          {renderStatusBadge(sec.publicationStatus, sec.isEnabled)}
                        </div>

                        <h3 className="text-base font-bold text-white flex items-center gap-2">
                          {sec.title}
                          {!isCore && (
                            <span className="text-[10px] font-normal px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">
                              Custom Module
                            </span>
                          )}
                        </h3>
                        <p className="text-xs text-slate-400 mt-1 max-w-xl leading-relaxed">
                          {sec.description || 'No section description provided.'}
                        </p>
                      </div>
                    </div>

                    {/* Right: Visibility Toggle & Operations */}
                    <div className="flex flex-wrap items-center gap-3 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-800">
                      {/* Toggle Switch */}
                      <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800">
                        <span className="text-xs text-slate-400">Visibility:</span>
                        <button
                          type="button"
                          onClick={() => handleToggle(sec)}
                          className={`relative inline-flex h-5 w-10 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                            sec.isEnabled ? 'bg-cyan-500' : 'bg-slate-700'
                          }`}
                          role="switch"
                          aria-checked={sec.isEnabled}
                        >
                          <span
                            className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                              sec.isEnabled ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                        <span
                          className={`text-[11px] font-semibold ${
                            sec.isEnabled ? 'text-cyan-400' : 'text-slate-500'
                          }`}
                        >
                          {sec.isEnabled ? 'Enabled' : 'Hidden'}
                        </span>
                      </div>

                      {/* Edit Button */}
                      <button
                        onClick={() => handleOpenEditSection(sec)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-800 text-slate-200 hover:text-white hover:bg-slate-700 border border-slate-700 transition-colors"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Edit Content</span>
                      </button>

                      {/* Discard Draft Button (if changes exist) */}
                      {hasDraft && (
                        <button
                          onClick={() => handleDiscardDraft(sec)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-800/80 text-amber-300 hover:bg-amber-500/10 border border-amber-500/30 transition-colors"
                          title="Discard unpublished draft edits"
                        >
                          <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
                          <span>Discard Draft</span>
                        </button>
                      )}

                      {/* Publish / Unpublish Actions */}
                      {sec.publicationStatus === 'published' && sec.isEnabled ? (
                        <button
                          onClick={() => handleUnpublishSection(sec)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 border border-rose-500/20 transition-colors"
                        >
                          <Power className="w-3.5 h-3.5" />
                          <span>Unpublish</span>
                        </button>
                      ) : (
                        <button
                          onClick={() => handlePublishSection(sec)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25 border border-emerald-500/30 transition-colors"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Publish Live</span>
                        </button>
                      )}

                      {/* Delete for custom sections */}
                      {!isCore && (
                        <button
                          onClick={() => handleDeleteCustomSection(sec)}
                          className="p-2 rounded-xl text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                          title="Delete custom section"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}

            {filteredSections.length === 0 && (
              <div className="p-12 text-center rounded-2xl bg-slate-900/50 border border-slate-800">
                <Globe className="w-8 h-8 text-slate-600 mx-auto mb-3" />
                <h4 className="text-sm font-semibold text-slate-300">No sections match your filter criteria</h4>
                <p className="text-xs text-slate-500 mt-1">Try resetting the search query or status filter.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUB-TAB 2: PUBLIC PREVIEW */}
      {activeSubTab === 'preview' && (
        <div className="space-y-4">
          {/* Viewport Control Bar */}
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-400 font-medium">Viewport Simulation:</span>
              <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800">
                <button
                  onClick={() => setPreviewViewport('desktop')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    previewViewport === 'desktop'
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5" />
                  <span>Desktop (1200px)</span>
                </button>
                <button
                  onClick={() => setPreviewViewport('mobile')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    previewViewport === 'mobile'
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>Mobile (390px)</span>
                </button>
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5 text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                Visible to Public
              </span>
              <span className="flex items-center gap-1.5 text-amber-400">
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                Draft Preview
              </span>
              <span className="flex items-center gap-1.5 text-slate-500">
                <span className="w-2 h-2 rounded-full bg-slate-600" />
                Suppressed / Disabled
              </span>
            </div>
          </div>

          {/* Preview Container */}
          <div className="flex justify-center bg-slate-950 p-6 rounded-2xl border border-slate-800 min-h-[600px] overflow-x-auto">
            <div
              className={`transition-all duration-300 bg-slate-900/90 rounded-2xl border border-slate-800 shadow-2xl p-6 ${
                previewViewport === 'mobile' ? 'w-[390px]' : 'w-full max-w-5xl'
              }`}
            >
              {/* Simulated Public Browser Bar */}
              <div className="flex items-center justify-between pb-4 mb-6 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-rose-500/80" />
                  <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                  <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
                </div>
                <div className="text-[11px] font-mono text-slate-400 bg-slate-950 px-3 py-1 rounded-md border border-slate-800">
                  https://mohdasif.co.in/ (Live Preview)
                </div>
                <div className="text-[10px] font-mono text-cyan-400">
                  {previewViewport === 'mobile' ? '390x844' : '1200x800'}
                </div>
              </div>

              {/* Rendered Preview of All Sections */}
              <div className="space-y-8">
                {publicSections
                  .sort((a, b) => a.displayOrder - b.displayOrder)
                  .map((sec) => {
                    const isLive = sec.isEnabled && sec.publicationStatus === 'published'
                    const isDraft = sec.publicationStatus === 'draft'
                    const content = sec.draftContent || sec.content || {}

                    return (
                      <div
                        key={sec.id}
                        className={`p-6 rounded-2xl border relative transition-all ${
                          isLive
                            ? 'bg-slate-950/70 border-cyan-500/30'
                            : isDraft
                            ? 'bg-amber-950/10 border-amber-500/30'
                            : 'bg-slate-950/30 border-slate-800/40 opacity-40 grayscale'
                        }`}
                      >
                        {/* Status Label on Section Card */}
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                            SECTION: {sec.title.toUpperCase()}
                          </span>
                          {renderStatusBadge(sec.publicationStatus, sec.isEnabled)}
                        </div>

                        {/* Content Preview */}
                        <div>
                          <h2 className="text-xl font-bold text-white mb-2">
                            {content.headline || sec.title}
                          </h2>
                          {content.bodyMarkdown && (
                            <p className="text-xs text-slate-300 leading-relaxed mb-4 whitespace-pre-line">
                              {content.bodyMarkdown}
                            </p>
                          )}

                          {/* Items / Sub-elements */}
                          {content.items && content.items.length > 0 && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4">
                              {content.items.map((it, idx) => (
                                <div
                                  key={idx}
                                  className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs"
                                >
                                  <div className="font-semibold text-white">{it.title}</div>
                                  {it.subtitle && (
                                    <div className="text-[11px] text-cyan-400">{it.subtitle}</div>
                                  )}
                                  {it.description && (
                                    <p className="text-[11px] text-slate-400 mt-1">{it.description}</p>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Public Links */}
                          {content.publicLinks && content.publicLinks.length > 0 && (
                            <div className="flex flex-wrap gap-2 mt-4 pt-3 border-t border-slate-800">
                              {content.publicLinks.map((link, idx) => (
                                <span
                                  key={idx}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs bg-cyan-950/40 text-cyan-300 border border-cyan-800/40"
                                >
                                  <ExternalLink className="w-3 h-3" />
                                  <span>{link.label}</span>
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    )
                  })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: PUBLICATION HISTORY & AUDIT LOG */}
      {activeSubTab === 'history' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-cyan-400" />
              <span className="text-xs font-bold text-white uppercase tracking-wider">
                Audited Publication Ledger
              </span>
            </div>
            <span className="text-xs text-slate-400">
              Last {publicationHistory.length} administrative events recorded
            </span>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/60 shadow-xl">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950/80 text-slate-400 font-mono text-[11px] uppercase">
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Action</th>
                  <th className="py-3 px-4">Section</th>
                  <th className="py-3 px-4">Performed By</th>
                  <th className="py-3 px-4">Notes / Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-300">
                {publicationHistory.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-400 whitespace-nowrap">
                      {new Date(item.performedAt).toLocaleString()}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-mono uppercase font-bold ${
                          item.action === 'publish' || item.action === 'bulk_publish'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : item.action === 'unpublish' || item.action === 'unpublish_all'
                            ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                            : item.action === 'create'
                            ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                            : 'bg-slate-800 text-slate-300 border border-slate-700'
                        }`}
                      >
                        {item.action.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-semibold text-white">
                      {item.sectionTitle || item.sectionKey || 'All Sections'}
                    </td>
                    <td className="py-3 px-4 text-cyan-400 font-medium">
                      {item.performedBy}
                    </td>
                    <td className="py-3 px-4 text-slate-400 max-w-xs truncate">
                      {item.notes || 'No extra notes'}
                    </td>
                  </tr>
                ))}

                {publicationHistory.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-500">
                      No publication history events recorded yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL 1: ADD CUSTOM SECTION */}
      {isAddCustomModalOpen && (
        <div className="fixed inset-0 z-[9990] flex items-start sm:items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in overflow-y-auto">
          <div
            className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full shadow-2xl p-6 relative my-auto custom-scrollbar"
            style={{ maxHeight: '90vh' }}
          >
            <button
              onClick={() => setIsAddCustomModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Add New Custom Section</h3>
                <p className="text-xs text-slate-400">
                  New sections start hidden (disabled) and unpublished as draft by default.
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveCustomSection} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Section Title <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Enterprise Client Portals"
                  value={customFormData.title}
                  onChange={(e) => setCustomFormData({ ...customFormData, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Section Slug / Key
                </label>
                <input
                  type="text"
                  placeholder="e.g. client-portals (auto-generated if empty)"
                  value={customFormData.sectionKey}
                  onChange={(e) => setCustomFormData({ ...customFormData, sectionKey: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs font-mono text-cyan-300 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Category
                </label>
                <select
                  value={customFormData.category}
                  onChange={(e) =>
                    setCustomFormData({
                      ...customFormData,
                      category: e.target.value as PublicSection['category'],
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-cyan-500"
                >
                  <option value="Custom">Custom</option>
                  <option value="Core Website">Core Website</option>
                  <option value="Support & Services">Support & Services</option>
                  <option value="Announcements & Updates">Announcements & Updates</option>
                  <option value="Public Resources">Public Resources</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Section Description (Admin Summary)
                </label>
                <input
                  type="text"
                  placeholder="Brief internal summary of purpose"
                  value={customFormData.description}
                  onChange={(e) => setCustomFormData({ ...customFormData, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Headline (Public Facing)
                </label>
                <input
                  type="text"
                  placeholder="Public header text for visitors"
                  value={customFormData.headline}
                  onChange={(e) => setCustomFormData({ ...customFormData, headline: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Body Content (Markdown / Text)
                </label>
                <textarea
                  rows={3}
                  placeholder="Enter body text or markdown..."
                  value={customFormData.bodyMarkdown}
                  onChange={(e) => setCustomFormData({ ...customFormData, bodyMarkdown: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddCustomModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 shadow-md shadow-cyan-600/20"
                >
                  Create Custom Section
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: EDIT SECTION CONTENT MODAL */}
      {editingSection && editFormData && (
        <div className="fixed inset-0 z-[9990] flex items-start sm:items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in overflow-y-auto">
          <div
            className="bg-slate-900 border border-slate-700 rounded-2xl max-w-3xl w-full shadow-2xl p-6 relative max-h-[90vh] overflow-y-auto my-auto custom-scrollbar"
            style={{ maxHeight: '90vh' }}
          >
            <button
              onClick={() => {
                setEditingSection(null)
                setEditFormData(null)
              }}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-6">
              <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                <Edit3 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">
                  Edit Content: {editingSection.title}
                </h3>
                <p className="text-xs text-slate-400">
                  Updates are saved as draft. You can publish directly or stage for review.
                </p>
              </div>
            </div>

            <div className="space-y-5">
              {/* Basic Metadata */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Section Display Title
                  </label>
                  <input
                    type="text"
                    value={editFormData.title}
                    onChange={(e) => setEditFormData({ ...editFormData, title: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Internal Description
                  </label>
                  <input
                    type="text"
                    value={editFormData.description}
                    onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              {/* Public Facing Headline */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Public Headline / Subtitle
                </label>
                <input
                  type="text"
                  value={editFormData.headline}
                  onChange={(e) => setEditFormData({ ...editFormData, headline: e.target.value })}
                  placeholder="Primary header displayed to public visitors"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              {/* Body Text / Markdown */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Body Content (Markdown Supported)
                </label>
                <textarea
                  rows={5}
                  value={editFormData.bodyMarkdown}
                  onChange={(e) => setEditFormData({ ...editFormData, bodyMarkdown: e.target.value })}
                  placeholder="Detailed markdown description, paragraph text, or bullet points..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>

              {/* Dynamic Feature/Item Cards */}
              <div className="pt-4 border-t border-slate-800">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-cyan-400" />
                    <span className="text-xs font-bold text-white uppercase tracking-wider">
                      Featured Content Items ({editFormData.items.length})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddItem}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 hover:bg-cyan-500/25 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Item</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {editFormData.items.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2 relative"
                    >
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(idx)}
                        className="absolute top-2.5 right-2.5 text-slate-500 hover:text-rose-400 p-1"
                        title="Remove item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pr-8">
                        <div>
                          <input
                            type="text"
                            placeholder="Item Title (e.g. 24/7 Monitoring)"
                            value={item.title}
                            onChange={(e) => handleUpdateItem(idx, 'title', e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                          />
                        </div>
                        <div>
                          <input
                            type="text"
                            placeholder="Subtitle / Tagline"
                            value={item.subtitle || ''}
                            onChange={(e) => handleUpdateItem(idx, 'subtitle', e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                          />
                        </div>
                      </div>

                      <div>
                        <input
                          type="text"
                          placeholder="Item Description"
                          value={item.description || ''}
                          onChange={(e) => handleUpdateItem(idx, 'description', e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-300"
                        />
                      </div>
                    </div>
                  ))}

                  {editFormData.items.length === 0 && (
                    <div className="text-center py-4 text-xs text-slate-500 italic">
                      No featured items configured. Click &quot;Add Item&quot; to highlight services, features, or links.
                    </div>
                  )}
                </div>
              </div>

              {/* Public Links */}
              <div className="pt-4 border-t border-slate-800">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <ExternalLink className="w-4 h-4 text-cyan-400" />
                    <span className="text-xs font-bold text-white uppercase tracking-wider">
                      Public Action Links ({editFormData.publicLinks.length})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddLink}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 hover:bg-cyan-500/25 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Link</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {editFormData.publicLinks.map((link, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-2 p-2 rounded-xl bg-slate-950 border border-slate-800"
                    >
                      <input
                        type="text"
                        placeholder="Button Label (e.g. Download Policy)"
                        value={link.label}
                        onChange={(e) => handleUpdateLink(idx, 'label', e.target.value)}
                        className="w-1/3 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                      />
                      <input
                        type="text"
                        placeholder="URL (e.g. /docs/policy.pdf or https://...)"
                        value={link.url}
                        onChange={(e) => handleUpdateLink(idx, 'url', e.target.value)}
                        className="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveLink(idx)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Modal Actions */}
              <div className="sticky bottom-0 bg-slate-900/95 backdrop-blur-md flex flex-wrap items-center justify-between gap-3 pt-4 pb-2 border-t border-slate-800 -mx-6 -mb-6 px-6 rounded-b-2xl z-10">
                <div className="text-[11px] text-slate-500">
                  Role: <span className="text-cyan-400 font-semibold">{user?.role}</span>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingSection(null)
                      setEditFormData(null)
                    }}
                    className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white"
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSaveEditedContent(false)}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-amber-300 bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 transition-colors"
                  >
                    Save as Draft
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSaveEditedContent(true)}
                    className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 shadow-md shadow-emerald-600/20"
                  >
                    Save & Publish Live
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRMATION MODAL */}
      <ConfirmModal
        isOpen={confirmModalConfig.isOpen}
        title={confirmModalConfig.title}
        message={confirmModalConfig.message}
        confirmText={confirmModalConfig.confirmText}
        isDestructive={confirmModalConfig.isDestructive}
        onConfirm={async () => {
          await confirmModalConfig.action()
          setConfirmModalConfig((prev) => ({ ...prev, isOpen: false }))
        }}
        onCancel={() => setConfirmModalConfig((prev) => ({ ...prev, isOpen: false }))}
      />
    </div>
  )
}
