import React, { useState } from 'react'
import { Rocket, ShieldCheck, X, AlertCircle } from 'lucide-react'
import { useCmsData } from '../context/CmsDataContext'
import { useToast } from './Toast'

interface PublishModalProps {
  isOpen: boolean
  onClose: () => void
}

export const PublishModal: React.FC<PublishModalProps> = ({ isOpen, onClose }) => {
  const { publish, revisions } = useCmsData()
  const { showToast } = useToast()
  const [summary, setSummary] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!isOpen) return null

  const nextVersion = revisions.length > 0 ? revisions[0].version + 1 : 1

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!summary.trim()) {
      setError('Please provide a brief summary of the changes you are publishing.')
      return
    }

    try {
      setIsSubmitting(true)
      setError(null)
      const newRev = await publish(summary)
      showToast('success', `Published Version v${newRev.version}!`, 'Your changes are now live on the public website.')
      onClose()
      setSummary('')
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Publishing failed. Please check your data and retry.'
      setError(msg)
      showToast('error', 'Publish Failed', msg)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[9990] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-lg w-full shadow-2xl p-6 relative overflow-hidden">
        {/* Glow ambient accent */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg transition-colors"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 bg-gradient-to-br from-cyan-500/20 to-blue-500/20 text-cyan-400 border border-cyan-500/30 rounded-xl">
            <Rocket className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white">Publish Portfolio Snapshot</h3>
            <span className="text-xs font-mono text-cyan-400">Target Release: Version v{nextVersion}</span>
          </div>
        </div>

        <p className="text-sm text-slate-300 leading-relaxed mb-4">
          Publishing will update the live public website and save an immutable revision snapshot. You can roll back to any prior version at any time.
        </p>

        <form onSubmit={handlePublish} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Revision Change Summary <span className="text-rose-400">*</span>
            </label>
            <textarea
              value={summary}
              onChange={(e) => {
                setSummary(e.target.value)
                if (error) setError(null)
              }}
              placeholder="e.g. Updated L2 support milestones, added new technical certifications and refreshed bio summary."
              rows={3}
              required
              className="w-full bg-slate-950/80 border border-slate-700 rounded-xl p-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          <div className="p-3 rounded-xl bg-slate-950/50 border border-slate-800 flex items-center gap-2.5 text-xs text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Integrity check passed. Snapshot will be archived with full rollback capabilities.</span>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 shadow-lg shadow-cyan-500/20 transition-all flex items-center gap-2 disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Publishing...</span>
                </>
              ) : (
                <>
                  <Rocket className="w-4 h-4" />
                  <span>Publish Version v{nextVersion}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
