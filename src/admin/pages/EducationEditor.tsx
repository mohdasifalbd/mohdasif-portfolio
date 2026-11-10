import React, { useState } from 'react'
import { GraduationCap, Plus, Trash2, Edit2, ArrowLeft } from 'lucide-react'
import { useCmsData } from '../context/CmsDataContext'
import { useToast } from '../components/Toast'
import { ConfirmModal } from '../components/ConfirmModal'
import type { CmsEducationItem } from '../types'

export const EducationEditor: React.FC = () => {
  const { draftContent, saveDraft, setActiveTab } = useCmsData()
  const { showToast } = useToast()

  const [items, setItems] = useState<CmsEducationItem[]>([...draftContent.education])
  const [editingIdx, setEditingIdx] = useState<number | null>(null)
  const [deleteConfirmIdx, setDeleteConfirmIdx] = useState<number | null>(null)

  const [editItem, setEditItem] = useState<CmsEducationItem>({
    id: '',
    degree: '',
    field: '',
    institution: '',
    details: '',
    year: '',
  })

  const handleOpenEdit = (idx: number) => {
    setEditingIdx(idx)
    setEditItem({ ...items[idx] })
  }

  const handleOpenCreate = () => {
    setEditingIdx(-1)
    setEditItem({
      id: `edu-${Date.now()}`,
      degree: 'Degree / Certificate',
      field: 'Field of Study',
      institution: 'University / Board',
      details: 'Academic focus and coursework summary.',
      year: 'Completed',
    })
  }

  const handleSaveModal = (e: React.FormEvent) => {
    e.preventDefault()
    let nextItems: CmsEducationItem[]
    if (editingIdx === -1) {
      nextItems = [...items, editItem]
      showToast('success', 'Education Added', `Added ${editItem.degree}`)
    } else if (editingIdx !== null) {
      nextItems = [...items]
      nextItems[editingIdx] = editItem
      showToast('success', 'Education Updated', `Updated ${editItem.degree}`)
    } else {
      return
    }

    setItems(nextItems)
    saveDraft('education', nextItems)
    setEditingIdx(null)
  }

  const handleDeleteConfirm = () => {
    if (deleteConfirmIdx === null) return
    const removed = items[deleteConfirmIdx]
    const nextItems = items.filter((_, i) => i !== deleteConfirmIdx)
    setItems(nextItems)
    saveDraft('education', nextItems)
    setDeleteConfirmIdx(null)
    showToast('info', 'Education Removed', `Removed ${removed.degree}`)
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
            <GraduationCap className="w-5 h-5 text-cyan-400" />
            <span>Education & Academic Credentials</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Manage degrees, higher secondary schooling, and university programs.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 transition-all flex items-center gap-1.5 shadow-lg shadow-cyan-500/20"
        >
          <Plus className="w-4 h-4" />
          <span>Add Education</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {items.map((item, idx) => (
          <div
            key={item.id || idx}
            className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 transition-all flex flex-col justify-between"
          >
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-white">{item.degree}</h3>
                  <span className="text-xs font-semibold text-cyan-400 block">{item.field}</span>
                  <span className="text-xs text-slate-400 block">{item.institution}</span>
                </div>

                <div className="flex items-center gap-1">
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

              <p className="text-xs text-slate-400 leading-relaxed pt-1">{item.details}</p>
            </div>

            {item.year && (
              <div className="mt-4 pt-3 border-t border-slate-800/80 text-[11px] font-mono text-slate-500">
                Status: {item.year}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Edit / Create Modal */}
      {editingIdx !== null && (
        <div className="fixed inset-0 z-[9990] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <h3 className="text-base font-bold text-white mb-4">
              {editingIdx === -1 ? 'Add Education' : 'Edit Education'}
            </h3>

            <form onSubmit={handleSaveModal} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Degree / Qualification
                </label>
                <input
                  type="text"
                  value={editItem.degree}
                  onChange={(e) => setEditItem({ ...editItem, degree: e.target.value })}
                  placeholder="e.g. Bachelor of Arts (B.A.)"
                  required
                  className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Field of Study
                </label>
                <input
                  type="text"
                  value={editItem.field}
                  onChange={(e) => setEditItem({ ...editItem, field: e.target.value })}
                  placeholder="e.g. Hindi & English"
                  required
                  className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Institution / Board
                </label>
                <input
                  type="text"
                  value={editItem.institution}
                  onChange={(e) => setEditItem({ ...editItem, institution: e.target.value })}
                  placeholder="e.g. University Graduate Degree or U.P. Board"
                  required
                  className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Program Details & Summary
                </label>
                <textarea
                  value={editItem.details}
                  onChange={(e) => setEditItem({ ...editItem, details: e.target.value })}
                  rows={3}
                  required
                  className="w-full bg-slate-950/80 border border-slate-700 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-cyan-500"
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
                  Save Education
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      <ConfirmModal
        isOpen={deleteConfirmIdx !== null}
        title="Delete Education Item?"
        message={`Are you sure you want to delete ${items[deleteConfirmIdx || 0]?.degree}?`}
        confirmText="Confirm Delete"
        isDestructive={true}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteConfirmIdx(null)}
      />
    </div>
  )
}
