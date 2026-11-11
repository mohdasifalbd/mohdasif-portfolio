import React, { useState, useEffect, useMemo } from 'react'
import {
  Rocket,
  ShieldCheck,
  X,
  AlertCircle,
  AlertTriangle,
  Search,
  CheckCircle2,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
} from 'lucide-react'
import { useCmsData } from '../context/CmsDataContext'
import { useToast } from './Toast'
import { getAdminEnvironment } from '../utils/environment'
import type { PublishableField } from '../types'

interface PublishModalProps {
  isOpen: boolean
  onClose: () => void
  initialSelectedSection?: string
}

export const PublishModal: React.FC<PublishModalProps> = ({ isOpen, onClose, initialSelectedSection }) => {
  const { publish, publishSelective, getPublishableFields, revisions } = useCmsData()
  const { showToast } = useToast()

  const [publishMode, setPublishMode] = useState<'selective' | 'all'>('selective')
  const [fields, setFields] = useState<PublishableField[]>([])
  const [selectedFieldIds, setSelectedFieldIds] = useState<string[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedSection, setSelectedSection] = useState<string>(initialSelectedSection || 'All')
  const [expandedDiffId, setExpandedDiffId] = useState<string | null>(null)
  const [summary, setSummary] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isProductionConfirmed, setIsProductionConfirmed] = useState(false)
  const envInfo = getAdminEnvironment()

  // Initialize fields whenever modal opens
  useEffect(() => {
    if (isOpen) {
      setIsProductionConfirmed(false)
      const allFields = getPublishableFields()
      setFields(allFields)

      // Default selection: select all modified fields, or pre-selected section
      const modifiedIds = allFields
        .filter((f) => (initialSelectedSection && initialSelectedSection !== 'All' ? f.sectionKey === initialSelectedSection : f.isModified))
        .map((f) => f.id)

      setSelectedFieldIds(modifiedIds.length > 0 ? modifiedIds : allFields.map((f) => f.id))
      setPublishMode('selective')
      setSearchQuery('')
      setError(null)

      if (initialSelectedSection) {
        setSelectedSection(initialSelectedSection)
      } else {
        setSelectedSection('All')
      }
    }
  }, [isOpen, getPublishableFields, initialSelectedSection])

  // Get unique section categories
  const sectionsList = useMemo(() => {
    const map = new Map<string, string>()
    fields.forEach((f) => {
      map.set(f.sectionKey, f.sectionLabel)
    })
    return Array.from(map.entries()).map(([key, label]) => ({ key, label }))
  }, [fields])

  // Filter fields based on search and section filter
  const filteredFields = useMemo(() => {
    return fields.filter((f) => {
      const matchesSection = selectedSection === 'All' || f.sectionKey === selectedSection
      const query = searchQuery.toLowerCase().trim()
      const matchesQuery =
        !query ||
        f.fieldLabel.toLowerCase().includes(query) ||
        f.sectionLabel.toLowerCase().includes(query) ||
        (f.description && f.description.toLowerCase().includes(query)) ||
        f.id.toLowerCase().includes(query)
      return matchesSection && matchesQuery
    })
  }, [fields, selectedSection, searchQuery])

  const modifiedCount = fields.filter((f) => f.isModified).length

  if (!isOpen) return null

  const nextVersion = revisions.length > 0 ? revisions[0].version + 1 : 1

  // Selection handlers
  const handleToggleField = (id: string) => {
    setSelectedFieldIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]))
  }

  const handleSelectAllFiltered = () => {
    const filteredIds = filteredFields.map((f) => f.id)
    setSelectedFieldIds((prev) => Array.from(new Set([...prev, ...filteredIds])))
  }

  const handleDeselectAllFiltered = () => {
    const filteredIds = new Set(filteredFields.map((f) => f.id))
    setSelectedFieldIds((prev) => prev.filter((id) => !filteredIds.has(id)))
  }

  const handleSelectOnlyModified = () => {
    const modIds = fields.filter((f) => f.isModified).map((f) => f.id)
    setSelectedFieldIds(modIds)
  }

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault()

    if (publishMode === 'selective' && selectedFieldIds.length === 0) {
      setError('Please select at least one field or tab to publish.')
      return
    }

    if (envInfo.isProduction && !isProductionConfirmed) {
      setError(`Explicit confirmation is required before publishing to production (${envInfo.hostname}). Please check the confirmation box below.`)
      return
    }

    try {
      setIsSubmitting(true)
      setError(null)

      let newRev
      if (publishMode === 'all') {
        const changeNote = summary.trim() || `Full portfolio release (v${nextVersion})`
        newRev = await publish(changeNote)
      } else {
        const changeNote =
          summary.trim() ||
          `Selective publication (v${nextVersion}): ${selectedFieldIds.length} field(s) updated`
        newRev = await publishSelective(selectedFieldIds, changeNote)
      }

      showToast(
        'success',
        `Published Version v${newRev.version}!`,
        publishMode === 'all'
          ? 'Entire portfolio snapshot is now live on the public website.'
          : `${selectedFieldIds.length} chosen field(s) were published live. Unselected items remain safely in draft.`
      )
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
    <div className="fixed inset-0 z-[9990] flex items-start sm:items-center justify-center p-2 sm:p-4 md:p-6 bg-slate-950/85 backdrop-blur-md animate-in fade-in overflow-y-auto">
      <div
        className="bg-slate-900 border border-slate-700/80 rounded-2xl sm:rounded-3xl max-w-3xl w-full shadow-2xl relative overflow-hidden flex flex-col my-auto"
        style={{
          maxHeight: '90vh',
          height: '90vh',
          minHeight: 0,
          overflow: 'hidden',
        }}
      >
        {/* Glow ambient accent */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Modal Header */}
        <div className="p-4 sm:p-6 pb-4 border-b border-slate-800 flex items-start justify-between relative z-10 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 sm:p-3 bg-gradient-to-br from-cyan-500/20 to-blue-500/20 text-cyan-400 border border-cyan-500/30 rounded-2xl shadow-inner shrink-0">
              <Rocket className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-xl font-bold text-white tracking-tight">Granular Publication Console</h3>
                <span className="px-2 py-0.5 rounded-md bg-cyan-500/15 border border-cyan-500/30 text-[10px] font-mono text-cyan-300 font-semibold">
                  v{nextVersion}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Choose individual fields to publish, or release the entire portfolio snapshot at once.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-2 rounded-xl hover:bg-slate-800 transition-colors shrink-0"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Selector Tabs */}
        <div className="px-4 sm:px-6 pt-3 pb-2 flex items-center gap-2 border-b border-slate-800/80 bg-slate-950/40 shrink-0">
          <button
            type="button"
            onClick={() => setPublishMode('selective')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              publishMode === 'selective'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Select Specific Fields</span>
            <span className="px-1.5 py-0.2 rounded-md bg-slate-800 text-[10px] text-cyan-400 font-mono">
              {selectedFieldIds.length}/{fields.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setPublishMode('all')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              publishMode === 'all'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Rocket className="w-3.5 h-3.5" />
            <span>Publish Entire Portfolio (All Fields)</span>
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div
          className="overflow-y-auto min-h-0 p-4 sm:p-6 space-y-4 flex-1 custom-scrollbar"
          style={{ minHeight: 0, overflowY: 'auto' }}
        >
          {publishMode === 'selective' ? (
            <div className="space-y-4">
              {/* Filter & Search Bar */}
              <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-3">
                <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center justify-between">
                  {/* Search Input */}
                  <div className="relative flex-1">
                    <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Search fields (e.g. role, narrative, skills, resume)..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white text-xs"
                      >
                        ✕
                      </button>
                    )}
                  </div>

                  {/* Section Filter Dropdown */}
                  <select
                    value={selectedSection}
                    onChange={(e) => setSelectedSection(e.target.value)}
                    className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                  >
                    <option value="All">All Sections ({fields.length} fields)</option>
                    {sectionsList.map((sec) => (
                      <option key={sec.key} value={sec.key}>
                        {sec.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Quick Select Buttons */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80 text-[11px]">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleSelectOnlyModified}
                      className="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 font-medium transition-all"
                    >
                      Select All Modified ({modifiedCount})
                    </button>
                    <button
                      type="button"
                      onClick={handleSelectAllFiltered}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium transition-all"
                    >
                      Select All Filtered
                    </button>
                    <button
                      type="button"
                      onClick={handleDeselectAllFiltered}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 font-medium transition-all"
                    >
                      Clear Filtered
                    </button>
                  </div>

                  <span className="text-slate-400 font-mono">
                    <strong className="text-cyan-400">{selectedFieldIds.length}</strong> of {fields.length} selected
                  </span>
                </div>
              </div>

              {/* Informational Guidance Callout */}
              <div className="p-3 rounded-xl bg-cyan-950/20 border border-cyan-800/30 flex items-start gap-2.5 text-xs text-slate-300">
                <ShieldCheck className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <p>
                  <strong>Granular Isolation Guaranteed:</strong> Only the checked fields below will be updated on the public site. Any unchecked fields stay completely protected in your draft workspace.
                </p>
              </div>

              {/* Fields Checklist */}
              <div className="space-y-2">
                {filteredFields.length === 0 ? (
                  <div className="text-center py-8 text-xs text-slate-500">
                    No fields match your search query or filter.
                  </div>
                ) : (
                  filteredFields.map((field) => {
                    const isSelected = selectedFieldIds.includes(field.id)
                    const isDiffExpanded = expandedDiffId === field.id

                    return (
                      <div
                        key={field.id}
                        className={`p-3 rounded-xl border transition-all ${
                          isSelected
                            ? 'bg-slate-900/95 border-cyan-500/40 shadow-sm'
                            : 'bg-slate-950/50 border-slate-800/80 opacity-75 hover:opacity-100'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <label className="flex items-start gap-3 cursor-pointer flex-1">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => handleToggleField(field.id)}
                              className="mt-0.5 rounded border-slate-700 text-cyan-500 focus:ring-cyan-500 shrink-0 cursor-pointer w-4 h-4"
                            />
                            <div className="flex-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-xs font-bold text-white tracking-tight">{field.fieldLabel}</span>
                                <span className="px-1.5 py-0.2 rounded bg-slate-800 text-[10px] text-slate-400 font-mono">
                                  {field.sectionLabel}
                                </span>
                                {field.isModified ? (
                                  <span className="px-1.5 py-0.2 rounded bg-amber-500/20 border border-amber-500/30 text-[10px] text-amber-300 font-semibold flex items-center gap-1">
                                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                                    Modified in Draft
                                  </span>
                                ) : (
                                  <span className="px-1.5 py-0.2 rounded bg-slate-800 text-[10px] text-slate-500 flex items-center gap-1">
                                    <CheckCircle2 className="w-2.5 h-2.5 text-emerald-500" />
                                    In Sync
                                  </span>
                                )}
                              </div>
                              {field.description && (
                                <p className="text-[11px] text-slate-400 mt-0.5 truncate">{field.description}</p>
                              )}
                            </div>
                          </label>

                          <button
                            type="button"
                            onClick={() => setExpandedDiffId(isDiffExpanded ? null : field.id)}
                            className="text-slate-500 hover:text-cyan-300 text-[11px] p-1 flex items-center gap-0.5 shrink-0 transition-colors"
                            title="Inspect Draft vs Published content"
                          >
                            <span>{isDiffExpanded ? 'Hide' : 'Inspect'}</span>
                            {isDiffExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                          </button>
                        </div>

                        {/* Collapsible Inspection Preview */}
                        {isDiffExpanded && (
                          <div className="mt-2.5 pt-2.5 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                            <div className="p-2 rounded-lg bg-amber-950/20 border border-amber-900/30">
                              <div className="text-[10px] font-mono text-amber-400 uppercase font-semibold">
                                Draft Value (Proposed):
                              </div>
                              <div className="text-slate-200 mt-0.5 font-mono text-[10.5px] break-all max-h-24 overflow-y-auto">
                                {field.draftDisplay || '<empty>'}
                              </div>
                            </div>
                            <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                              <div className="text-[10px] font-mono text-slate-400 uppercase font-semibold">
                                Current Live Value:
                              </div>
                              <div className="text-slate-400 mt-0.5 font-mono text-[10.5px] break-all max-h-24 overflow-y-auto">
                                {field.publishedDisplay || '<empty>'}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    )
                  })
                )}
              </div>
            </div>
          ) : (
            /* Publish All Mode */
            <div className="p-5 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-3">
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <Rocket className="w-4 h-4 text-cyan-400" />
                <span>Full Portfolio Release</span>
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                This will simultaneously promote every draft change across all modules (Profile, About, Experience, Skills, Certifications, Projects, Resume, Contact, SEO, and Navigation) directly to the live public website and archive a full snapshot.
              </p>
              <div className="p-3 rounded-xl bg-cyan-950/20 border border-cyan-800/40 text-xs text-cyan-300 font-mono">
                {fields.length} total fields · {modifiedCount} modified in current draft
              </div>
            </div>
          )}

          {/* Environment Target Warning Banner */}
          {envInfo.isProduction ? (
            <div
              data-testid="publish-prod-warning"
              className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs space-y-2.5"
            >
              <div className="flex items-center gap-2 font-bold text-amber-300">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                <span>PRODUCTION DEPLOYMENT WARNING</span>
              </div>
              <p className="text-[11.5px] text-amber-200/90 leading-relaxed">
                You are about to publish directly to live <strong className="text-white">PRODUCTION</strong> on{' '}
                <span className="font-mono font-bold text-white bg-slate-950 px-1.5 py-0.5 rounded border border-amber-500/40">
                  {envInfo.hostname}
                </span>.
                These changes will immediately become public and visible to all external visitors.
              </p>
              <label className="flex items-start gap-2.5 pt-1.5 cursor-pointer select-none border-t border-amber-500/20">
                <input
                  type="checkbox"
                  data-testid="prod-confirm-checkbox"
                  checked={isProductionConfirmed}
                  onChange={(e) => {
                    setIsProductionConfirmed(e.target.checked)
                    if (error) setError(null)
                  }}
                  className="mt-0.5 w-4 h-4 rounded border-amber-500/50 text-amber-500 focus:ring-amber-400 bg-slate-950 cursor-pointer"
                />
                <span className="text-[11.5px] font-semibold text-white">
                  I confirm immediate publication to live production (<span className="font-mono text-amber-300">{envInfo.hostname}</span>)
                </span>
              </label>
            </div>
          ) : (
            <div
              data-testid="publish-env-notice"
              className={`p-3 rounded-xl border text-xs flex items-center justify-between gap-2 ${
                envInfo.isStaging
                  ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-200'
                  : envInfo.isLocal
                    ? 'bg-slate-800/60 border-slate-700/60 text-slate-300'
                    : 'bg-purple-500/10 border-purple-500/30 text-purple-200'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${envInfo.dotClass} shrink-0`} />
                <span>
                  Target Environment: <strong className="font-mono font-bold text-white">{envInfo.label}</strong>
                </span>
              </div>
              <span className="font-mono text-[11px] opacity-80 bg-slate-950/60 px-2 py-0.5 rounded border border-slate-700">
                {envInfo.hostname}
              </span>
            </div>
          )}

          {/* Revision Change Summary Input */}
          <div className="pt-2">
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Revision Audit Log Note <span className="text-slate-500 font-normal">(Optional)</span>
            </label>
            <textarea
              value={summary}
              onChange={(e) => {
                setSummary(e.target.value)
                if (error) setError(null)
              }}
              placeholder={
                publishMode === 'selective'
                  ? `e.g. Published ${selectedFieldIds.length} selective fields (updated role, certifications, and skills matrix)`
                  : `e.g. Milestone portfolio update with verified L2 achievements`
              }
              rows={2}
              className="w-full bg-slate-950/80 border border-slate-700 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all leading-relaxed"
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs animate-in fade-in">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Modal Action Bar */}
        <div className="p-4 sm:p-5 border-t border-slate-800 bg-slate-900/95 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <div className="text-xs text-slate-400 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Immutable revision history · Rollback supported</span>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              data-testid="publish-submit-button"
              onClick={handlePublish}
              disabled={
                isSubmitting ||
                (publishMode === 'selective' && selectedFieldIds.length === 0) ||
                (envInfo.isProduction && !isProductionConfirmed)
              }
              title={
                envInfo.isProduction && !isProductionConfirmed
                  ? `Please check the confirmation box to confirm publishing to production (${envInfo.hostname})`
                  : undefined
              }
              className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 shadow-lg shadow-cyan-500/20 transition-all flex items-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Publishing...</span>
                </>
              ) : (
                <>
                  <Rocket className="w-3.5 h-3.5" />
                  <span>
                    {publishMode === 'selective'
                      ? `Publish Selected (${selectedFieldIds.length} Fields)`
                      : `Publish All Fields (v${nextVersion})`}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
