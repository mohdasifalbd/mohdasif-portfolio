import React, { useState } from 'react'
import { Globe, Save, RotateCcw, Search, Share2, ShieldCheck, ArrowLeft } from 'lucide-react'
import { useCmsData } from '../context/CmsDataContext'
import { useToast } from '../components/Toast'
import type { CmsSeoData } from '../types'

export const SeoEditor: React.FC = () => {
  const { draftContent, saveDraft, setActiveTab } = useCmsData()
  const { showToast } = useToast()

  const [formData, setFormData] = useState<CmsSeoData>({
    ...draftContent.seo,
  })

  const [keywordsText, setKeywordsText] = useState(draftContent.seo.keywords.join(', '))

  const handleChange = (field: keyof CmsSeoData, val: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: val,
    }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const keywords = keywordsText
      .split(',')
      .map((k) => k.trim())
      .filter(Boolean)

    const updated = {
      ...formData,
      keywords,
    }

    saveDraft('seo', updated)
    showToast('success', 'SEO Settings Saved', 'Metadata configurations updated in draft.')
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
            <Globe className="w-5 h-5 text-cyan-400" />
            <span>Search Engine Optimization & Social Graph</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Configure site title, meta descriptions, search keywords, canonical domains, and Open Graph card previews.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setFormData({ ...draftContent.seo })
            setKeywordsText(draftContent.seo.keywords.join(', '))
          }}
          className="px-3 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800 transition-colors flex items-center gap-1.5 self-start sm:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Core Metadata */}
        <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Search className="w-4 h-4 text-cyan-400" />
            <span>Search Engine Snippet Configuration</span>
          </h3>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
              Default Site Title
            </label>
            <input
              type="text"
              value={formData.siteTitle}
              onChange={(e) => handleChange('siteTitle', e.target.value)}
              required
              className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
              Meta Description (Optimal: 140 - 160 characters)
            </label>
            <textarea
              value={formData.metaDescription}
              onChange={(e) => handleChange('metaDescription', e.target.value)}
              rows={3}
              required
              className="w-full bg-slate-950/80 border border-slate-700 rounded-xl p-3.5 text-sm text-white focus:outline-none focus:border-cyan-500 leading-relaxed"
            />
            <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1">
              <span>Length: {formData.metaDescription.length} characters</span>
              <span className={formData.metaDescription.length > 160 ? 'text-amber-400' : 'text-emerald-400'}>
                {formData.metaDescription.length <= 160 ? 'Optimal Length' : 'Exceeds standard 160 char cut-off'}
              </span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
              Target SEO Keywords (Comma-separated)
            </label>
            <input
              type="text"
              value={keywordsText}
              onChange={(e) => setKeywordsText(e.target.value)}
              placeholder="Mohd Asif, Senior Desktop Support Engineer, L2 Support Pune, Active Directory"
              required
              className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
            />
          </div>
        </div>

        {/* Social Graph & Directives */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Share2 className="w-4 h-4 text-purple-400" />
              <span>Open Graph & Canonical</span>
            </h3>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                Canonical Domain URL
              </label>
              <input
                type="url"
                value={formData.canonicalUrl}
                onChange={(e) => handleChange('canonicalUrl', e.target.value)}
                required
                className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500 font-mono text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                Open Graph Image URL
              </label>
              <input
                type="text"
                value={formData.ogImageUrl}
                onChange={(e) => handleChange('ogImageUrl', e.target.value)}
                required
                className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500 font-mono text-xs"
              />
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Indexing Directives</span>
            </h3>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                Robots Meta Directive
              </label>
              <select
                value={formData.robotsDirective}
                onChange={(e) => handleChange('robotsDirective', e.target.value)}
                className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
              >
                <option value="index, follow, max-image-preview:large">index, follow (Standard Production Indexing)</option>
                <option value="noindex, nofollow">noindex, nofollow (Disallow All Search Engines)</option>
                <option value="noindex, follow">noindex, follow (Index Links Only)</option>
              </select>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-[11px] text-slate-400 leading-relaxed">
              Cloudflare Pages automatically synchronizes <span className="text-cyan-400 font-mono">public/robots.txt</span> and <span className="text-cyan-400 font-mono">public/sitemap.xml</span> at build time.
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-4">
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 shadow-lg shadow-cyan-500/20 transition-all flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            <span>Save SEO Draft</span>
          </button>
        </div>
      </form>
    </div>
  )
}
