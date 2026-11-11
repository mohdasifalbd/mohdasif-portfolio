import { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { SiteLayout } from './components/SiteLayout'
import Home from './pages/Home'
import About from './pages/About'
import Journey from './pages/Journey'
import Skills from './pages/Skills'
import Projects from './pages/Projects'
import Achievements from './pages/Achievements'
import Blog from './pages/Blog'
import BlogPost from './pages/BlogPost'
import Resume from './pages/Resume'
import Contact from './pages/Contact'
import Privacy from './pages/Privacy'
import NotFound from './pages/NotFound'
import { AdminAuthProvider } from './admin/context/AdminAuthContext'
import { CmsDataProvider } from './admin/context/CmsDataContext'
import { ToastProvider } from './admin/components/Toast'
import AdminLogin from './admin/pages/AdminLogin'
import AdminDashboard from './admin/pages/AdminDashboard'

import { usePublicContent } from './hooks/usePublicContent'
import { defaultNavItems } from './admin/services/defaultContent'

interface GuardedRouteProps {
  element: React.ReactElement
  navKeys: string[]
}

function GuardedRoute({ element, navKeys }: GuardedRouteProps) {
  const content = usePublicContent()
  const navItems = content.publicWebsite?.navItems || defaultNavItems
  const isAccessible = navKeys.some((k) => {
    const item = navItems.find((n) => n.key === k)
    return item ? item.isEnabled : true
  })

  if (!isAccessible) {
    return <NotFound />
  }

  return element
}

export default function App() {
  const location = useLocation()
  const isAdminRoute = location.pathname.startsWith('/admin')

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  return (
    <AdminAuthProvider>
      <CmsDataProvider>
        <ToastProvider>
          {isAdminRoute ? (
            <Routes>
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route path="/admin/*" element={<AdminDashboard />} />
            </Routes>
          ) : (
            <SiteLayout>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<GuardedRoute element={<About />} navKeys={['about', 'education']} />} />
                <Route path="/journey" element={<GuardedRoute element={<Journey />} navKeys={['journey', 'experience']} />} />
                <Route path="/skills" element={<GuardedRoute element={<Skills />} navKeys={['skills', 'projects']} />} />
                <Route path="/projects" element={<GuardedRoute element={<Projects />} navKeys={['projects', 'skills']} />} />
                <Route path="/achievements" element={<GuardedRoute element={<Achievements />} navKeys={['achievements', 'certifications']} />} />
                <Route path="/blog" element={<GuardedRoute element={<Blog />} navKeys={['blog']} />} />
                <Route path="/blog/:slug" element={<GuardedRoute element={<BlogPost />} navKeys={['blog']} />} />
                <Route path="/resume" element={<GuardedRoute element={<Resume />} navKeys={['resume']} />} />
                <Route path="/contact" element={<GuardedRoute element={<Contact />} navKeys={['contact']} />} />
                <Route path="/privacy" element={<Privacy />} />
                <Route path="/privacy-policy" element={<Navigate to="/privacy" replace />} />
                <Route path="/experience" element={<Navigate to="/journey" replace />} />
                <Route path="/certifications" element={<Navigate to="/achievements" replace />} />
                <Route path="/education" element={<Navigate to="/about" replace />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </SiteLayout>
          )}
        </ToastProvider>
      </CmsDataProvider>
    </AdminAuthProvider>
  )
}
