import React, { useState } from 'react'
import { Cpu, Plus, Trash2, Edit2, ChevronDown, ChevronRight, ArrowLeft } from 'lucide-react'
import { useCmsData } from '../context/CmsDataContext'
import { useToast } from '../components/Toast'
import { ConfirmModal } from '../components/ConfirmModal'
import type { SkillCategory } from '../../data/site'

type SkillLevel = 'Core Expertise' | 'Proficient' | 'Hands-on Practice' | 'Working Knowledge'

export const SkillsEditor: React.FC = () => {
  const { draftContent, saveDraft, setActiveTab } = useCmsData()
  const { showToast } = useToast()

  const [categories, setCategories] = useState<SkillCategory[]>([...draftContent.skills])
  const [expandedCat, setExpandedCat] = useState<number>(0)

  // Skill Add/Edit State
  const [skillModal, setSkillModal] = useState<{
    catIdx: number
    skillIdx: number // -1 for new
    name: string
    level: SkillLevel
    detail: string
  } | null>(null)

  // Category Add/Edit State
  const [catModal, setCatModal] = useState<{
    catIdx: number // -1 for new
    title: string
    description: string
    iconName: string
  } | null>(null)

  // Confirm delete modal
  const [deleteConfirm, setDeleteConfirm] = useState<{
    type: 'cat' | 'skill'
    catIdx: number
    skillIdx?: number
    title: string
  } | null>(null)

  const handleSaveSkill = (e: React.FormEvent) => {
    e.preventDefault()
    if (!skillModal) return

    const { catIdx, skillIdx, name, level, detail } = skillModal
    const nextCategories = [...categories]
    const targetCat = { ...nextCategories[catIdx] }
    const updatedSkills = [...targetCat.skills]

    if (skillIdx === -1) {
      updatedSkills.push({ name, level, detail })
      showToast('success', 'Skill Added', `Added ${name} to ${targetCat.title}`)
    } else {
      updatedSkills[skillIdx] = { name, level, detail }
      showToast('success', 'Skill Updated', `Updated ${name}`)
    }

    targetCat.skills = updatedSkills
    nextCategories[catIdx] = targetCat
    setCategories(nextCategories)
    saveDraft('skills', nextCategories)
    setSkillModal(null)
  }

  const handleSaveCategory = (e: React.FormEvent) => {
    e.preventDefault()
    if (!catModal) return

    const { catIdx, title, description, iconName } = catModal
    const nextCategories = [...categories]

    if (catIdx === -1) {
      nextCategories.push({ title, description, iconName: iconName || 'Cpu', skills: [] })
      showToast('success', 'Category Created', `Created ${title}`)
    } else {
      nextCategories[catIdx] = {
        ...nextCategories[catIdx],
        title,
        description,
        iconName: iconName || nextCategories[catIdx].iconName,
      }
      showToast('success', 'Category Updated', `Updated ${title}`)
    }

    setCategories(nextCategories)
    saveDraft('skills', nextCategories)
    setCatModal(null)
  }

  const handleDeleteConfirm = () => {
    if (!deleteConfirm) return
    const { type, catIdx, skillIdx } = deleteConfirm
    const nextCategories = [...categories]

    if (type === 'cat') {
      const removed = nextCategories.splice(catIdx, 1)
      showToast('info', 'Category Removed', `Removed ${removed[0]?.title}`)
    } else if (type === 'skill' && skillIdx !== undefined) {
      nextCategories[catIdx].skills.splice(skillIdx, 1)
      showToast('info', 'Skill Removed', 'Removed skill competency.')
    }

    setCategories(nextCategories)
    saveDraft('skills', nextCategories)
    setDeleteConfirm(null)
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
            <Cpu className="w-5 h-5 text-cyan-400" />
            <span>Technical Skills & Competency Matrix</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Manage enterprise skill categories, individual competencies, and proficiency tiers.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCatModal({ catIdx: -1, title: '', description: '', iconName: 'Cpu' })}
          className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 transition-all flex items-center gap-1.5 shadow-lg shadow-cyan-500/20"
        >
          <Plus className="w-4 h-4" />
          <span>New Category</span>
        </button>
      </div>

      {/* Categories Accordion */}
      <div className="space-y-4">
        {categories.map((cat, cIdx) => {
          const isExpanded = expandedCat === cIdx

          return (
            <div
              key={cIdx}
              className="rounded-2xl bg-slate-900/80 border border-slate-800 overflow-hidden transition-all"
            >
              {/* Category Header */}
              <div
                className="p-5 flex items-center justify-between cursor-pointer hover:bg-slate-800/40 transition-colors"
                onClick={() => setExpandedCat(isExpanded ? -1 : cIdx)}
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-slate-800 text-cyan-400">
                    {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <span>{cat.title}</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] bg-slate-800 text-slate-400 border border-slate-700">
                        {cat.skills.length} Skills
                      </span>
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">{cat.description}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    onClick={() =>
                      setSkillModal({
                        catIdx: cIdx,
                        skillIdx: -1,
                        name: '',
                        level: 'Core Expertise',
                        detail: '',
                      })
                    }
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold text-cyan-400 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 transition-all flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Skill</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setCatModal({
                        catIdx: cIdx,
                        title: cat.title,
                        description: cat.description,
                        iconName: cat.iconName,
                      })
                    }
                    className="p-2 text-slate-400 hover:text-white rounded-lg"
                    title="Edit Category Details"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDeleteConfirm({
                        type: 'cat',
                        catIdx: cIdx,
                        title: cat.title,
                      })
                    }
                    className="p-2 text-slate-400 hover:text-rose-400 rounded-lg"
                    title="Delete Category"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Category Skills Table */}
              {isExpanded && (
                <div className="p-5 pt-0 border-t border-slate-800/80">
                  {cat.skills.length === 0 ? (
                    <p className="text-xs text-slate-500 italic py-4 text-center">
                      No skills in this category yet. Click &quot;Add Skill&quot; above to create one.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4">
                      {cat.skills.map((skill, sIdx) => (
                        <div
                          key={sIdx}
                          className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-start justify-between gap-3 group hover:border-slate-700 transition-all"
                        >
                          <div className="space-y-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-white truncate">{skill.name}</span>
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-medium border ${
                                  skill.level === 'Core Expertise'
                                    ? 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30'
                                    : skill.level === 'Proficient'
                                    ? 'bg-blue-500/10 text-blue-300 border-blue-500/30'
                                    : 'bg-slate-800 text-slate-300 border-slate-700'
                                }`}
                              >
                                {skill.level}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-400 leading-snug">{skill.detail}</p>
                          </div>

                          <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                setSkillModal({
                                  catIdx: cIdx,
                                  skillIdx: sIdx,
                                  name: skill.name,
                                  level: skill.level,
                                  detail: skill.detail,
                                })
                              }
                              className="p-1 text-slate-400 hover:text-white"
                              title="Edit"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setDeleteConfirm({
                                  type: 'skill',
                                  catIdx: cIdx,
                                  skillIdx: sIdx,
                                  title: skill.name,
                                })
                              }
                              className="p-1 text-slate-400 hover:text-rose-400"
                              title="Delete"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Skill Modal */}
      {skillModal && (
        <div className="fixed inset-0 z-[9990] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <h3 className="text-base font-bold text-white mb-4">
              {skillModal.skillIdx === -1 ? 'Add Skill Competency' : 'Edit Skill Competency'}
            </h3>
            <form onSubmit={handleSaveSkill} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Skill Name
                </label>
                <input
                  type="text"
                  value={skillModal.name}
                  onChange={(e) => setSkillModal({ ...skillModal, name: e.target.value })}
                  placeholder="e.g. Active Directory, Exchange Online, GPO"
                  required
                  className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Proficiency Tier
                </label>
                <select
                  value={skillModal.level}
                  onChange={(e) => setSkillModal({ ...skillModal, level: e.target.value as SkillLevel })}
                  className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                >
                  <option value="Core Expertise">Core Expertise</option>
                  <option value="Proficient">Proficient</option>
                  <option value="Hands-on Practice">Hands-on Practice</option>
                  <option value="Working Knowledge">Working Knowledge</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Technical Detail & Context
                </label>
                <textarea
                  value={skillModal.detail}
                  onChange={(e) => setSkillModal({ ...skillModal, detail: e.target.value })}
                  placeholder="e.g. User provisioning, OU architecture, GPO baseline enforcement, and access delegation."
                  rows={3}
                  required
                  className="w-full bg-slate-950/80 border border-slate-700 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setSkillModal(null)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-semibold text-white bg-cyan-600 hover:bg-cyan-500"
                >
                  Save Skill
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Category Modal */}
      {catModal && (
        <div className="fixed inset-0 z-[9990] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <h3 className="text-base font-bold text-white mb-4">
              {catModal.catIdx === -1 ? 'Create Skill Category' : 'Edit Skill Category'}
            </h3>
            <form onSubmit={handleSaveCategory} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Category Title
                </label>
                <input
                  type="text"
                  value={catModal.title}
                  onChange={(e) => setCatModal({ ...catModal, title: e.target.value })}
                  placeholder="e.g. Active Directory & Identity Management"
                  required
                  className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Description
                </label>
                <textarea
                  value={catModal.description}
                  onChange={(e) => setCatModal({ ...catModal, description: e.target.value })}
                  placeholder="Brief description of this technology ecosystem domain."
                  rows={2}
                  required
                  className="w-full bg-slate-950/80 border border-slate-700 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setCatModal(null)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-semibold text-white bg-cyan-600 hover:bg-cyan-500"
                >
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirm Delete Modal */}
      <ConfirmModal
        isOpen={deleteConfirm !== null}
        title={deleteConfirm?.type === 'cat' ? 'Delete Skill Category?' : 'Delete Skill?'}
        message={`Are you sure you want to delete "${deleteConfirm?.title}"? This will be saved to your draft.`}
        confirmText="Confirm Delete"
        isDestructive={true}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteConfirm(null)}
      />
    </div>
  )
}
