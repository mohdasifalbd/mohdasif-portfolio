import React, { useState, useRef } from 'react'
import { FileText, Upload, Download, CheckCircle2, RefreshCw, Eye, ArrowLeft } from 'lucide-react'
import { useCmsData } from '../context/CmsDataContext'
import { useToast } from '../components/Toast'
import type { CmsResumeMetadata } from '../types'

export const ResumeEditor: React.FC = () => {
  const { draftContent, saveDraft, uploadResume, setActiveTab } = useCmsData()
  const { showToast } = useToast()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [resumeMeta, setResumeMeta] = useState<CmsResumeMetadata>({
    ...draftContent.resume,
  })
  const [isUploading, setIsUploading] = useState(false)
  const [dragActive, setDragActive] = useState(false)

  const handleFile = async (file: File) => {
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      showToast('error', 'Invalid File Type', 'Only PDF files (.pdf) are permitted for resume documents.')
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      showToast('error', 'File Too Large', 'Maximum resume file size is 10 MB.')
      return
    }

    try {
      setIsUploading(true)
      const newMeta = await uploadResume(file)
      setResumeMeta(newMeta)
      showToast('success', 'Resume PDF Uploaded', `${file.name} successfully staged in draft.`)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Upload failed'
      showToast('error', 'Upload Error', msg)
    } finally {
      setIsUploading(false)
    }
  }

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0])
    }
  }

  const handleMetaChange = (field: keyof CmsResumeMetadata, val: string) => {
    const updated = { ...resumeMeta, [field]: val }
    setResumeMeta(updated)
    saveDraft('resume', updated)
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
            <FileText className="w-5 h-5 text-cyan-400" />
            <span>Resume Document & PDF Asset Management</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Upload replacement PDF files, review document metadata, and inspect embedded preview.
          </p>
        </div>

        {resumeMeta.downloadUrl && (
          <a
            href={resumeMeta.downloadUrl}
            download={resumeMeta.filename}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-slate-800 hover:bg-slate-700 transition-colors flex items-center gap-2 self-start sm:self-auto"
          >
            <Download className="w-4 h-4 text-cyan-400" />
            <span>Download Active PDF</span>
          </a>
        )}
      </div>

      {/* Drag & Drop Upload Zone */}
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`p-8 md:p-12 rounded-3xl border-2 border-dashed transition-all flex flex-col items-center justify-center text-center cursor-pointer relative overflow-hidden ${
          dragActive
            ? 'border-cyan-400 bg-cyan-500/10'
            : 'border-slate-700 bg-slate-900/60 hover:border-cyan-500/50 hover:bg-slate-900'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,application/pdf"
          onChange={(e) => {
            if (e.target.files && e.target.files[0]) {
              handleFile(e.target.files[0])
            }
          }}
          className="hidden"
        />

        <div className="w-16 h-16 rounded-2xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center mb-4 border border-cyan-500/20">
          {isUploading ? (
            <RefreshCw className="w-8 h-8 animate-spin" />
          ) : (
            <Upload className="w-8 h-8" />
          )}
        </div>

        <h3 className="text-base font-bold text-white">
          {isUploading ? 'Uploading & Processing Document...' : 'Upload New Resume PDF'}
        </h3>
        <p className="text-xs text-slate-400 mt-1 max-w-sm">
          Drag and drop your official PDF resume file here, or click to browse from your device.
        </p>
        <span className="text-[11px] font-mono text-cyan-400/80 mt-3">
          Accepted Format: PDF only · Maximum Size: 10 MB
        </span>
      </div>

      {/* Metadata & Settings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Document File Details</span>
          </h3>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
              File Name Display
            </label>
            <input
              type="text"
              value={resumeMeta.filename}
              onChange={(e) => handleMetaChange('filename', e.target.value)}
              className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                File Size
              </label>
              <input
                type="text"
                value={resumeMeta.fileSizeFormatted}
                onChange={(e) => handleMetaChange('fileSizeFormatted', e.target.value)}
                className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                Version Tag
              </label>
              <input
                type="text"
                value={resumeMeta.versionTag}
                onChange={(e) => handleMetaChange('versionTag', e.target.value)}
                className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500 font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
              Last Modified Month / Year
            </label>
            <input
              type="text"
              value={resumeMeta.lastModifiedDate}
              onChange={(e) => handleMetaChange('lastModifiedDate', e.target.value)}
              className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
            />
          </div>
        </div>

        {/* Embedded Preview Box */}
        <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col justify-between">
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Eye className="w-4 h-4 text-cyan-400" />
              <span>Public Download Preview</span>
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              When public visitors click &quot;Download Resume&quot; on the website or visit <span className="text-cyan-400 font-mono">/resume</span>, they receive this document.
            </p>

            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FileText className="w-8 h-8 text-rose-400" />
                <div>
                  <span className="text-xs font-bold text-white block truncate max-w-[200px]">
                    {resumeMeta.filename}
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">
                    {resumeMeta.fileSizeFormatted} · {resumeMeta.versionTag}
                  </span>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                Ready for Public
              </span>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-800 text-xs text-slate-500 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Automatic CDN caching & Cloudflare Pages edge delivery configured.</span>
          </div>
        </div>
      </div>
    </div>
  )
}
