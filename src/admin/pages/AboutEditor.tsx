import React, { useState } from 'react'
import { Info, Plus, Trash2, Save, RotateCcw, ArrowLeft, Rocket } from 'lucide-react'
import { useCmsData } from '../context/CmsDataContext'
import { useToast } from '../components/Toast'
import type { CmsAboutData } from '../types'

export const AboutEditor: React.FC = () => {
  const { draftContent, saveDraft, publishSelective, setActiveTab } = useCmsData()
  const { showToast } = useToast()

  const [formData, setFormData] = useState<CmsAboutData>({
    ...draftContent.about,
    careerNarrative: [...draftContent.about.careerNarrative],
    strengths: [...draftContent.about.strengths],
    languages: [...draftContent.about.languages],
    focusAreas: draftContent.about.focusAreas.map((f) => ({ ...f })),
  })

  // Narrative Paragraph handlers
  const handleAddParagraph = () => {
    setFormData((prev) => ({
      ...prev,
      careerNarrative: [...prev.careerNarrative, ''],
    }))
  }

  const handleUpdateParagraph = (idx: number, val: string) => {
    setFormData((prev) => {
      const updated = [...prev.careerNarrative]
      updated[idx] = val
      return { ...prev, careerNarrative: updated }
    })
  }

  const handleRemoveParagraph = (idx: number) => {
    setFormData((prev) => ({
      ...prev,
      careerNarrative: prev.careerNarrative.filter((_, i) => i !== idx),
    }))
  }

  // Strengths handlers
  const handleAddStrength = () => {
    setFormData((prev) => ({
      ...prev,
      strengths: [...prev.strengths, ''],
    }))
  }

  const handleUpdateStrength = (idx: number, val: string) => {
    setFormData((prev) => {
      const updated = [...prev.strengths]
      updated[idx] = val
      return { ...prev, strengths: updated }
    })
  }

  const handleRemoveStrength = (idx: number) => {
    setFormData((prev) => ({
      ...prev,
      strengths: prev.strengths.filter((_, i) => i !== idx),
    }))
  }

  // Language handlers
  const handleAddLanguage = () => {
    setFormData((prev) => ({
      ...prev,
      languages: [...prev.languages, ''],
    }))
  }

  const handleUpdateLanguage = (idx: number, val: string) => {
    setFormData((prev) => {
      const updated = [...prev.languages]
      updated[idx] = val
      return { ...prev, languages: updated }
    })
  }

  const handleRemoveLanguage = (idx: number) => {
    setFormData((prev) => ({
      ...prev,
      languages: prev.languages.filter((_, i) => i !== idx),
    }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    saveDraft('about', formData)
    showToast('success', 'About Section Saved', 'Draft changes stored in working copy.')
  }

  const handlePublishNow = async () => {
    saveDraft('about', formData)
    const aboutFieldIds = [
      'about.summary',
      'about.careerNarrative',
      'about.strengths',
      'about.languages',
      'about.focusAreas',
    ]
    try {
      await publishSelective(aboutFieldIds, 'Published About Us & narrative fields live')
      showToast('success', 'About Section Published Live!', 'Your biography narrative and core strengths are now live.')
    } catch (err: unknown) {
      showToast('error', 'Publish Failed', err instanceof Error ? err.message : 'Publish failed')
    }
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
            <Info className="w-5 h-5 text-cyan-400" />
            <span>About Section & Professional Strengths</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Manage narrative biography, bulleted enterprise strengths, spoken languages, and core focus areas.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setFormData({ ...draftContent.about })}
          className="px-3 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800 transition-colors flex items-center gap-1.5 self-start sm:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Summary Card */}
        <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800">
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
            High-Level Professional Summary
          </label>
          <textarea
            value={formData.summary}
            onChange={(e) => setFormData((prev) => ({ ...prev, summary: e.target.value }))}
            rows={3}
            required
            className="w-full bg-slate-950/80 border border-slate-700 rounded-xl p-3.5 text-sm text-white focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all leading-relaxed"
          />
        </div>

        {/* Narrative Paragraphs */}
        <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white">Career Narrative Paragraphs</h3>
              <p className="text-xs text-slate-400">Detailed biography blocks displayed on the /about page.</p>
            </div>
            <button
              type="button"
              onClick={handleAddParagraph}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold text-cyan-400 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 transition-all flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Paragraph</span>
            </button>
          </div>

          <div className="space-y-3">
            {formData.careerNarrative.map((para, idx) => (
              <div key={idx} className="flex items-start gap-2">
                <textarea
                  value={para}
                  onChange={(e) => handleUpdateParagraph(idx, e.target.value)}
                  rows={2}
                  placeholder={`Paragraph ${idx + 1}`}
                  className="flex-1 bg-slate-950/80 border border-slate-700 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-cyan-500"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveParagraph(idx)}
                  className="p-2 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-colors mt-1"
                  title="Remove paragraph"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Core Strengths & Languages */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Core Strengths */}
          <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white">Core Strengths</h3>
                <p className="text-xs text-slate-400">Key competencies from resume.</p>
              </div>
              <button
                type="button"
                onClick={handleAddStrength}
                className="p-1.5 rounded-lg text-cyan-400 hover:bg-cyan-500/10"
                title="Add Strength"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              {formData.strengths.map((str, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={str}
                    onChange={(e) => handleUpdateStrength(idx, e.target.value)}
                    className="flex-1 bg-slate-950/80 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveStrength(idx)}
                    className="p-1.5 text-slate-500 hover:text-rose-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Languages */}
          <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white">Languages</h3>
                <p className="text-xs text-slate-400">Spoken and written languages.</p>
              </div>
              <button
                type="button"
                onClick={handleAddLanguage}
                className="p-1.5 rounded-lg text-cyan-400 hover:bg-cyan-500/10"
                title="Add Language"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              {formData.languages.map((lang, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={lang}
                    onChange={(e) => handleUpdateLanguage(idx, e.target.value)}
                    className="flex-1 bg-slate-950/80 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveLanguage(idx)}
                    className="p-1.5 text-slate-500 hover:text-rose-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Action Bar */}
        <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-slate-800">
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl text-xs font-semibold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-all flex items-center gap-2"
          >
            <Save className="w-4 h-4 text-cyan-400" />
            <span>Save About Draft</span>
          </button>

          <button
            type="button"
            onClick={handlePublishNow}
            className="px-6 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 shadow-lg shadow-cyan-500/20 transition-all flex items-center gap-2 cursor-pointer"
          >
            <Rocket className="w-4 h-4" />
            <span>Publish About Section Live</span>
          </button>
        </div>
      </form>
    </div>
  )
}
