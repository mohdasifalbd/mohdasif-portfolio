import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ShieldCheck, ArrowRight, AlertCircle, Lock } from 'lucide-react'
import { useAdminAuth } from '../context/AdminAuthContext'

export default function AdminLogin() {
  const { login, isAuthenticated, isLoading } = useAdminAuth()
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [testAssertionInput, setTestAssertionInput] = useState('')
  const [showManualAssertion, setShowManualAssertion] = useState(false)

  // Check for assertion in URL parameter
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search)
      const token = params.get('assertion') || params.get('token')
      if (token) {
        login(token).then((res) => {
          if (res.success) {
            const destTab = params.get('tab') || 'dashboard'
            const extraParams = new URLSearchParams()
            extraParams.set('tab', destTab)
            if (params.get('modal')) extraParams.set('modal', params.get('modal')!)
            if (params.get('sidebar')) extraParams.set('sidebar', params.get('sidebar')!)
            navigate(`/admin?${extraParams.toString()}`, { replace: true })
          }
        })
      }
    }
  }, [login, navigate])

  // Redirect if already authenticated via Cloudflare Access
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/admin', { replace: true })
    }
  }, [isAuthenticated, navigate])

  const handleCloudflareAccessRedirect = async () => {
    setIsSubmitting(true)
    setError(null)

    try {
      // In production with Cloudflare Access, navigating to /admin initiates the Edge Access handshake
      const res = await login()
      if (res.success) {
        navigate('/admin', { replace: true })
      } else {
        // If not already authenticated, direct to Cloudflare Access protected /admin route
        navigate('/admin', { replace: true })
      }
    } catch {
      setError('An error occurred during Cloudflare Access verification.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleManualAssertionSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = (testAssertionInput || '').trim()
    if (!trimmed) {
      setError('Please provide a valid Cloudflare Access assertion token.')
      return
    }

    try {
      setIsSubmitting(true)
      setError(null)
      const res = await login(trimmed)
      if (res.success) {
        navigate('/admin', { replace: true })
      } else {
        setError(res.error || 'Invalid administrator credentials. Access denied.')
      }
    } catch {
      setError('Authentication failed. Please verify your Cloudflare Access assertion.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4 relative overflow-hidden font-sans">
      {/* Background Blueprint Grid */}
      <div
        className="fixed inset-0 pointer-events-none opacity-25 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:32px_32px]"
      />

      {/* Ambient Lighting Orbs */}
      <div className="fixed top-1/4 left-1/3 w-[500px] h-[500px] bg-cyan-500/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="fixed bottom-1/4 right-1/3 w-[400px] h-[400px] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-md w-full relative z-10">
        {/* Card Container */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-8 shadow-2xl backdrop-blur-xl">
          {/* Header Monogram & Brand */}
          <div className="flex flex-col items-center text-center mb-8">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white font-extrabold text-2xl shadow-xl shadow-cyan-500/25 mb-4 border border-cyan-400/30">
              MA
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Executive IT Console</h1>
            <p className="text-xs text-slate-400 mt-1.5">
              Authorized Management & Content Administration for <span className="text-cyan-400">mohdasif.co.in</span>
            </p>
          </div>

          {/* Cloudflare Zero Trust Verification Badge */}
          <div className="mb-6 p-4 rounded-2xl bg-cyan-950/40 border border-cyan-500/30 text-left">
            <div className="flex items-center gap-2.5 text-cyan-400 font-semibold text-xs mb-2">
              <ShieldCheck className="w-4 h-4 shrink-0 text-cyan-400" />
              <span>Cloudflare Zero Trust Protected</span>
            </div>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              Administrative access is guarded by Cloudflare Access edge policies with server-side RS256 cryptographic verification.
            </p>
            <div className="mt-3 pt-3 border-t border-cyan-500/20 space-y-1.5 text-[10px] text-slate-400 font-mono">
              <div className="flex items-center justify-between">
                <span>Approved Identity:</span>
                <span className="text-cyan-300 font-medium">Mohdasifalbd@gmail.com</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Policy Enforcement:</span>
                <span className="text-emerald-400 font-medium">Allow Policy (Edge Enforced)</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Verification Authority:</span>
                <span className="text-slate-300 font-medium">Cloudflare Access JWKS</span>
              </div>
            </div>
          </div>

          {/* Primary Action Button */}
          <div className="space-y-4">
            <button
              type="button"
              onClick={handleCloudflareAccessRedirect}
              disabled={isSubmitting || isLoading}
              className="w-full py-3.5 px-4 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 shadow-lg shadow-cyan-500/25 transition-all flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {isSubmitting || isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Verifying Edge Identity...</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>Authenticate with Cloudflare Access</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            {/* Test Assertion & Direct Token Input Toggle */}
            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => setShowManualAssertion(!showManualAssertion)}
                className="text-[11px] text-slate-500 hover:text-slate-300 transition-colors underline"
              >
                {showManualAssertion ? 'Hide Token Verification' : 'Verify Assertion / Test Token'}
              </button>
            </div>

            {showManualAssertion && (
              <form onSubmit={handleManualAssertionSubmit} className="space-y-3 pt-2">
                <div>
                  <label className="block text-[11px] font-mono text-slate-400 uppercase tracking-wider mb-1">
                    Cloudflare Access Assertion / Token
                  </label>
                  <input
                    type="password"
                    value={testAssertionInput}
                    onChange={(e) => {
                      setTestAssertionInput(e.target.value)
                      if (error) setError(null)
                    }}
                    placeholder="Enter Access Assertion JWT"
                    className="w-full bg-slate-950/80 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all font-mono"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-all flex items-center justify-center gap-2"
                >
                  <span>Authenticate Session</span>
                </button>
              </form>
            )}

            {error && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs animate-in fade-in">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                <span>{error}</span>
              </div>
            )}
          </div>

          {/* Security Notice */}
          <div className="mt-8 pt-6 border-t border-slate-800/80 flex items-center justify-center gap-2 text-[11px] text-slate-500">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Server-Verified JWT Assertion · Zero Trust Security</span>
          </div>

          <div className="mt-3 text-center">
            <a
              href="/"
              className="text-xs text-slate-400 hover:text-cyan-400 transition-colors inline-flex items-center gap-1"
            >
              ← Return to Public Portfolio
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
