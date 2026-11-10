import React, { useState } from 'react'
import { History, RotateCcw, ShieldCheck, FileCode, ChevronRight, ArrowLeft } from 'lucide-react'
import { useCmsData } from '../context/CmsDataContext'
import { useToast } from '../components/Toast'
import { ConfirmModal } from '../components/ConfirmModal'
import type { CmsRevision } from '../types'

export const RevisionsManager: React.FC = () => {
  const { revisions, rollback, setActiveTab } = useCmsData()
  const { showToast } = useToast()

  const [selectedRev, setSelectedRev] = useState<CmsRevision | null>(revisions.length > 0 ? revisions[0] : null)
  const [rollbackConfirmRev, setRollbackConfirmRev] = useState<CmsRevision | null>(null)
  const [showJson, setShowJson] = useState(false)

  const handleRollbackConfirm = async () => {
    if (!rollbackConfirmRev) return
    const success = await rollback(rollbackConfirmRev.id)
    if (success) {
      showToast(
        'success',
        `Rollback Complete`,
        `Successfully restored active published state to Version v${rollbackConfirmRev.version}.`
      )
    } else {
      showToast('error', 'Rollback Failed', 'Unable to restore target snapshot.')
    }
    setRollbackConfirmRev(null)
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
            <History className="w-5 h-5 text-cyan-400" />
            <span>Revision History & Rollback Control</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Audit immutable historical published snapshots, compare data changes, and restore prior versions instantly.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 bg-cyan-500/10 px-3 py-1.5 rounded-xl border border-cyan-500/30">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>{revisions.length} Total Snapshots</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revision Stream List */}
        <div className="lg:col-span-1 space-y-3">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">
            Published Revisions Timeline
          </span>

          <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
            {revisions.map((rev, idx) => {
              const isSelected = selectedRev?.id === rev.id
              const isLatest = idx === 0

              return (
                <div
                  key={rev.id}
                  onClick={() => setSelectedRev(rev)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-slate-900 border-cyan-500/50 shadow-lg shadow-cyan-500/10'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900/90'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-white font-mono">v{rev.version}</span>
                      {isLatest && (
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                          Active Live
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-500 font-mono">
                      {new Date(rev.publishedAt).toLocaleDateString()}
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 font-medium line-clamp-2 leading-snug">
                    {rev.changeSummary}
                  </p>

                  <div className="mt-2.5 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-500">
                    <span>By {rev.publishedBy}</span>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Selected Revision Details & Inspector */}
        <div className="lg:col-span-2">
          {selectedRev ? (
            <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-lg font-bold text-white">Revision v{selectedRev.version}</span>
                    <span className="text-xs font-mono text-slate-400">ID: {selectedRev.id}</span>
                  </div>
                  <span className="text-xs text-slate-400">
                    Published on {new Date(selectedRev.publishedAt).toLocaleString()} by {selectedRev.publishedBy}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowJson(!showJson)}
                    className="px-3 py-1.5 rounded-xl text-xs font-medium text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 transition-colors flex items-center gap-1.5"
                  >
                    <FileCode className="w-3.5 h-3.5 text-cyan-400" />
                    <span>{showJson ? 'Hide JSON' : 'Inspect JSON'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRollbackConfirmRev(selectedRev)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-amber-500 to-rose-600 hover:from-amber-400 hover:to-rose-500 transition-all flex items-center gap-1.5 shadow-lg shadow-amber-500/20"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Restore This Snapshot</span>
                  </button>
                </div>
              </div>

              {/* Summary Box */}
              <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
                  Change Log Note
                </span>
                <p className="text-sm text-slate-200 leading-relaxed font-medium">
                  &quot;{selectedRev.changeSummary}&quot;
                </p>
              </div>

              {/* Snapshot Content Highlights */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-xl bg-slate-950/40 border border-slate-800/80">
                  <span className="text-[10px] text-slate-500 uppercase block">Brand Name</span>
                  <span className="text-xs font-bold text-white block mt-0.5 truncate">
                    {selectedRev.snapshot.profile.brand}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-slate-950/40 border border-slate-800/80">
                  <span className="text-[10px] text-slate-500 uppercase block">Employers</span>
                  <span className="text-xs font-bold text-white block mt-0.5">
                    {selectedRev.snapshot.experience.length} Verified
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-slate-950/40 border border-slate-800/80">
                  <span className="text-[10px] text-slate-500 uppercase block">Skill Categories</span>
                  <span className="text-xs font-bold text-white block mt-0.5">
                    {selectedRev.snapshot.skills.length} Categories
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-slate-950/40 border border-slate-800/80">
                  <span className="text-[10px] text-slate-500 uppercase block">Resume PDF</span>
                  <span className="text-xs font-bold text-white block mt-0.5 truncate">
                    {selectedRev.snapshot.resume.fileSizeFormatted}
                  </span>
                </div>
              </div>

              {/* Raw JSON Inspector */}
              {showJson && (
                <div className="space-y-2 animate-in fade-in">
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                    Full JSON Snapshot Tree
                  </span>
                  <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-[11px] font-mono text-cyan-300 max-h-96 overflow-y-auto leading-relaxed">
                    {JSON.stringify(selectedRev.snapshot, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          ) : (
            <div className="p-12 text-center text-slate-500 italic bg-slate-900/40 rounded-2xl border border-slate-800">
              Select a revision from the timeline to inspect its details and rollback actions.
            </div>
          )}
        </div>
      </div>

      {/* Rollback Confirmation Modal */}
      <ConfirmModal
        isOpen={rollbackConfirmRev !== null}
        title={`Rollback to Version v${rollbackConfirmRev?.version}?`}
        message={`Restoring Version v${rollbackConfirmRev?.version} will instantly replace the live published website with this historical snapshot. A new revision log entry will be created.`}
        confirmText="Confirm Rollback"
        cancelText="Cancel"
        isDestructive={false}
        onConfirm={handleRollbackConfirm}
        onCancel={() => setRollbackConfirmRev(null)}
      />
    </div>
  )
}
