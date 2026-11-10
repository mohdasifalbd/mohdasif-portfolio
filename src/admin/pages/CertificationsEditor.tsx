import React, { useState } from 'react'
import { Award, Plus, Trash2, Edit2, ShieldCheck, ArrowLeft } from 'lucide-react'
import { useCmsData } from '../context/CmsDataContext'
import { useToast } from '../components/Toast'
import { ConfirmModal } from '../components/ConfirmModal'
import type { Achievement } from '../../data/site'

export const CertificationsEditor: React.FC = () => {
  const { draftContent, saveDraft, setActiveTab } = useCmsData()
  const { showToast } = useToast()

  const [items, setItems] = useState<Achievement[]>([...draftContent.certifications])
  const [editingIdx, setEditingIdx] = useState<number | null>(null)
  const [deleteConfirmIdx, setDeleteConfirmIdx] = useState<number | null>(null)

  const [editItem, setEditItem] = useState<Achievement>({
    title: '',
    issuer: '',
    type: 'Certification Track',
    description: '',
    verifiedStatus: 'Verified Competency',
    date: 'Verified Credential',
    credentialIdPlaceholder: '',
  })

  const handleOpenEdit = (idx: number) => {
    setEditingIdx(idx)
    setEditItem({ ...items[idx] })
  }

  const handleOpenCreate = () => {
    setEditingIdx(-1)
    setEditItem({
      title: 'Jetking Certified Hardware & Networking Engineer + Cloud V2',
      issuer: 'Jetking Infotrain',
      type: 'Certification Track',
      description: 'Comprehensive enterprise training in computer hardware, networking protocols, cloud fundamentals, and system troubleshooting.',
      verifiedStatus: 'Verified Competency',
      date: 'Verified Credential',
      credentialIdPlaceholder: 'JETKING-CHNE-CLOUD-V2',
    })
  }

  const handleSaveModal = (e: React.FormEvent) => {
    e.preventDefault()
    let nextItems: Achievement[]
    if (editingIdx === -1) {
      nextItems = [editItem, ...items]
      showToast('success', 'Certification Added', `Added ${editItem.title}`)
    } else if (editingIdx !== null) {
      nextItems = [...items]
      nextItems[editingIdx] = editItem
      showToast('success', 'Certification Updated', `Updated ${editItem.title}`)
    } else {
      return
    }

    setItems(nextItems)
    saveDraft('certifications', nextItems)
    setEditingIdx(null)
  }

  const handleDeleteConfirm = () => {
    if (deleteConfirmIdx === null) return
    const removed = items[deleteConfirmIdx]
    const nextItems = items.filter((_, i) => i !== deleteConfirmIdx)
    setItems(nextItems)
    saveDraft('certifications', nextItems)
    setDeleteConfirmIdx(null)
    showToast('info', 'Certification Removed', `Removed ${removed.title}`)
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
            <Award className="w-5 h-5 text-cyan-400" />
            <span>Certifications & Verified Credentials</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Manage industry certifications, credential IDs, issuing bodies, and verification statuses.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 transition-all flex items-center gap-1.5 shadow-lg shadow-cyan-500/20"
        >
          <Plus className="w-4 h-4" />
          <span>Add Certification</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {items.map((item, idx) => (
          <div
            key={idx}
            className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 transition-all flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-400 block">
                    {item.type}
                  </span>
                  <h3 className="text-sm font-bold text-white">{item.title}</h3>
                  <span className="text-xs font-semibold text-slate-300 block">{item.issuer}</span>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(idx)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                    title="Edit"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteConfirmIdx(idx)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed">{item.description}</p>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 text-emerald-400 font-medium text-[11px]">
                <ShieldCheck className="w-3.5 h-3.5" />
                {item.verifiedStatus}
              </span>

              {item.credentialIdPlaceholder && (
                <span className="font-mono text-[10px] text-slate-400 bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
                  ID: {item.credentialIdPlaceholder}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Edit / Create Modal */}
      {editingIdx !== null && (
        <div className="fixed inset-0 z-[9990] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-6 shadow-2xl">
            <h3 className="text-base font-bold text-white mb-4">
              {editingIdx === -1 ? 'Add Certification Credential' : 'Edit Certification Credential'}
            </h3>

            <form onSubmit={handleSaveModal} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Certification Title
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
                    Issuer / Institute
                  </label>
                  <input
                    type="text"
                    value={editItem.issuer}
                    onChange={(e) => setEditItem({ ...editItem, issuer: e.target.value })}
                    required
                    className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Credential Type
                  </label>
                  <select
                    value={editItem.type}
                    onChange={(e) =>
                      setEditItem({
                        ...editItem,
                        type: e.target.value as Achievement['type'],
                      })
                    }
                    className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                  >
                    <option value="Certification Track">Certification Track</option>
                    <option value="Technical Competency">Technical Competency</option>
                    <option value="Applied Methodology">Applied Methodology</option>
                    <option value="Professional Milestone">Professional Milestone</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Credential ID / Identifier (Optional)
                </label>
                <input
                  type="text"
                  value={editItem.credentialIdPlaceholder || ''}
                  onChange={(e) => setEditItem({ ...editItem, credentialIdPlaceholder: e.target.value })}
                  placeholder="e.g. JETKING-CHNE-CLOUD-V2"
                  className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white font-mono focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Verification Status
                </label>
                <select
                  value={editItem.verifiedStatus}
                  onChange={(e) =>
                    setEditItem({
                      ...editItem,
                      verifiedStatus: e.target.value as Achievement['verifiedStatus'],
                    })
                  }
                  className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                >
                  <option value="Verified Competency">Verified Competency</option>
                  <option value="Awaiting User Credential ID">Awaiting User Credential ID</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Description & Curriculum
                </label>
                <textarea
                  value={editItem.description}
                  onChange={(e) => setEditItem({ ...editItem, description: e.target.value })}
                  rows={3}
                  required
                  className="w-full bg-slate-950/80 border border-slate-700 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-cyan-500 leading-relaxed"
                />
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
                  Save Certification
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmModal
        isOpen={deleteConfirmIdx !== null}
        title="Delete Certification?"
        message={`Are you sure you want to delete ${items[deleteConfirmIdx || 0]?.title}?`}
        confirmText="Confirm Delete"
        isDestructive={true}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteConfirmIdx(null)}
      />
    </div>
  )
}
