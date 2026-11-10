import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { SiteLayout } from './components/SiteLayout'
import Home from './pages/Home'
import About from './pages/About'
import Journey from './pages/Journey'
import Skills from './pages/Skills'
import Achievements from './pages/Achievements'
import Blog from './pages/Blog'
import BlogPost from './pages/BlogPost'
import Resume from './pages/Resume'
import Contact from './pages/Contact'
import NotFound from './pages/NotFound'
import { AdminAuthProvider } from './admin/context/AdminAuthContext'
import { CmsDataProvider } from './admin/context/CmsDataContext'
import { ToastProvider } from './admin/components/Toast'
import AdminLogin from './admin/pages/AdminLogin'
import AdminDashboard from './admin/pages/AdminDashboard'

export default function App() {
  const location = useLocation()
  const isAdminRoute = location.pathname.startsWith('/admin')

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
                <Route path="/about" element={<About />} />
                <Route path="/journey" element={<Journey />} />
                <Route path="/skills" element={<Skills />} />
                <Route path="/projects" element={<Navigate to="/skills" replace />} />
                <Route path="/achievements" element={<Achievements />} />
                <Route path="/blog" element={<Blog />} />
                <Route path="/blog/:slug" element={<BlogPost />} />
                <Route path="/resume" element={<Resume />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </SiteLayout>
          )}
        </ToastProvider>
      </CmsDataProvider>
    </AdminAuthProvider>
  )
}
