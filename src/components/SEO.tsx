import { useEffect } from 'react'

export interface SEOProps {
  title: string
  description?: string
  canonicalPath?: string
  ogType?: 'website' | 'article'
  articlePublishedTime?: string
  schemaData?: Record<string, unknown>
}

export function SEO({
  title,
  description = 'Mohd Asif | Senior IT Support Engineer & Infrastructure Specialist. Explore technical expertise, enterprise systems, operational excellence, and career milestones.',
  canonicalPath = '',
  ogType = 'website',
  articlePublishedTime,
  schemaData,
}: SEOProps) {
  useEffect(() => {
    const fullTitle = `${title} | Mohd Asif | Technology. Infrastructure. Innovation.`
    document.title = fullTitle

    const setMeta = (name: string, content: string, isProperty = false) => {
      const selector = isProperty ? `meta[property="${name}"]` : `meta[name="${name}"]`
      let el = document.querySelector(selector)
      if (!el) {
        el = document.createElement('meta')
        if (isProperty) {
          el.setAttribute('property', name)
        } else {
          el.setAttribute('name', name)
        }
        document.head.appendChild(el)
      }
      el.setAttribute('content', content)
    }

    setMeta('description', description)
    setMeta('og:title', fullTitle, true)
    setMeta('og:description', description, true)
    setMeta('og:type', ogType, true)
    setMeta('twitter:title', fullTitle)
    setMeta('twitter:description', description)

    const fullUrl = `https://mohdasif.co.in${canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`}`
    setMeta('og:url', fullUrl, true)

    let canonicalLink = document.querySelector('link[rel="canonical"]')
    if (!canonicalLink) {
      canonicalLink = document.createElement('link')
      canonicalLink.setAttribute('rel', 'canonical')
      document.head.appendChild(canonicalLink)
    }
    canonicalLink.setAttribute('href', fullUrl)

    if (articlePublishedTime) {
      setMeta('article:published_time', articlePublishedTime, true)
    }

    let scriptTag: HTMLScriptElement | null = null
    if (schemaData) {
      scriptTag = document.createElement('script')
      scriptTag.type = 'application/ld+json'
      scriptTag.text = JSON.stringify(schemaData)
      document.head.appendChild(scriptTag)
    }

    window.scrollTo({ top: 0, behavior: 'smooth' })

    return () => {
      if (scriptTag && scriptTag.parentNode) {
        scriptTag.parentNode.removeChild(scriptTag)
      }
    }
  }, [title, description, canonicalPath, ogType, articlePublishedTime, schemaData])

  return null
}
