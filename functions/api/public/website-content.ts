// Cloudflare Pages Function: GET /api/public/website-content
// Public-facing API strictly filtered for published, enabled content.
// NEVER returns unpublished sections, disabled sections, or internal draft payloads.

interface Env {
  DB?: D1Database
}

interface PublicSectionRow {
  id: string
  section_key: string
  title: string
  description: string
  category: string
  display_order: number
  published_content_json: string
  updated_at: string
}

interface NavRow {
  id: string
  nav_key: string
  label: string
  path: string
  description: string
  display_order: number
  is_enabled: number
  publication_status: string
}

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { env } = context

  try {
    // If Cloudflare D1 is bound, attempt to read live synchronized sections & navigation
    if (env.DB) {
      try {
        const secStmt = env.DB.prepare(
          `SELECT id, section_key, title, description, category, display_order, published_content_json, updated_at
           FROM public_sections
           WHERE is_enabled = 1 AND publication_status = 'published'
           ORDER BY display_order ASC`
        )
        const navStmt = env.DB.prepare(
          `SELECT id, nav_key, label, path, description, display_order, is_enabled, publication_status
           FROM public_nav_items
           WHERE is_enabled = 1 AND publication_status = 'published'
           ORDER BY display_order ASC`
        )

        const [{ results: secResults }, { results: navResults }] = await Promise.all([
          secStmt.all<PublicSectionRow>(),
          navStmt.all<NavRow>(),
        ])

        if (secResults && secResults.length > 0) {
          const approvedSections = secResults.map((row) => ({
            id: row.id,
            sectionKey: row.section_key,
            title: row.title,
            description: row.description,
            category: row.category,
            displayOrder: row.display_order,
            isEnabled: true,
            publicationStatus: 'published',
            content: JSON.parse(row.published_content_json || '{}'),
            updatedAt: row.updated_at,
          }))

          const approvedNav = (navResults || []).map((row) => ({
            id: row.id,
            key: row.nav_key,
            label: row.label,
            path: row.path,
            description: row.description,
            displayOrder: row.display_order,
            isEnabled: true,
            publicationStatus: 'published',
          }))

          return new Response(
            JSON.stringify({
              success: true,
              data: {
                sections: approvedSections,
                navItems: approvedNav,
                count: approvedSections.length,
                version: 1,
                publishedAt: new Date().toISOString(),
              },
            }),
            {
              status: 200,
              headers: {
                'Content-Type': 'application/json', 'X-Content-Type-Options': 'nosniff',
                'Cache-Control': 'no-store',
                'Access-Control-Allow-Origin': '*',
              },
            }
          )
        }
      } catch (dbErr) {
        console.warn('D1 query uninitialized or failed, serving verified static baseline')
      }
    }

    // Default static fallback when running in local development mode without D1 binding
    const fallbackPublished = [
      {
        id: 'sec-about-01',
        sectionKey: 'about',
        title: 'About Us / Professional Profile',
        description: 'Enterprise background, executive narrative, core strengths, and systems philosophy.',
        category: 'Core Website',
        displayOrder: 1,
        isEnabled: true,
        publicationStatus: 'published',
        content: {
          headline: 'Enterprise Systems Stability & Rapid SLA Resolution',
          bodyMarkdown: 'Senior Desktop Support Engineer with 5+ years of verified IT infrastructure experience.',
        },
      },
      {
        id: 'sec-services-02',
        sectionKey: 'services',
        title: 'IT Support Services & Competencies',
        description: 'L2 incident resolution, Active Directory administration, M365 provisioning, and hardware maintenance.',
        category: 'Support & Services',
        displayOrder: 2,
        isEnabled: true,
        publicationStatus: 'published',
        content: {
          headline: 'Core Enterprise Support Offerings',
          bodyMarkdown: 'Delivering high-availability workstation maintenance and rapid escalation resolution.',
        },
      },
      {
        id: 'sec-contact-04',
        sectionKey: 'contact',
        title: 'Contact Channels & Engagement',
        description: 'Direct communication channels, verified LinkedIn, and enterprise email dispatch.',
        category: 'Core Website',
        displayOrder: 4,
        isEnabled: true,
        publicationStatus: 'published',
        content: {
          headline: 'Initiate an Enterprise Inquiry',
          bodyMarkdown: 'Available for Senior Desktop Support (L2) and systems administration roles in Pune or remote.',
        },
      },
    ]

    return new Response(
      JSON.stringify({
        success: true,
        data: {
          sections: fallbackPublished,
          count: fallbackPublished.length,
          version: 1,
          publishedAt: new Date().toISOString(),
        },
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json', 'X-Content-Type-Options': 'nosniff',
          'Cache-Control': 'no-store',
          'Access-Control-Allow-Origin': '*',
        },
      }
    )
  } catch {
    return new Response(
      JSON.stringify({
        success: false,
        error: 'Internal Server Error',
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
      }
    )
  }
}
