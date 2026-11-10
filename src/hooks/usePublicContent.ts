import { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { cmsStorage } from '../admin/services/cmsStorageService'
import type { CmsFullContent } from '../admin/types'

export function usePublicContent(): CmsFullContent {
  let locationSearch = ''
  try {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const location = useLocation()
    locationSearch = location.search
  } catch {
    if (typeof window !== 'undefined') {
      locationSearch = window.location.search
    }
  }

  const isDraftPreview = new URLSearchParams(locationSearch).get('previewMode') === 'draft'

  const [content, setContent] = useState<CmsFullContent>(() => {
    return isDraftPreview ? cmsStorage.getDraftContent() : cmsStorage.getPublishedContent()
  })

  useEffect(() => {
    setContent(isDraftPreview ? cmsStorage.getDraftContent() : cmsStorage.getPublishedContent())
  }, [isDraftPreview])

  useEffect(() => {
    const handleUpdate = () => {
      setContent(isDraftPreview ? cmsStorage.getDraftContent() : cmsStorage.getPublishedContent())
    }

    window.addEventListener('storage', handleUpdate)
    window.addEventListener('cms-content-updated', handleUpdate)

    return () => {
      window.removeEventListener('storage', handleUpdate)
      window.removeEventListener('cms-content-updated', handleUpdate)
    }
  }, [isDraftPreview])

  return content
}
