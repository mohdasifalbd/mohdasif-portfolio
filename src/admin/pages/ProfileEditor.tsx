import React, { useState } from 'react'
import { Save, User, RotateCcw, ArrowLeft, Rocket } from 'lucide-react'
import { useCmsData } from '../context/CmsDataContext'
import { useToast } from '../components/Toast'
import type { CmsProfileData } from '../types'

export const ProfileEditor: React.FC = () => {
  const { draftContent, saveDraft, publishSelective, setIsPreviewOpen, setActiveTab } = useCmsData()
  const { showToast } = useToast()

  const [formData, setFormData] = useState<CmsProfileData>({
    ...draftContent.profile,
  })

  const handleChange = (field: keyof CmsProfileData, value: string | boolean) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    saveDraft('profile', formData)
    showToast('success', 'Profile Draft Saved', 'Changes stored in draft state. Click Publish when ready to make live.')
  }

  const handleReset = () => {
    setFormData({ ...draftContent.profile })
    showToast('info', 'Form Reset', 'Reverted unsaved edits back to previous draft state.')
  }

  const handlePublishNow = async () => {
    saveDraft('profile', formData)
    const profileFieldIds = [
      'profile.brand',
      'profile.monogram',
      'profile.role',
      'profile.tagline',
      'profile.experienceYears',
      'profile.bioSummary',
      'profile.location',
      'profile.statusPillText',
    ]
    try {
      await publishSelective(profileFieldIds, 'Published Profile & Brand fields live')
      showToast('success', 'Profile Published Live!', 'Your profile & identity updates are now live on the public site.')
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
            <User className="w-5 h-5 text-cyan-400" />
            <span>Profile & Brand Identity</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Configure executive designation, monogram branding, experience duration, and core hero bio.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="px-3 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800 transition-colors flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
          <button
            type="button"
            onClick={() => setIsPreviewOpen(true)}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 transition-colors"
          >
            Preview
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 rounded-2xl bg-slate-900/80 border border-slate-800">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Full Brand Name
            </label>
            <input
              type="text"
              value={formData.brand}
              onChange={(e) => handleChange('brand', e.target.value)}
              required
              className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Monogram Mark (2-3 Chars)
            </label>
            <input
              type="text"
              value={formData.monogram}
              onChange={(e) => handleChange('monogram', e.target.value)}
              maxLength={4}
              required
              className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Professional Role & Designation
            </label>
            <input
              type="text"
              value={formData.role}
              onChange={(e) => handleChange('role', e.target.value)}
              required
              className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Years of Experience Tag
            </label>
            <input
              type="text"
              value={formData.experienceYears}
              onChange={(e) => handleChange('experienceYears', e.target.value)}
              required
              placeholder="e.g. 5+"
              className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Geographic Location
            </label>
            <input
              type="text"
              value={formData.location}
              onChange={(e) => handleChange('location', e.target.value)}
              required
              className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Hero Tagline
            </label>
            <input
              type="text"
              value={formData.tagline}
              onChange={(e) => handleChange('tagline', e.target.value)}
              required
              className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
            />
          </div>
        </div>

        {/* Bio Summary */}
        <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Executive Bio & Professional Summary
            </label>
            <textarea
              value={formData.bioSummary}
              onChange={(e) => handleChange('bioSummary', e.target.value)}
              rows={4}
              required
              className="w-full bg-slate-950/80 border border-slate-700 rounded-xl p-3.5 text-sm text-white focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all leading-relaxed"
            />
            <p className="text-[11px] text-slate-500 mt-1.5">
              Reflected on the homepage hero, about overview, and print resume header.
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Footer Verification Notice
            </label>
            <input
              type="text"
              value={formData.verificationNotice}
              onChange={(e) => handleChange('verificationNotice', e.target.value)}
              required
              className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
            />
          </div>
        </div>

        {/* Availability Status Pill */}
        <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex-1">
            <span className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
              Hero Availability Status Pill
            </span>
            <input
              type="text"
              value={formData.statusPillText}
              onChange={(e) => handleChange('statusPillText', e.target.value)}
              className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
            />
          </div>
          <div className="flex items-center gap-3">
            <label className="text-xs text-slate-300 font-medium">Display Glowing Pill:</label>
            <input
              type="checkbox"
              checked={formData.statusPillActive}
              onChange={(e) => handleChange('statusPillActive', e.target.checked)}
              className="w-5 h-5 rounded border-slate-700 text-cyan-500 focus:ring-cyan-500 bg-slate-950"
            />
          </div>
        </div>

        {/* Action Bar */}
        <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-slate-800">
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl text-xs font-semibold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-all flex items-center gap-2"
          >
            <Save className="w-4 h-4 text-cyan-400" />
            <span>Save Profile Draft</span>
          </button>

          <button
            type="button"
            onClick={handlePublishNow}
            className="px-6 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 shadow-lg shadow-cyan-500/20 transition-all flex items-center gap-2 cursor-pointer"
          >
            <Rocket className="w-4 h-4" />
            <span>Publish Profile Section Live</span>
          </button>
        </div>
      </form>
    </div>
  )
}
