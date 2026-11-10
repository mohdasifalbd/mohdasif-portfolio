import React, { useState } from 'react'
import { Layers, Plus, Trash2, Edit2, Eye, EyeOff, ArrowLeft } from 'lucide-react'
import { useCmsData } from '../context/CmsDataContext'
import { useToast } from '../components/Toast'
import { ConfirmModal } from '../components/ConfirmModal'
import type { CmsProjectItem } from '../types'

export const ProjectsEditor: React.FC = () => {
  const { draftContent, saveDraft, setActiveTab } = useCmsData()
  const { showToast } = useToast()

  const [items, setItems] = useState<CmsProjectItem[]>([...draftContent.projects])
  const [editingIdx, setEditingIdx] = useState<number | null>(null)
  const [deleteConfirmIdx, setDeleteConfirmIdx] = useState<number | null>(null)

  const [editItem, setEditItem] = useState<CmsProjectItem>({
    id: '',
    title: '',
    clientOrContext: '',
    category: 'Enterprise Infrastructure',
    status: 'In Production',
    description: '',
    metrics: [],
    techStack: [],
    architectureHighlights: [],
    isVisible: true,
  })

  const [metricsText, setMetricsText] = useState('')
  const [techText, setTechText] = useState('')
  const [archText, setArchText] = useState('')

  const handleOpenEdit = (idx: number) => {
    setEditingIdx(idx)
    const itm = items[idx]
    setEditItem({ ...itm })
    setMetricsText(itm.metrics.join('\n'))
    setTechText(itm.techStack.join(', '))
    setArchText(itm.architectureHighlights.join('\n'))
  }

  const handleOpenCreate = () => {
    setEditingIdx(-1)
    const newItm: CmsProjectItem = {
      id: `proj-${Date.now()}`,
      title: 'Enterprise Incident Triage & Automated Dispatch',
      clientOrContext: 'Prose Technologies India Pvt Ltd',
      category: 'Enterprise Infrastructure',
      status: 'In Production',
      description: 'Streamlined ticket lifecycle management, automated escalation rules, and hardware asset tagging.',
      metrics: ['95%+ SLA Compliance', '50% Faster Triage'],
      techStack: ['OTRS', 'Active Directory', 'PowerShell'],
      architectureHighlights: ['Role-based ticket routing', 'Standard Operating Procedure (SOP) authoring'],
      isVisible: true,
    }
    setEditItem(newItm)
    setMetricsText(newItm.metrics.join('\n'))
    setTechText(newItm.techStack.join(', '))
    setArchText(newItm.architectureHighlights.join('\n'))
  }

  const handleToggleVisibility = (idx: number) => {
    const nextItems = [...items]
    nextItems[idx].isVisible = !nextItems[idx].isVisible
    setItems(nextItems)
    saveDraft('projects', nextItems)
    showToast(
      'info',
      nextItems[idx].isVisible ? 'Project Visible' : 'Project Hidden',
      `Toggled visibility for ${nextItems[idx].title}`
    )
  }

  const handleSaveModal = (e: React.FormEvent) => {
    e.preventDefault()
    const metrics = metricsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
    const techStack = techText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
    const architectureHighlights = archText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)

    const updated: CmsProjectItem = {
      ...editItem,
      metrics,
      techStack,
      architectureHighlights,
    }

    let nextItems: CmsProjectItem[]
    if (editingIdx === -1) {
      nextItems = [updated, ...items]
      showToast('success', 'Project Added', `Added ${updated.title}`)
    } else if (editingIdx !== null) {
      nextItems = [...items]
      nextItems[editingIdx] = updated
      showToast('success', 'Project Updated', `Updated ${updated.title}`)
    } else {
      return
    }

    setItems(nextItems)
    saveDraft('projects', nextItems)
    setEditingIdx(null)
  }

  const handleDeleteConfirm = () => {
    if (deleteConfirmIdx === null) return
    const removed = items[deleteConfirmIdx]
    const nextItems = items.filter((_, i) => i !== deleteConfirmIdx)
    setItems(nextItems)
    saveDraft('projects', nextItems)
    setDeleteConfirmIdx(null)
    showToast('info', 'Project Removed', `Removed ${removed.title}`)
  }

  return (
    <div className="space-y-6 animate-in fade-in">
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

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-cyan-400" />
            <span>Enterprise Projects & Infrastructure Cases</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Manage infrastructure implementations, technical stack tags, metrics, and architecture highlights.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 transition-all flex items-center gap-1.5 shadow-lg shadow-cyan-500/20"
        >
          <Plus className="w-4 h-4" />
          <span>Add Project</span>
        </button>
      </div>

      <div className="space-y-4">
        {items.map((item, idx) => (
          <div
            key={item.id || idx}
            className={`p-6 rounded-2xl bg-slate-900/80 border transition-all flex flex-col md:flex-row md:items-start justify-between gap-6 ${
              item.isVisible ? 'border-slate-800 hover:border-slate-700' : 'border-slate-800/40 opacity-60'
            }`}
          >
            <div className="flex-1 space-y-3">
              <div className="flex items-center flex-wrap gap-2">
                <span className="text-sm font-bold text-white">{item.title}</span>
                <span className="text-xs font-semibold text-cyan-400">({item.clientOrContext})</span>
                <span className="px-2 py-0.5 rounded-md text-[10px] font-mono bg-slate-800 text-slate-300 border border-slate-700">
                  {item.category}
                </span>
                <span className="px-2 py-0.5 rounded-md text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  {item.status}
                </span>
                {!item.isVisible && (
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-mono bg-rose-500/10 text-rose-400 border border-rose-500/20 flex items-center gap-1">
                    <EyeOff className="w-3 h-3" />
                    Hidden
                  </span>
                )}
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">{item.description}</p>

              {/* Metrics */}
              {item.metrics.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {item.metrics.map((m, mIdx) => (
                    <span
                      key={mIdx}
                      className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-cyan-500/10 text-cyan-300 border border-cyan-500/20"
                    >
                      {m}
                    </span>
                  ))}
                </div>
              )}

              {/* Tech Stack */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {item.techStack.map((t, tIdx) => (
                  <span
                    key={tIdx}
                    className="px-2 py-0.5 rounded-md text-[10px] bg-slate-800 text-slate-400 border border-slate-700"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-slate-800">
              <button
                type="button"
                onClick={() => handleToggleVisibility(idx)}
                className={`p-2 rounded-xl transition-colors ${
                  item.isVisible
                    ? 'text-slate-400 hover:text-white hover:bg-slate-800'
                    : 'text-amber-400 bg-amber-500/10'
                }`}
                title={item.isVisible ? 'Hide Project' : 'Show Project'}
              >
                {item.isVisible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => handleOpenEdit(idx)}
                className="px-3 py-1.5 rounded-xl text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 flex items-center gap-1.5"
              >
                <Edit2 className="w-3.5 h-3.5 text-cyan-400" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => setDeleteConfirmIdx(idx)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10"
                title="Delete"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Edit / Create Modal */}
      {editingIdx !== null && (
        <div className="fixed inset-0 z-[9990] flex items-start sm:items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in overflow-y-auto">
          <div
            className="bg-slate-900 border border-slate-700 rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl my-auto custom-scrollbar"
            style={{ maxHeight: '90vh' }}
          >
            <h3 className="text-base font-bold text-white mb-4">
              {editingIdx === -1 ? 'Add Project Case' : 'Edit Project Case'}
            </h3>

            <form onSubmit={handleSaveModal} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Project Title
                </label>
                <input
                  type="text"
                  value={editItem.title}
                  onChange={(e) => setEditItem({ ...editItem, title: e.target.value })}
                  required
                  className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Client / Context
                  </label>
                  <input
                    type="text"
                    value={editItem.clientOrContext}
                    onChange={(e) => setEditItem({ ...editItem, clientOrContext: e.target.value })}
                    required
                    className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Category
                  </label>
                  <select
                    value={editItem.category}
                    onChange={(e) =>
                      setEditItem({
                        ...editItem,
                        category: e.target.value as CmsProjectItem['category'],
                      })
                    }
                    className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                  >
                    <option value="Enterprise Infrastructure">Enterprise Infrastructure</option>
                    <option value="Active Directory & Identity">Active Directory & Identity</option>
                    <option value="Network Operations">Network Operations</option>
                    <option value="Automation & Scripting">Automation & Scripting</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Description
                </label>
                <textarea
                  value={editItem.description}
                  onChange={(e) => setEditItem({ ...editItem, description: e.target.value })}
                  rows={3}
                  required
                  className="w-full bg-slate-950/80 border border-slate-700 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-cyan-500 leading-relaxed"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Key Metrics / SLA Outcomes (One per line)
                </label>
                <textarea
                  value={metricsText}
                  onChange={(e) => setMetricsText(e.target.value)}
                  placeholder="e.g. 95%+ SLA Resolution&#10;100% Policy Compliance"
                  rows={2}
                  className="w-full bg-slate-950/80 border border-slate-700 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Technologies (Comma-separated)
                </label>
                <input
                  type="text"
                  value={techText}
                  onChange={(e) => setTechText(e.target.value)}
                  placeholder="Active Directory, Windows Server, PowerShell"
                  required
                  className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="chkVisible"
                  checked={editItem.isVisible}
                  onChange={(e) => setEditItem({ ...editItem, isVisible: e.target.checked })}
                  className="w-4 h-4 rounded border-slate-700 text-cyan-500 focus:ring-cyan-500 bg-slate-950"
                />
                <label htmlFor="chkVisible" className="text-xs text-slate-300">
                  Visible in public showcase
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditingIdx(null)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-semibold text-white bg-cyan-600 hover:bg-cyan-500"
                >
                  Save Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmModal
        isOpen={deleteConfirmIdx !== null}
        title="Delete Project?"
        message={`Are you sure you want to delete ${items[deleteConfirmIdx || 0]?.title}?`}
        confirmText="Confirm Delete"
        isDestructive={true}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteConfirmIdx(null)}
      />
    </div>
  )
}
