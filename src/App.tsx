import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import AppLayout from './components/layout/AppLayout'
import BoardPage from './pages/BoardPage'
import FeedbackPage from './pages/FeedbackPage'
import HomePage from './pages/HomePage'
import JudgeResultPage from './pages/JudgeResultPage'
import LoginPage from './pages/LoginPage'
import RetrospectPage from './pages/RetrospectPage'
import ProblemDetailPage from './pages/ProblemDetailPage'
import ProblemsPage from './pages/ProblemsPage'
import RankingPage from './pages/RankingPage'
import SchedulePage from './pages/SchedulePage'
import SignupPage from './pages/SignupPage'
import SolvePage from './pages/SolvePage'
import SundayPage from './pages/SundayPage'

const OAUTH_CALLBACK_PATHS = ['/', '/auth/callback']

export default function App() {
  const location = useLocation()
  const params = new URLSearchParams(location.search)

  if (OAUTH_CALLBACK_PATHS.includes(location.pathname) && (params.has('code') || params.has('error'))) {
    return <Navigate to={`/login${location.search}`} replace />
  }

  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/problems" element={<ProblemsPage />} />
        <Route path="/problems/:problemId" element={<ProblemDetailPage />} />
        <Route path="/submissions/:submissionId" element={<JudgeResultPage />} />
        <Route path="/submissions/:submissionId/feedback" element={<FeedbackPage />} />
        <Route path="/schedule" element={<SchedulePage />} />
        <Route path="/ranking" element={<RankingPage />} />
        <Route path="/board" element={<BoardPage />} />
        <Route path="/retrospect" element={<RetrospectPage />} />
        <Route path="/sunday" element={<SundayPage />} />
      </Route>
      <Route path="/problems/:problemId/solve" element={<SolvePage />} />
      <Route path="/auth/callback" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
