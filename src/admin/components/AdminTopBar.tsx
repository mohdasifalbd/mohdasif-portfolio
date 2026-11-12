import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Menu,
  Rocket,
  Eye,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  LayoutDashboard,
} from 'lucide-react'
import { useCmsData } from '../context/CmsDataContext'
import { PublishModal } from './PublishModal'
import { ConfirmModal } from './ConfirmModal'
import { useToast } from './Toast'
import { getAdminEnvironment } from '../utils/environment'

interface AdminTopBarProps {
  onToggleSidebar: () => void
}

export const AdminTopBar: React.FC<AdminTopBarProps> = ({ onToggleSidebar }) => {
  const { hasDraftChanges, discardDraft, setIsPreviewOpen, activeTab, setActiveTab } = useCmsData()
  const { showToast } = useToast()
  const [isPublishOpen, setIsPublishOpen] = useState(() => {
    if (typeof window !== 'undefined') {
      return new URLSearchParams(window.location.search).get('modal') === 'publish'
    }
    return false
  })
  const [isDiscardConfirmOpen, setIsDiscardConfirmOpen] = useState(false)
  const envInfo = getAdminEnvironment()

  const handleDiscard = () => {
    discardDraft()
    setIsDiscardConfirmOpen(false)
    showToast('info', 'Draft Discarded', 'Reverted unsaved draft changes back to active published state.')
  }

  const getTabLabel = (id: string) => {
    switch (id) {
      case 'dashboard':
        return 'System Overview'
      case 'profile':
        return 'Profile & Identity'
      case 'about':
        return 'About & Strengths'
      case 'experience':
        return 'Work Experience'
      case 'skills':
        return 'Technical Skills'
      case 'certifications':
        return 'Certifications & Credentials'
      case 'education':
        return 'Education & Qualifications'
      case 'projects':
        return 'Projects & Infrastructure'
      case 'resume':
        return 'Resume Document Management'
      case 'contact':
        return 'Contact Channels'
      case 'seo':
        return 'SEO & Web Master'
      case 'revisions':
        return 'Revision History & Rollback'
      default:
        return 'Admin'
    }
  }

  return (
    <>
      <header className="h-16 px-3 md:px-8 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 flex items-center justify-between sticky top-0 z-30">
        {/* Left: Navigation Actions, Toggle & Breadcrumbs */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Back to Public Website Button */}
          <Link
            to="/"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-cyan-400 bg-cyan-950/70 hover:bg-cyan-900/80 border border-cyan-800/80 hover:border-cyan-500 transition-all shadow-sm group"
            title="Exit Admin Panel and Return to Live Portfolio Website"
          >
            <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5" />
            <span className="hidden sm:inline">Back to Website</span>
            <span className="sm:hidden">Website</span>
          </Link>

          {/* Toggle Navigation Button for Mobile/Tablet */}
          <button
            onClick={onToggleSidebar}
            className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 lg:hidden transition-colors border border-slate-800"
            aria-label="Toggle navigation"
            title="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Back to Overview if not on dashboard */}
          {activeTab !== 'dashboard' && (
            <button
              onClick={() => setActiveTab('dashboard')}
              className="hidden md:flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800/80 border border-slate-800 transition-colors"
              title="Return to System Overview"
            >
              <LayoutDashboard className="w-3.5 h-3.5 text-cyan-400" />
              <span>Overview</span>
            </button>
          )}

          {/* Breadcrumb Navigation */}
          <div className="flex items-center gap-1.5 text-xs">
            <button
              onClick={() => setActiveTab('dashboard')}
              className="font-semibold text-slate-400 hover:text-cyan-400 transition-colors hidden sm:inline"
              title="Go to CMS Dashboard"
            >
              CMS
            </button>
            <span className="text-slate-600 hidden sm:inline">/</span>
            <h1 className="font-bold text-white truncate max-w-[120px] sm:max-w-none">{getTabLabel(activeTab)}</h1>
          </div>
        </div>

        {/* Right: Environment Badge, Status Pill & Action Buttons */}
        <div className="flex items-center gap-2 md:gap-3">
          {/* Environment Indicator Badge */}
          <div
            data-testid="admin-env-badge"
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-semibold tracking-wide ${envInfo.badgeClass}`}
            title={`Active Target: ${envInfo.label} (${envInfo.hostname})`}
          >
            <span className={`w-2 h-2 rounded-full ${envInfo.dotClass}`} />
            <span className="font-mono text-[11px] font-bold">{envInfo.label}</span>
            <span className="hidden lg:inline text-[10px] opacity-80 font-mono">[{envInfo.hostname}]</span>
          </div>

          {/* Status Badge */}
          {hasDraftChanges ? (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-medium">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">Unsaved Draft Changes</span>
              <span className="sm:hidden">Draft</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">Published & Synced</span>
              <span className="sm:hidden">Live</span>
            </div>
          )}

          {/* Discard Draft Button (if changes exist) */}
          {hasDraftChanges && (
            <button
              onClick={() => setIsDiscardConfirmOpen(true)}
              className="p-2 md:px-3 md:py-1.5 rounded-xl text-xs font-medium text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 transition-all flex items-center gap-1.5"
              title="Discard Unsaved Changes"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Discard</span>
            </button>
          )}

          {/* Live Preview Button */}
          <button
            onClick={() => setIsPreviewOpen(true)}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-300 hover:text-white bg-slate-800/90 hover:bg-slate-800 border border-slate-700 transition-all flex items-center gap-1.5 shadow-sm"
          >
            <Eye className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">Live Preview</span>
          </button>

          {/* Publish Changes Button */}
          <button
            onClick={() => setIsPublishOpen(true)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold text-white transition-all flex items-center gap-1.5 shadow-md ${
              hasDraftChanges
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 shadow-cyan-500/20 animate-pulse'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'
            }`}
          >
            <Rocket className="w-3.5 h-3.5" />
            <span>Publish</span>
          </button>
        </div>
      </header>

      {/* Modals */}
      <PublishModal isOpen={isPublishOpen} onClose={() => setIsPublishOpen(false)} />
      <ConfirmModal
        isOpen={isDiscardConfirmOpen}
        title="Discard Draft Changes?"
        message="This will reset all unsaved edits back to the current published live version. This action cannot be undone."
        confirmText="Discard Changes"
        cancelText="Keep Editing"
        isDestructive={true}
        onConfirm={handleDiscard}
        onCancel={() => setIsDiscardConfirmOpen(false)}
      />
    </>
  )
}
