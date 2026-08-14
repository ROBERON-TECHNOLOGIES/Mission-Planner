import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import PublicOnlyRoute from './components/PublicOnlyRoute'
import AppLayout from './components/AppLayout'
import LoginPage from './pages/LoginPage'
import HomePage from './pages/HomePage'
import SectionPage from './pages/SectionPage'
import LearningPage from './pages/LearningPage'
import AssessmentPage from './pages/AssessmentPage'
import PathPage from './pages/PathPage'
import ModulePage from './pages/ModulePage'
import LessonPage from './pages/LessonPage'
import AppDashboardPage from './pages/AppDashboardPage'

function RootRedirect() {
  return <Navigate to="/home" replace />
}

export default function App() {
  return (
    <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route
              path="/login"
              element={
                <PublicOnlyRoute>
                  <LoginPage />
                </PublicOnlyRoute>
              }
            />

            <Route
              element={
                <AppLayout />
              }
            >
              <Route path="/home" element={<HomePage />} />
              <Route
                path="/learning"
                element={<LearningPage />}
              />
              <Route
                path="/learning/:journeySlug/assessment"
                element={<AssessmentPage />}
              />
              <Route
                path="/learning/:journeySlug/path"
                element={
                  <ProtectedRoute>
                    <PathPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/learning/:journeySlug/modules/:moduleSlug"
                element={<ModulePage />}
              />
              <Route
                path="/learning/:journeySlug/modules/:moduleSlug/lessons/:lessonId"
                element={<LessonPage />}
              />
              <Route
                path="/build"
                element={
                  <SectionPage
                    title="Build"
                    description="Build guides, hands-on projects, and practical engineering resources."
                  />
                }
              />
              <Route
                path="/community"
                element={
                  <SectionPage
                    title="Community"
                    description="Forums, cohorts, and member spaces will live on this page."
                  />
                }
              />
              <Route
                path="/about"
                element={
                  <SectionPage
                    title="About"
                    description="Tell your missing manual story, mission, and team here."
                  />
                }
              />
              <Route
                path="/contact"
                element={
                  <SectionPage
                    title="Contact"
                    description="Support and inquiry forms will connect to your backend from this page."
                  />
                }
              />
            </Route>

            <Route
              element={
                <ProtectedRoute>
                  <AppLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/app" element={<AppDashboardPage />} />
              <Route path="/app/dashboard" element={<AppDashboardPage />} />
              <Route path="/app/learning" element={<SectionPage title="Learning" description="Your authenticated learning workspace." />} />
              <Route path="/app/projects" element={<SectionPage title="Projects" description="Your project workspace will appear here." />} />
              <Route path="/app/community" element={<SectionPage title="Community" description="Your authenticated community workspace." />} />
              <Route path="/app/account" element={<SectionPage title="Account" description="Account settings will appear here." />} />
            </Route>

            <Route path="/" element={<RootRedirect />} />
            <Route path="*" element={<RootRedirect />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
  )
}
