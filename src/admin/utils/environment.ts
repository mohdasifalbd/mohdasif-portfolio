export type AdminEnvironment = 'production' | 'staging' | 'local' | 'preview'

export interface EnvironmentInfo {
  env: AdminEnvironment
  label: string
  hostname: string
  badgeColor: 'amber' | 'cyan' | 'slate' | 'purple'
  badgeClass: string
  dotClass: string
  isProduction: boolean
  isStaging: boolean
  isLocal: boolean
  isPreview: boolean
}

/**
 * Inspects the current browser hostname and returns environment identification details.
 * NOTE: The environment badge is a visual safety aid only.
 * Client-side hostname detection is NOT used for authorization or database-binding security controls.
 */
export function getAdminEnvironment(customHost?: string): EnvironmentInfo {
  const hostname = (
    customHost !== undefined
      ? customHost
      : typeof window !== 'undefined'
        ? window.location.hostname
        : 'localhost'
  ).toLowerCase().trim()

  // 1. Production: official production domains
  if (hostname === 'mohdasif.co.in' || hostname === 'www.mohdasif.co.in') {
    return {
      env: 'production',
      label: 'PRODUCTION',
      hostname,
      badgeColor: 'amber',
      badgeClass: 'bg-amber-500/15 border-amber-500/40 text-amber-300 shadow-sm shadow-amber-500/10',
      dotClass: 'bg-amber-400 animate-pulse',
      isProduction: true,
      isStaging: false,
      isLocal: false,
      isPreview: false,
    }
  }

  // 2. Staging: staging subdomain or staging Cloudflare Pages preview
  if (
    hostname === 'staging.mohdasif-portfolio.pages.dev' ||
    hostname.startsWith('staging.') ||
    hostname.includes('.staging.') ||
    hostname.includes('-staging.')
  ) {
    return {
      env: 'staging',
      label: 'STAGING SANDBOX',
      hostname,
      badgeColor: 'cyan',
      badgeClass: 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300 shadow-sm shadow-cyan-500/10',
      dotClass: 'bg-cyan-400',
      isProduction: false,
      isStaging: true,
      isLocal: false,
      isPreview: false,
    }
  }

  // 3. Local: local development server
  if (
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname === '[::1]' ||
    hostname.endsWith('.localhost') ||
    hostname.endsWith('.local')
  ) {
    return {
      env: 'local',
      label: 'LOCAL DEVELOPMENT',
      hostname: hostname || 'localhost',
      badgeColor: 'slate',
      badgeClass: 'bg-slate-700/40 border-slate-600/60 text-slate-300',
      dotClass: 'bg-slate-400',
      isProduction: false,
      isStaging: false,
      isLocal: true,
      isPreview: false,
    }
  }

  // 4. Unknown preview / branch deployments: display PREVIEW / UNMAPPED
  return {
    env: 'preview',
    label: 'PREVIEW / UNMAPPED',
    hostname: hostname || 'unknown-host',
    badgeColor: 'purple',
    badgeClass: 'bg-purple-500/15 border-purple-500/40 text-purple-300 shadow-sm shadow-purple-500/10',
    dotClass: 'bg-purple-400',
    isProduction: false,
    isStaging: false,
    isLocal: false,
    isPreview: true,
  }
}
