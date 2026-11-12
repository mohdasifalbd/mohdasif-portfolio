import React from 'react'
import { Link } from 'react-router-dom'
import {
  LayoutDashboard,
  User,
  Info,
  Briefcase,
  Cpu,
  Award,
  GraduationCap,
  Layers,
  FileText,
  Mail,
  Globe,
  History,
  ExternalLink,
  LogOut,
  X,
  ArrowLeft,
} from 'lucide-react'
import { useCmsData } from '../context/CmsDataContext'
import { useAdminAuth } from '../context/AdminAuthContext'
import { getAdminEnvironment } from '../utils/environment'

interface AdminSidebarProps {
  isOpen: boolean
  onClose: () => void
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({ isOpen, onClose }) => {
  const { activeTab, setActiveTab, hasDraftChanges, revisions, publicSections, unreadMessagesCount } = useCmsData()
  const { logout, user } = useAdminAuth()
  const envInfo = getAdminEnvironment()

  const liveCount = publicSections.filter((s) => s.isEnabled && s.publicationStatus === 'published').length
  const totalCount = publicSections.length

  const contentNavItems = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'profile', label: 'Profile & Brand', icon: User },
    { id: 'about', label: 'About & Strengths', icon: Info },
    { id: 'experience', label: 'Experience (L2)', icon: Briefcase },
    { id: 'skills', label: 'Technical Skills', icon: Cpu },
    { id: 'certifications', label: 'Certifications', icon: Award },
    { id: 'education', label: 'Education', icon: GraduationCap },
    { id: 'projects', label: 'Projects & Systems', icon: Layers },
    { id: 'resume', label: 'Resume Document', icon: FileText },
    { id: 'contact', label: 'Contact Details', icon: Mail },
    { id: 'seo', label: 'SEO & Meta Tags', icon: Globe },
  ]

  const adminNavItems = [
    {
      id: 'inbox',
      label: 'Recruiter Inbox',
      icon: Mail,
      badge: unreadMessagesCount > 0 ? `${unreadMessagesCount} New` : undefined,
    },
    {
      id: 'public-management',
      label: 'Public Website Management',
      icon: Layers,
      badge: `${liveCount}/${totalCount} Live`,
    },
    {
      id: 'revisions',
      label: 'Revision History',
      icon: History,
      badge: `v${revisions.length > 0 ? revisions[0].version : 1}`,
    },
  ]

  const handleSelectTab = (id: string) => {
    setActiveTab(id)
    onClose()
  }

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/80 backdrop-blur-sm lg:hidden transition-opacity"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 bg-slate-900 border-r border-slate-800 flex flex-col transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Sidebar Brand Header */}
        <div className="h-16 px-6 border-b border-slate-800 flex items-center justify-between">
          <button
            onClick={() => handleSelectTab('dashboard')}
            className="flex items-center gap-3 text-left hover:opacity-90 transition-opacity"
            title="Go to CMS Dashboard Overview"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white font-extrabold text-sm tracking-wider shadow-lg shadow-cyan-500/20">
              MA
            </div>
            <div>
              <span className="font-bold text-white text-sm block leading-tight">MOHD ASIF</span>
              <span className="text-[10px] uppercase tracking-wider text-cyan-400 font-mono">Executive CMS</span>
            </div>
          </button>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Environment Indicator Pill */}
        <div className="px-4 py-2 border-b border-slate-800/70 bg-slate-950/50 flex items-center justify-between text-xs">
          <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 font-semibold">Environment</span>
          <span
            data-testid="admin-sidebar-env-badge"
            className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10.5px] font-mono font-bold border ${envInfo.badgeClass}`}
            title={`Active Target: ${envInfo.label} (${envInfo.hostname})`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${envInfo.dotClass}`} />
            <span>{envInfo.label}</span>
          </span>
        </div>

        {/* Back to Public Website Link */}
        <div className="px-3 pt-3 pb-2 border-b border-slate-800/80 bg-slate-950/40">
          <Link
            to="/"
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold text-cyan-400 bg-cyan-950/60 hover:bg-cyan-900/80 border border-cyan-800/60 hover:border-cyan-500/80 transition-all shadow-sm group"
            title="Exit Admin Panel and Return to Live Portfolio Website"
          >
            <div className="flex items-center gap-2">
              <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
              <span>Back to Public Website</span>
            </div>
            <ExternalLink className="w-3.5 h-3.5 text-cyan-500/70" />
          </Link>
        </div>

        {/* Navigation List */}
        <nav className="flex-1 px-3 py-4 space-y-4 overflow-y-auto">
          <div>
            <div className="px-3 pb-2 text-[10px] font-mono uppercase tracking-wider text-slate-500">
              Content Modules
            </div>
            <div className="space-y-1">
              {contentNavItems.map((item) => {
                const Icon = item.icon
                const isActive = activeTab === item.id

                return (
                  <button
                    key={item.id}
                    onClick={() => handleSelectTab(item.id)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-gradient-to-r from-cyan-500/15 to-blue-500/10 text-cyan-400 border border-cyan-500/30 shadow-sm'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`} />
                      <span>{item.label}</span>
                    </div>

                    {item.id === 'dashboard' && hasDraftChanges && (
                      <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <div className="px-3 pb-2 text-[10px] font-mono uppercase tracking-wider text-cyan-400 font-semibold flex items-center justify-between">
              <span>Administration</span>
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
            </div>
            <div className="space-y-1">
              {adminNavItems.map((item) => {
                const Icon = item.icon
                const isActive = activeTab === item.id

                return (
                  <button
                    key={item.id}
                    onClick={() => handleSelectTab(item.id)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-gradient-to-r from-cyan-500/15 to-blue-500/10 text-cyan-400 border border-cyan-500/30 shadow-sm'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`} />
                      <span>{item.label}</span>
                    </div>

                    {item.badge && (
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-mono border ${
                        item.id === 'public-management'
                          ? 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30'
                          : 'bg-slate-800 text-slate-300 border-slate-700'
                      }`}>
                        {item.badge}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        </nav>

        {/* Public Site Link & User Profile Box */}
        <div className="p-3 border-t border-slate-800 space-y-2">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <ExternalLink className="w-3.5 h-3.5 text-cyan-400" />
              <span>Visit Live Website</span>
            </div>
            <span className="text-[10px] text-slate-400 font-mono truncate max-w-[120px]">{envInfo.hostname}</span>
          </a>

          <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-7 h-7 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-bold text-slate-300 shrink-0">
                A
              </div>
              <div className="min-w-0">
                <span className="block text-xs font-medium text-slate-200 truncate">
                  {user?.displayName || 'Administrator'}
                </span>
                <span className="block text-[10px] text-slate-500 truncate">{user?.email || 'Admin'}</span>
              </div>
            </div>

            <button
              onClick={logout}
              className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}
