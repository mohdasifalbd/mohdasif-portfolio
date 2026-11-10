import React, { useState } from 'react'
import { Mail, Save, RotateCcw, Linkedin, MapPin, ArrowLeft, Rocket } from 'lucide-react'
import { useCmsData } from '../context/CmsDataContext'
import { useToast } from '../components/Toast'
import type { CmsContactData } from '../types'

export const ContactEditor: React.FC = () => {
  const { draftContent, saveDraft, publishSelective, setActiveTab } = useCmsData()
  const { showToast } = useToast()

  const [formData, setFormData] = useState<CmsContactData>({
    ...draftContent.contact,
  })

  const handleChange = (field: keyof CmsContactData, val: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: val,
    }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    saveDraft('contact', formData)
    showToast('success', 'Contact Details Saved', 'Changes stored in draft state.')
  }

  const handlePublishNow = async () => {
    saveDraft('contact', formData)
    const contactFieldIds = [
      'contact.email',
      'contact.linkedinUrl',
      'contact.location',
      'contact.availabilityNote',
    ]
    try {
      await publishSelective(contactFieldIds, 'Published Contact channels live')
      showToast('success', 'Contact Details Published Live!', 'Your contact information is now live.')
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
            <Mail className="w-5 h-5 text-cyan-400" />
            <span>Contact Channels & Location Details</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Manage professional outreach channels, verified LinkedIn profile URL, and location.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setFormData({ ...draftContent.contact })}
          className="px-3 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800 transition-colors flex items-center gap-1.5 self-start sm:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 rounded-2xl bg-slate-900/80 border border-slate-800">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-cyan-400" />
              <span>Direct Professional Email</span>
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => handleChange('email', e.target.value)}
              required
              className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-cyan-400" />
              <span>Geographic Location</span>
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
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Linkedin className="w-3.5 h-3.5 text-blue-400" />
              <span>LinkedIn Profile URL</span>
            </label>
            <input
              type="url"
              value={formData.linkedinUrl}
              onChange={(e) => handleChange('linkedinUrl', e.target.value)}
              required
              className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all font-mono text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Linkedin className="w-3.5 h-3.5 text-blue-400" />
              <span>LinkedIn Display Label</span>
            </label>
            <input
              type="text"
              value={formData.linkedinDisplay}
              onChange={(e) => handleChange('linkedinDisplay', e.target.value)}
              required
              className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
            />
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Availability & Response Note
            </label>
            <textarea
              value={formData.availabilityNote}
              onChange={(e) => handleChange('availabilityNote', e.target.value)}
              rows={3}
              required
              className="w-full bg-slate-950/80 border border-slate-700 rounded-xl p-3.5 text-sm text-white focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all leading-relaxed"
            />
            <p className="text-[11px] text-slate-500 mt-1">
              Displayed on the /contact page and within the executive contact channel cards.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-slate-800">
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl text-xs font-semibold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-all flex items-center gap-2"
          >
            <Save className="w-4 h-4 text-cyan-400" />
            <span>Save Contact Draft</span>
          </button>

          <button
            type="button"
            onClick={handlePublishNow}
            className="px-6 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 shadow-lg shadow-cyan-500/20 transition-all flex items-center gap-2 cursor-pointer"
          >
            <Rocket className="w-4 h-4" />
            <span>Publish Contact Details Live</span>
          </button>
        </div>
      </form>
    </div>
  )
}
