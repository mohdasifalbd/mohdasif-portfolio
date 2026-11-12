import { Navigate } from 'react-router-dom'
import { useAdminAuth } from '../context/AdminAuthContext'
import { useCmsData } from '../context/CmsDataContext'
import { AdminLayout } from '../components/AdminLayout'
import { DashboardOverview } from './DashboardOverview'
import { ProfileEditor } from './ProfileEditor'
import { AboutEditor } from './AboutEditor'
import { ExperienceEditor } from './ExperienceEditor'
import { SkillsEditor } from './SkillsEditor'
import { CertificationsEditor } from './CertificationsEditor'
import { EducationEditor } from './EducationEditor'
import { ProjectsEditor } from './ProjectsEditor'
import { ResumeEditor } from './ResumeEditor'
import { ContactEditor } from './ContactEditor'
import { SeoEditor } from './SeoEditor'
import { RevisionsManager } from './RevisionsManager'
import { PublicWebsiteManagement } from './PublicWebsiteManagement'
import { RecruiterInbox } from './RecruiterInbox'

export default function AdminDashboard() {
  const { isAuthenticated, isLoading } = useAdminAuth()
  const { activeTab } = useCmsData()

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-400 rounded-full animate-spin" />
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />
  }

  const renderActiveModule = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardOverview />
      case 'inbox':
        return <RecruiterInbox />
      case 'public-management':
        return <PublicWebsiteManagement />
      case 'profile':
        return <ProfileEditor />
      case 'about':
        return <AboutEditor />
      case 'experience':
        return <ExperienceEditor />
      case 'skills':
        return <SkillsEditor />
      case 'certifications':
        return <CertificationsEditor />
      case 'education':
        return <EducationEditor />
      case 'projects':
        return <ProjectsEditor />
      case 'resume':
        return <ResumeEditor />
      case 'contact':
        return <ContactEditor />
      case 'seo':
        return <SeoEditor />
      case 'revisions':
        return <RevisionsManager />
      default:
        return <DashboardOverview />
    }
  }

  return <AdminLayout>{renderActiveModule()}</AdminLayout>
}
