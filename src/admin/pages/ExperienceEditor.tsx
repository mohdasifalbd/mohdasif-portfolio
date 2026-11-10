import React, { useState } from 'react'
import { Briefcase, Plus, Trash2, Edit2, ArrowUp, ArrowDown, ShieldCheck, ArrowLeft } from 'lucide-react'
import { useCmsData } from '../context/CmsDataContext'
import { useToast } from '../components/Toast'
import { ConfirmModal } from '../components/ConfirmModal'
import type { JourneyMilestone } from '../../data/site'

export const ExperienceEditor: React.FC = () => {
  const { draftContent, saveDraft, setActiveTab } = useCmsData()
  const { showToast } = useToast()

  const [items, setItems] = useState<JourneyMilestone[]>([...draftContent.experience])
  const [editingIdx, setEditingIdx] = useState<number | null>(null)
  const [deleteConfirmIdx, setDeleteConfirmIdx] = useState<number | null>(null)

  // Edit item form state
  const [editItem, setEditItem] = useState<JourneyMilestone>({
    title: '',
    scope: '',
    period: '',
    summary: '',
    keyAccomplishments: [],
    technologies: [],
    isVerified: true,
  })

  const [accomplishmentsText, setAccomplishmentsText] = useState('')
  const [techText, setTechText] = useState('')

  const handleOpenEdit = (idx: number) => {
    setEditingIdx(idx)
    const itm = items[idx]
    setEditItem({ ...itm })
    setAccomplishmentsText(itm.keyAccomplishments.join('\n'))
    setTechText(itm.technologies.join(', '))
  }

  const handleOpenCreate = () => {
    setEditingIdx(-1)
    const newItm: JourneyMilestone = {
      title: 'IT Desktop Support Engineer (L2 Support)',
      scope: 'Company Name, Pune',
      period: 'Month 2024 – Present',
      summary: 'Delivered L1/L2 enterprise desktop infrastructure, Active Directory administration, and SLA ticket resolution.',
      keyAccomplishments: ['Maintained 95%+ SLA compliance across all incident tickets.'],
      technologies: ['Active Directory', 'Microsoft 365', 'Windows 11', 'OTRS'],
      isVerified: true,
    }
    setEditItem(newItm)
    setAccomplishmentsText(newItm.keyAccomplishments.join('\n'))
    setTechText(newItm.technologies.join(', '))
  }

  const handleSaveModalItem = (e: React.FormEvent) => {
    e.preventDefault()
    const accomplishments = accomplishmentsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
    const technologies = techText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)

    const updated = {
      ...editItem,
      keyAccomplishments: accomplishments,
      technologies,
    }

    let nextItems: JourneyMilestone[]
    if (editingIdx === -1) {
      nextItems = [updated, ...items]
      showToast('success', 'Experience Milestone Added', `Added ${updated.scope}`)
    } else if (editingIdx !== null) {
      nextItems = [...items]
      nextItems[editingIdx] = updated
      showToast('success', 'Experience Milestone Updated', `Updated ${updated.scope}`)
    } else {
      return
    }

    setItems(nextItems)
    saveDraft('experience', nextItems)
    setEditingIdx(null)
  }

  const handleMove = (idx: number, direction: 'up' | 'down') => {
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1
    if (targetIdx < 0 || targetIdx >= items.length) return

    const nextItems = [...items]
    const temp = nextItems[idx]
    nextItems[idx] = nextItems[targetIdx]
    nextItems[targetIdx] = temp

    setItems(nextItems)
    saveDraft('experience', nextItems)
    showToast('info', 'Reordered Experience', 'Milestones reordered.')
  }

  const handleDeleteConfirm = () => {
    if (deleteConfirmIdx === null) return
    const removed = items[deleteConfirmIdx]
    const nextItems = items.filter((_, i) => i !== deleteConfirmIdx)
    setItems(nextItems)
    saveDraft('experience', nextItems)
    setDeleteConfirmIdx(null)
    showToast('info', 'Experience Removed', `Removed ${removed.scope}`)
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

      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-cyan-400" />
            <span>Work Experience & Employment Milestones</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Manage verified enterprise employers, employment dates, responsibilities, and SLA metrics.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 transition-all flex items-center gap-1.5 shadow-lg shadow-cyan-500/20"
        >
          <Plus className="w-4 h-4" />
          <span>Add Employer</span>
        </button>
      </div>

      {/* Experience List Cards */}
      <div className="space-y-4">
        {items.map((item, idx) => (
          <div
            key={idx}
            className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 transition-all flex flex-col md:flex-row md:items-start justify-between gap-6"
          >
            <div className="flex-1 space-y-3">
              <div className="flex items-center flex-wrap gap-2">
                <span className="text-sm font-bold text-white">{item.title}</span>
                <span className="text-xs text-cyan-400 font-semibold">@ {item.scope}</span>
                <span className="px-2 py-0.5 rounded-md text-[11px] font-mono bg-slate-800 text-slate-300 border border-slate-700">
                  {item.period}
                </span>
                {item.isVerified && (
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" />
                    Verified
                  </span>
                )}
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">{item.summary}</p>

              {/* Accomplishments Bullets */}
              <div className="space-y-1 pt-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                  Documented Responsibilities ({item.keyAccomplishments.length})
                </span>
                <ul className="list-disc list-inside space-y-1 text-xs text-slate-400">
                  {item.keyAccomplishments.slice(0, 3).map((acc, aIdx) => (
                    <li key={aIdx} className="line-clamp-1">
                      {acc}
                    </li>
                  ))}
                  {item.keyAccomplishments.length > 3 && (
                    <li className="text-slate-500 italic">
                      + {item.keyAccomplishments.length - 3} additional bullets
                    </li>
                  )}
                </ul>
              </div>

              {/* Technologies Tags */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {item.technologies.map((t, tIdx) => (
                  <span
                    key={tIdx}
                    className="px-2 py-0.5 rounded-md text-[10px] bg-slate-800/80 text-cyan-300 border border-slate-700/60"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1.5 md:flex-col md:items-end shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-slate-800">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleMove(idx, 'up')}
                  disabled={idx === 0}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 disabled:opacity-30"
                  title="Move Up"
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleMove(idx, 'down')}
                  disabled={idx === items.length - 1}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 disabled:opacity-30"
                  title="Move Down"
                >
                  <ArrowDown className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-1">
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
          </div>
        ))}
      </div>

      {/* Edit / Create Modal Form */}
      {editingIdx !== null && (
        <div className="fixed inset-0 z-[9990] flex items-start sm:items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in overflow-y-auto">
          <div
            className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl relative my-auto custom-scrollbar"
            style={{ maxHeight: '90vh' }}
          >
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-cyan-400" />
              <span>{editingIdx === -1 ? 'Add Work Experience' : 'Edit Work Experience'}</span>
            </h3>

            <form onSubmit={handleSaveModalItem} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Designation / Title
                  </label>
                  <input
                    type="text"
                    value={editItem.title}
                    onChange={(e) => setEditItem({ ...editItem, title: e.target.value })}
                    required
                    className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Company & Location
                  </label>
                  <input
                    type="text"
                    value={editItem.scope}
                    onChange={(e) => setEditItem({ ...editItem, scope: e.target.value })}
                    required
                    className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Employment Period
                </label>
                <input
                  type="text"
                  value={editItem.period}
                  onChange={(e) => setEditItem({ ...editItem, period: e.target.value })}
                  placeholder="e.g. June 2022 – Present"
                  required
                  className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Summary
                </label>
                <textarea
                  value={editItem.summary}
                  onChange={(e) => setEditItem({ ...editItem, summary: e.target.value })}
                  rows={2}
                  required
                  className="w-full bg-slate-950/80 border border-slate-700 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Key Accomplishments / Responsibilities (One per line)
                </label>
                <textarea
                  value={accomplishmentsText}
                  onChange={(e) => setAccomplishmentsText(e.target.value)}
                  rows={6}
                  placeholder="Enter each job responsibility bullet on a new line"
                  required
                  className="w-full bg-slate-950/80 border border-slate-700 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-cyan-500 font-mono leading-relaxed"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Technologies Used (Comma-separated)
                </label>
                <input
                  type="text"
                  value={techText}
                  onChange={(e) => setTechText(e.target.value)}
                  placeholder="Active Directory, M365, Windows 11, OTRS, TCP/IP"
                  required
                  className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="chkVerified"
                  checked={editItem.isVerified}
                  onChange={(e) => setEditItem({ ...editItem, isVerified: e.target.checked })}
                  className="w-4 h-4 rounded border-slate-700 text-cyan-500 focus:ring-cyan-500 bg-slate-950"
                />
                <label htmlFor="chkVerified" className="text-xs text-slate-300">
                  Mark as verified employment milestone
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditingIdx(null)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-semibold text-white bg-cyan-600 hover:bg-cyan-500"
                >
                  Save Milestone
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={deleteConfirmIdx !== null}
        title="Remove Experience Milestone?"
        message={
          deleteConfirmIdx !== null
            ? `Are you sure you want to remove ${items[deleteConfirmIdx]?.scope}? This change will be saved to your draft.`
            : ''
        }
        confirmText="Remove Milestone"
        isDestructive={true}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteConfirmIdx(null)}
      />
    </div>
  )
}
