import React, { useState, useEffect, useCallback } from 'react'
import { createPortal } from 'react-dom'
import {
  Mail,
  Search,
  RefreshCw,
  Eye,
  CheckCircle,
  Archive,
  Trash2,
  Copy,
  Check,
  X,
  Building,
  User,
  AlertTriangle,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { cmsStorage } from '../services/cmsStorageService'
import { useCmsData } from '../context/CmsDataContext'
import type { RecruiterMessage, RecruiterMessageStatus, RecruiterInboxMetrics } from '../types'

export const RecruiterInbox: React.FC = () => {
  const { refreshMessagesCount } = useCmsData()
  const [messages, setMessages] = useState<RecruiterMessage[]>([])
  const [metrics, setMetrics] = useState<RecruiterInboxMetrics>({ total: 0, new: 0, read: 0, archived: 0 })
  const [loading, setLoading] = useState<boolean>(true)
  const [statusFilter, setStatusFilter] = useState<'All' | 'New' | 'Read' | 'Archived'>('All')
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc')
  const [currentPage, setCurrentPage] = useState<number>(1)
  const [totalPages, setTotalPages] = useState<number>(1)
  const [selectedMessage, setSelectedMessage] = useState<RecruiterMessage | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<RecruiterMessage | null>(null)
  const [copiedEmail, setCopiedEmail] = useState<boolean>(false)
  const [copiedMessage, setCopiedMessage] = useState<boolean>(false)

  const loadMessages = useCallback(async () => {
    setLoading(true)
    try {
      const res = await cmsStorage.getRecruiterMessages({
        status: statusFilter,
        query: searchQuery,
        page: currentPage,
        limit: 10,
        sort: sortOrder,
      })
      setMessages(res.messages)
      setMetrics(res.metrics)
      setTotalPages(res.pagination.totalPages)
    } finally {
      setLoading(false)
    }
  }, [statusFilter, searchQuery, currentPage, sortOrder])

  useEffect(() => {
    loadMessages()
  }, [loadMessages])

  const handleOpenDetails = async (msg: RecruiterMessage) => {
    const fresh = await cmsStorage.getRecruiterMessageById(msg.id)
    setSelectedMessage(fresh || msg)
    refreshMessagesCount()
    loadMessages()
  }

  const handleStatusChange = async (id: string, newStatus: RecruiterMessageStatus) => {
    await cmsStorage.updateRecruiterMessageStatus(id, newStatus)
    refreshMessagesCount()
    if (selectedMessage && selectedMessage.id === id) {
      setSelectedMessage((prev) => (prev ? { ...prev, status: newStatus, isRead: newStatus !== 'New' } : null))
    }
    loadMessages()
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    await cmsStorage.deleteRecruiterMessage(deleteTarget.id)
    if (selectedMessage?.id === deleteTarget.id) {
      setSelectedMessage(null)
    }
    setDeleteTarget(null)
    refreshMessagesCount()
    loadMessages()
  }

  const handleCopyEmail = (emailText: string) => {
    navigator.clipboard.writeText(emailText)
    setCopiedEmail(true)
    setTimeout(() => setCopiedEmail(false), 2000)
  }

  const handleCopyMessage = (msgText: string) => {
    navigator.clipboard.writeText(msgText)
    setCopiedMessage(true)
    setTimeout(() => setCopiedMessage(false), 2000)
  }

  const formatDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr)
      return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    } catch {
      return dateStr
    }
  }

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-mono text-cyan-400 font-semibold uppercase tracking-wider mb-1">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            Inbound Recruiter Communications
          </div>
          <h2 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
            <Mail className="w-6 h-6 text-cyan-400" />
            Recruiter Inbox &amp; Inquiries
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Verified server-side recruiter inquiries and employer messages recorded in Cloudflare D1.
          </p>
        </div>

        <button
          type="button"
          onClick={loadMessages}
          disabled={loading}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-sm font-medium transition-colors"
        >
          <RefreshCw className={`w-4 h-4 text-cyan-400 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Inbox</span>
        </button>
      </div>

      {/* KPI Metrics Dashboard Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Total Messages</span>
            <Mail className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-2xl font-bold text-slate-100 mt-2">{metrics.total}</div>
          <div className="text-xs text-slate-500 mt-1">All recorded inquiries</div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/70 border border-cyan-500/30">
          <div className="flex items-center justify-between text-xs text-cyan-400 font-medium">
            <span>New Inquiries</span>
            <span className="w-2 h-2 rounded-full bg-cyan-400" />
          </div>
          <div className="text-2xl font-bold text-cyan-300 mt-2">{metrics.new}</div>
          <div className="text-xs text-cyan-400/80 mt-1">Requires initial review</div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Read / Reviewed</span>
            <CheckCircle className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-slate-100 mt-2">{metrics.read}</div>
          <div className="text-xs text-slate-500 mt-1">Reviewed opportunities</div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Archived</span>
            <Archive className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold text-slate-100 mt-2">{metrics.archived}</div>
          <div className="text-xs text-slate-500 mt-1">Historical correspondence</div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/70 p-4 rounded-xl border border-slate-800">
        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0" role="tablist">
          {(['All', 'New', 'Read', 'Archived'] as const).map((tab) => {
            const count = tab === 'All' ? metrics.total : tab === 'New' ? metrics.new : tab === 'Read' ? metrics.read : metrics.archived
            const isActive = statusFilter === tab
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  setStatusFilter(tab)
                  setCurrentPage(1)
                }}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                    : 'bg-slate-800/60 text-slate-400 hover:text-slate-200 border border-slate-700/50'
                }`}
              >
                <span>{tab}</span>
                <span className="px-1.5 py-0.2 rounded-full bg-slate-950/60 text-[10px] font-mono">
                  {count}
                </span>
              </button>
            )
          })}
        </div>

        {/* Search & Sort Controls */}
        <div className="flex items-center gap-3">
          <div className="relative flex-1 md:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setCurrentPage(1)
              }}
              placeholder="Search sender, company, subject..."
              className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <button
            type="button"
            onClick={() => setSortOrder((prev) => (prev === 'desc' ? 'asc' : 'desc'))}
            title={`Sort: ${sortOrder === 'desc' ? 'Newest First' : 'Oldest First'}`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700 text-xs font-medium"
          >
            <ArrowUpDown className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">{sortOrder === 'desc' ? 'Newest' : 'Oldest'}</span>
          </button>
        </div>
      </div>

      {/* Messages List Table */}
      <div className="bg-slate-900/70 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
        {loading && messages.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <RefreshCw className="w-6 h-6 text-cyan-400 animate-spin mx-auto mb-2" />
            <p className="text-sm">Loading recruiter inquiries from database...</p>
          </div>
        ) : messages.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <Mail className="w-8 h-8 text-slate-600 mx-auto mb-3 stroke-1" />
            <h4 className="text-sm font-semibold text-slate-200">No Recruiter Inquiries Found</h4>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              {searchQuery || statusFilter !== 'All'
                ? 'Try adjusting your search criteria or switching the category filter.'
                : 'Inquiries submitted through the public Contact page will appear here automatically.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950/60 text-slate-400 font-mono uppercase text-[11px]">
                  <th className="py-3 px-4">Recruiter / Sender</th>
                  <th className="py-3 px-4">Organization</th>
                  <th className="py-3 px-4">Subject &amp; Message Preview</th>
                  <th className="py-3 px-4 whitespace-nowrap">Received</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {messages.map((msg) => {
                  const isNew = msg.status === 'New'
                  return (
                    <tr
                      key={msg.id}
                      className={`hover:bg-slate-800/40 transition-colors ${
                        isNew ? 'bg-cyan-950/10' : ''
                      }`}
                    >
                      {/* Sender */}
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-200 flex items-center gap-1.5">
                          {isNew && <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shrink-0" />}
                          <span>{msg.fullName}</span>
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono mt-0.5 truncate max-w-[180px]">
                          {msg.email}
                        </div>
                      </td>

                      {/* Organization */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        {msg.organization ? (
                          <span className="inline-flex items-center gap-1 text-slate-300 font-medium">
                            <Building className="w-3 h-3 text-slate-500" />
                            {msg.organization}
                          </span>
                        ) : (
                          <span className="text-slate-500 italic">Direct Outreach</span>
                        )}
                      </td>

                      {/* Subject & Preview */}
                      <td className="py-3 px-4 max-w-xs md:max-w-md">
                        <div className="font-medium text-slate-200 truncate">{msg.subject}</div>
                        <div className="text-slate-400 truncate text-[11px] mt-0.5">{msg.message}</div>
                      </td>

                      {/* Received Date */}
                      <td className="py-3 px-4 whitespace-nowrap text-slate-400 font-mono text-[11px]">
                        {formatDate(msg.createdAt)}
                      </td>

                      {/* Status Badge */}
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold font-mono uppercase ${
                            msg.status === 'New'
                              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                              : msg.status === 'Read'
                              ? 'bg-slate-800 text-slate-300 border border-slate-700'
                              : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                          }`}
                        >
                          {msg.status}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenDetails(msg)}
                            title="View Full Details"
                            className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-cyan-400 transition-colors"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          {msg.status === 'New' ? (
                            <button
                              type="button"
                              onClick={() => handleStatusChange(msg.id, 'Read')}
                              title="Mark as Read"
                              className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-emerald-400 transition-colors"
                            >
                              <CheckCircle className="w-4 h-4" />
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleStatusChange(msg.id, 'New')}
                              title="Mark as Unread"
                              className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-cyan-400 transition-colors"
                            >
                              <Mail className="w-4 h-4" />
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() =>
                              handleStatusChange(msg.id, msg.status === 'Archived' ? 'Read' : 'Archived')
                            }
                            title={msg.status === 'Archived' ? 'Move to Active' : 'Archive Inquiry'}
                            className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-amber-400 transition-colors"
                          >
                            <Archive className="w-4 h-4" />
                          </button>

                          <button
                            type="button"
                            onClick={() => setDeleteTarget(msg)}
                            title="Delete Inquiry"
                            className="p-1.5 rounded hover:bg-rose-950/40 text-slate-400 hover:text-rose-400 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Bar */}
        {totalPages > 1 && (
          <div className="p-3 border-t border-slate-800 bg-slate-950/40 flex items-center justify-between text-xs text-slate-400">
            <span>
              Page {currentPage} of {totalPages}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:hover:bg-slate-800 text-slate-300"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:hover:bg-slate-800 text-slate-300"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Message Details Modal */}
      {selectedMessage &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in"
            onClick={() => setSelectedMessage(null)}
            role="dialog"
            aria-modal="true"
            aria-label="Recruiter Inquiry Details"
          >
            <div
              className="w-full max-w-2xl bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="p-5 border-b border-slate-800 flex items-start justify-between bg-slate-950/60">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold font-mono uppercase ${
                        selectedMessage.status === 'New'
                          ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                          : selectedMessage.status === 'Read'
                          ? 'bg-slate-800 text-slate-300 border border-slate-700'
                          : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                      }`}
                    >
                      {selectedMessage.status}
                    </span>
                    <span className="text-xs text-slate-400 font-mono">
                      {formatDate(selectedMessage.createdAt)}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-100">{selectedMessage.subject}</h3>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedMessage(null)}
                  title="Close Details"
                  aria-label="Close Details"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Sender Metadata Grid */}
              <div className="p-5 bg-slate-950/30 border-b border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-slate-500 block mb-0.5 font-mono">From Recruiter / Lead:</span>
                  <div className="font-semibold text-slate-200 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-cyan-400" />
                    <span>{selectedMessage.fullName}</span>
                  </div>
                </div>

                <div>
                  <span className="text-slate-500 block mb-0.5 font-mono">Company / Organization:</span>
                  <div className="font-semibold text-slate-200 flex items-center gap-1.5">
                    <Building className="w-3.5 h-3.5 text-slate-400" />
                    <span>{selectedMessage.organization || 'Direct Outreach / Independent'}</span>
                  </div>
                </div>

                <div className="sm:col-span-2 flex items-center justify-between pt-1 border-t border-slate-800/60">
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-slate-500" />
                    <span className="font-mono text-cyan-400 select-all">{selectedMessage.email}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyEmail(selectedMessage.email)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs transition-colors"
                  >
                    {copiedEmail ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedEmail ? 'Copied' : 'Copy Email'}</span>
                  </button>
                </div>
              </div>

              {/* Message Content Body */}
              <div className="p-5 overflow-y-auto flex-1">
                <span className="text-slate-500 block mb-2 font-mono text-xs uppercase tracking-wider">
                  Full Message Statement:
                </span>
                <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 text-slate-200 text-sm leading-relaxed whitespace-pre-wrap font-sans select-text">
                  {selectedMessage.message}
                </div>
              </div>

              {/* Modal Footer Actions */}
              <div className="p-4 border-t border-slate-800 bg-slate-950/60 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopyMessage(selectedMessage.message)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition-colors"
                  >
                    {copiedMessage ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedMessage ? 'Copied Message' : 'Copy Message Body'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handleStatusChange(
                        selectedMessage.id,
                        selectedMessage.status === 'Archived' ? 'Read' : 'Archived'
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition-colors"
                  >
                    <Archive className="w-3.5 h-3.5 text-amber-400" />
                    <span>{selectedMessage.status === 'Archived' ? 'Unarchive' : 'Archive'}</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  {selectedMessage.status === 'New' ? (
                    <button
                      type="button"
                      onClick={() => handleStatusChange(selectedMessage.id, 'Read')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
                    >
                      <CheckCircle className="w-3.5 h-3.5" />
                      <span>Mark as Read</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleStatusChange(selectedMessage.id, 'New')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>Mark as New</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setDeleteTarget(selectedMessage)
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900 border border-rose-800/60 text-rose-300 text-xs font-medium transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Delete Confirmation Modal */}
      {deleteTarget &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[100000] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-dialog-title"
          >
            <div className="w-full max-w-md bg-slate-900 border border-rose-500/40 rounded-2xl p-6 shadow-2xl">
              <div className="w-12 h-12 rounded-full bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 mb-4 mx-auto">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h3 id="delete-dialog-title" className="text-lg font-bold text-slate-100 text-center">
                Delete Recruiter Inquiry?
              </h3>
              <p className="text-sm text-slate-400 text-center mt-2">
                Are you sure you want to permanently delete the inquiry from{' '}
                <strong className="text-slate-200">{deleteTarget.fullName}</strong> ({deleteTarget.email})? This action
                cannot be reversed.
              </p>

              <div className="flex items-center justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold transition-colors"
                >
                  Confirm Delete
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  )
}
