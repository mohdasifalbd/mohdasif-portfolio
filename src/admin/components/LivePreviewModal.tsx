import React, { useState } from 'react'
import { X, ExternalLink, Monitor, Tablet, Smartphone, Sparkles, CheckCircle2 } from 'lucide-react'
import { useCmsData } from '../context/CmsDataContext'

export const LivePreviewModal: React.FC = () => {
  const { isPreviewOpen, setIsPreviewOpen, previewMode, setPreviewMode, hasDraftChanges } = useCmsData()
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop')

  if (!isPreviewOpen) return null

  const getViewportWidth = () => {
    switch (viewport) {
      case 'mobile':
        return 'max-w-[420px]'
      case 'tablet':
        return 'max-w-[768px]'
      default:
        return 'w-full'
    }
  }

  return (
    <div className="fixed inset-0 z-[9980] flex flex-col bg-slate-950/95 backdrop-blur-xl animate-in fade-in">
      {/* Top Preview Control Header */}
      <div className="h-16 px-6 bg-slate-900 border-b border-slate-800 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-cyan-400" />
            <span className="font-bold text-white text-base">Live Portfolio Preview</span>
          </div>

          {/* Mode Pill Toggle */}
          <div className="flex items-center bg-slate-950 rounded-xl p-1 border border-slate-800">
            <button
              onClick={() => setPreviewMode('draft')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                previewMode === 'draft'
                  ? 'bg-cyan-500 text-slate-950 shadow-md font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <span>Draft Preview</span>
              {hasDraftChanges && <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />}
            </button>
            <button
              onClick={() => setPreviewMode('published')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                previewMode === 'published'
                  ? 'bg-blue-600 text-white shadow-md font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Published Live</span>
            </button>
          </div>
        </div>

        {/* Viewport Resizer Controls */}
        <div className="hidden md:flex items-center bg-slate-950 rounded-xl p-1 border border-slate-800 gap-1">
          <button
            onClick={() => setViewport('desktop')}
            className={`p-2 rounded-lg transition-all ${
              viewport === 'desktop' ? 'bg-slate-800 text-cyan-400' : 'text-slate-400 hover:text-white'
            }`}
            title="Desktop View (100%)"
          >
            <Monitor className="w-4 h-4" />
          </button>
          <button
            onClick={() => setViewport('tablet')}
            className={`p-2 rounded-lg transition-all ${
              viewport === 'tablet' ? 'bg-slate-800 text-cyan-400' : 'text-slate-400 hover:text-white'
            }`}
            title="Tablet View (768px)"
          >
            <Tablet className="w-4 h-4" />
          </button>
          <button
            onClick={() => setViewport('mobile')}
            className={`p-2 rounded-lg transition-all ${
              viewport === 'mobile' ? 'bg-slate-800 text-cyan-400' : 'text-slate-400 hover:text-white'
            }`}
            title="Mobile View (420px)"
          >
            <Smartphone className="w-4 h-4" />
          </button>
        </div>

        {/* Right Action Icons */}
        <div className="flex items-center gap-3">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-slate-300 hover:text-white bg-slate-800/80 hover:bg-slate-800 transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Open Public Site</span>
          </a>
          <button
            onClick={() => setIsPreviewOpen(false)}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors"
            aria-label="Close preview"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Preview Frame Container */}
      <div className="flex-1 p-4 md:p-6 overflow-hidden flex items-center justify-center bg-slate-950">
        <div
          className={`${getViewportWidth()} h-full transition-all duration-300 rounded-2xl overflow-hidden shadow-2xl border border-slate-800 bg-slate-900 relative`}
        >
          <iframe
            src={`/?previewMode=${previewMode}`}
            title="Live Portfolio Preview"
            className="w-full h-full border-0 bg-slate-950"
          />
        </div>
      </div>
    </div>
  )
}
