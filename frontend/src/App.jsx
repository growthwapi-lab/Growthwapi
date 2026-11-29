import { useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'
import api from './lib/api'
// import LandingPage from './pages/LandingPage' // Restore on launch day
import ComingSoonPage from './pages/ComingSoonPage'
import LoginPage from './pages/auth/LoginPage'
import SignupPage from './pages/auth/SignupPage'
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage'
import DashboardLayout from './layouts/DashboardLayout'
import DashboardHome from './pages/dashboard/DashboardHome'
import Inbox from './pages/dashboard/Inbox'
import AiAgent from './pages/dashboard/AiAgent'
import Contacts from './pages/dashboard/Contacts'
import Broadcast from './pages/dashboard/Broadcast'
import Templates from './pages/dashboard/Templates'
import Analytics from './pages/dashboard/Analytics'
import Wallet from './pages/dashboard/Wallet'
import DeveloperHub from './pages/dashboard/DeveloperHub'
import Settings from './pages/dashboard/Settings'
import AdminDashboard from './pages/dashboard/AdminDashboard'
import AffiliateProgram from './pages/dashboard/AffiliateProgram'
import AffiliateLanding from './pages/AffiliateLanding'
import TeamMembers from './pages/dashboard/TeamMembers'
import SetupGuide from './pages/dashboard/SetupGuide'
import GettingStarted from './pages/dashboard/GettingStarted'
import PrivacyPolicy from './pages/PrivacyPolicy'
import TermsOfService from './pages/TermsOfService'
import DataDeletion from './pages/DataDeletion'
import ProtectedRoute from './components/ProtectedRoute'

function App() {
  useEffect(() => {
    // Pre-warm backend API to wake up Render free tier early in background
    api.get('/').catch(() => {})
  }, [])

  return (
    <Routes>
      <Route path="/" element={<ComingSoonPage />} />
      <Route path="/partner" element={<ComingSoonPage />} />
      <Route path="/earn" element={<ComingSoonPage />} />
      <Route path="/affiliate-program" element={<ComingSoonPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<ComingSoonPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/privacy-policy" element={<PrivacyPolicy />} />
      <Route path="/privacy" element={<PrivacyPolicy />} />
      <Route path="/terms-of-service" element={<TermsOfService />} />
      <Route path="/terms" element={<TermsOfService />} />
      <Route path="/data-deletion" element={<DataDeletion />} />
      <Route path="/user-data-deletion" element={<DataDeletion />} />
      
      <Route path="/dashboard" element={
        <ProtectedRoute>
          <DashboardLayout />
        </ProtectedRoute>
      }>
        <Route index element={<DashboardHome />} />
        <Route path="inbox" element={<Inbox />} />
        <Route path="ai-agent" element={<AiAgent />} />
        <Route path="contacts" element={<Contacts />} />

        <Route path="templates" element={<Templates />} />
        <Route path="broadcast" element={<Broadcast />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="wallet" element={<Wallet />} />
        <Route path="developer" element={<DeveloperHub />} />
        <Route path="affiliate" element={<AffiliateProgram />} />
        <Route path="team" element={<TeamMembers />} />
        <Route path="setup-guide" element={<SetupGuide />} />
        <Route path="overview" element={<GettingStarted />} />
        <Route path="settings" element={<Settings />} />
        <Route path="admin" element={<AdminDashboard />} />
      </Route>
    </Routes>
  )
}

export default App
