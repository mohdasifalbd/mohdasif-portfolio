import React from 'react'
import {
  Eye,
  CheckCircle2,
  AlertCircle,
  Briefcase,
  Cpu,
  Award,
  FileText,
  History,
  ArrowUpRight,
  ShieldCheck,
  Clock,
  Layers,
} from 'lucide-react'
import { useCmsData } from '../context/CmsDataContext'

export const DashboardOverview: React.FC = () => {
  const { draftContent, hasDraftChanges, revisions, setActiveTab, setIsPreviewOpen } = useCmsData()

  const activeRev = revisions.length > 0 ? revisions[0] : null

  const modules = [
    { id: 'profile', name: 'Profile & Brand', desc: 'Designation, monogram, tagline, bio summary', icon: ShieldCheck, status: 'Active' },
    { id: 'about', name: 'About & Strengths', desc: 'Narrative overview, 4 core strengths, focus pillars', icon: Briefcase, status: 'Active' },
    { id: 'experience', name: 'Experience (L2)', desc: `${draftContent.experience.length} Enterprise employers (Prose, Excel IT)`, icon: Briefcase, status: 'Active' },
    { id: 'skills', name: 'Technical Skills', desc: `${draftContent.skills.length} Categories (AD, M365, OS, Network, ITSM)`, icon: Cpu, status: 'Active' },
    { id: 'certifications', name: 'Certifications', desc: `${draftContent.certifications.length} Credentials (Jetking, Cloud V2)`, icon: Award, status: 'Active' },
    { id: 'education', name: 'Education', desc: `${draftContent.education.length} Degrees & Higher Secondary (B.A., U.P. Board)`, icon: Award, status: 'Active' },
    { id: 'projects', name: 'Projects & Systems', desc: `${draftContent.projects.length} Documented enterprise projects`, icon: Layers, status: 'Active' },
    { id: 'resume', name: 'Resume Document', desc: `${draftContent.resume.filename} (${draftContent.resume.fileSizeFormatted})`, icon: FileText, status: 'Active' },
    { id: 'contact', name: 'Contact Details', desc: `${draftContent.contact.email} · Pune, Maharashtra`, icon: CheckCircle2, status: 'Active' },
    { id: 'seo', name: 'SEO & Metadata', desc: 'Open Graph, canonical domain, keywords, robots', icon: CheckCircle2, status: 'Active' },
  ]

  return (
    <div className="space-y-8 animate-in fade-in">
      {/* Welcome Banner */}
      <div className="p-6 md:p-8 rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900/90 to-blue-950/40 border border-slate-800 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                L2 Support · Enterprise Console
              </span>
              {hasDraftChanges ? (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-amber-500/10 text-amber-400 border border-amber-500/30 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  Draft Changes Pending
                </span>
              ) : (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  Live Synced
                </span>
              )}
            </div>

            <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
              Welcome, {draftContent.profile.brand}
            </h2>
            <p className="text-slate-400 text-sm mt-1 max-w-2xl leading-relaxed">
              Manage all verified portfolio content, update job milestones, upload resume documents, and publish changes directly to Cloudflare Pages.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => setIsPreviewOpen(true)}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-all flex items-center gap-2 shadow-sm"
            >
              <Eye className="w-4 h-4 text-cyan-400" />
              <span>Live Preview</span>
            </button>
            <button
              onClick={() => setActiveTab('revisions')}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 transition-all flex items-center gap-2 shadow-lg shadow-cyan-500/20"
            >
              <History className="w-4 h-4" />
              <span>Version History (v{activeRev ? activeRev.version : 1})</span>
            </button>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-sm">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Enterprise Experience</span>
            <Briefcase className="w-4 h-4 text-cyan-400" />
          </div>
          <span className="text-2xl font-bold text-white block">{draftContent.profile.experienceYears} Years</span>
          <span className="text-[11px] text-slate-500 mt-1 block">Prose Tech & Excel IT</span>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-sm">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">95%+ SLA Compliance</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <span className="text-2xl font-bold text-white block">95%+</span>
          <span className="text-[11px] text-slate-500 mt-1 block">Candidate-reported internal performance metric recorded through OTRS at Prose Technologies.</span>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-sm">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Skill Categories</span>
            <Cpu className="w-4 h-4 text-blue-400" />
          </div>
          <span className="text-2xl font-bold text-white block">{draftContent.skills.length} Categories</span>
          <span className="text-[11px] text-slate-500 mt-1 block">AD, M365, OS, Network, Security</span>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-sm">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Revision Snapshots</span>
            <History className="w-4 h-4 text-purple-400" />
          </div>
          <span className="text-2xl font-bold text-white block">{revisions.length} Revisions</span>
          <span className="text-[11px] text-slate-500 mt-1 block">1-Click Instant Rollback</span>
        </div>
      </div>

      {/* Content Modules Grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-white">Content Management Modules</h3>
          <span className="text-xs text-slate-400">10 Verified Sections</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {modules.map((m) => {
            const Icon = m.icon
            return (
              <div
                key={m.id}
                onClick={() => setActiveTab(m.id)}
                className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 hover:border-cyan-500/40 hover:bg-slate-900 transition-all cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="p-2.5 rounded-xl bg-slate-800 text-cyan-400 group-hover:bg-cyan-500/10 transition-colors">
                      <Icon className="w-5 h-5" />
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-cyan-400 transition-colors" />
                  </div>
                  <h4 className="text-sm font-bold text-white group-hover:text-cyan-400 transition-colors">{m.name}</h4>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">{m.desc}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px]">
                  <span className="text-slate-500">Status</span>
                  <span className="text-emerald-400 font-medium flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    {m.status}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Active Revision Banner */}
      {activeRev && (
        <div className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800 flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-semibold text-slate-300 block">
                Active Published Snapshot: Version v{activeRev.version}
              </span>
              <span className="text-[11px] text-slate-500">
                Published on {new Date(activeRev.publishedAt).toLocaleString()} by {activeRev.publishedBy} — &quot;{activeRev.changeSummary}&quot;
              </span>
            </div>
          </div>
          <button
            onClick={() => setActiveTab('revisions')}
            className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 transition-colors"
          >
            Manage Snapshots & Rollback →
          </button>
        </div>
      )}
    </div>
  )
}
