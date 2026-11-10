// Cloudflare Pages Function: GET /sitemap.xml
// Generates dynamic XML sitemap reflecting active, published navigation tabs.

interface Env {
  DB?: D1Database
}

interface D1Database {
  prepare: (query: string) => D1PreparedStatement
}

interface D1PreparedStatement {
  bind: (...values: unknown[]) => D1PreparedStatement
  all: <T = unknown>() => Promise<{ results?: T[] }>
}

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { env } = context
  const baseUrl = 'https://mohdasif.co.in'
  const today = new Date().toISOString().split('T')[0]

  // Default routes and their canonical metadata
  const routeConfigs = [
    { path: '/', priority: '1.0', changefreq: 'weekly', key: 'home' },
    { path: '/about', priority: '0.8', changefreq: 'monthly', key: 'about' },
    { path: '/journey', priority: '0.8', changefreq: 'monthly', key: 'journey' },
    { path: '/skills', priority: '0.9', changefreq: 'monthly', key: 'skills' },
    { path: '/achievements', priority: '0.7', changefreq: 'monthly', key: 'achievements' },
    { path: '/blog', priority: '0.8', changefreq: 'weekly', key: 'blog' },
    { path: '/resume', priority: '0.8', changefreq: 'monthly', key: 'resume' },
    { path: '/contact', priority: '0.7', changefreq: 'monthly', key: 'contact' },
  ]

  let enabledKeys = new Set(['home', 'about', 'journey', 'skills', 'achievements', 'blog', 'resume', 'contact'])

  if (env.DB) {
    try {
      const stmt = env.DB.prepare(
        `SELECT key, is_enabled FROM public_nav_items WHERE is_enabled = 1`
      )
      const { results } = await stmt.all<{ key: string; is_enabled: number }>()
      if (results && results.length > 0) {
        enabledKeys = new Set(results.map((r) => r.key))
        enabledKeys.add('home') // Home invariant
      }
    } catch {
      // Fallback to default enabledKeys
    }
  }

  const enabledRoutes = routeConfigs.filter((r) => r.key === 'home' || enabledKeys.has(r.key))

  const urlXml = enabledRoutes
    .map(
      (r) => `  <url>
    <loc>${baseUrl}${r.path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`
    )
    .join('\n')

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlXml}
</urlset>`

  return new Response(sitemapXml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400',
    },
  })
}
