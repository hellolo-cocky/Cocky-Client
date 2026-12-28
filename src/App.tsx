import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import RequireAuth from './auth/RequireAuth'
import AppLayout from './components/layout/AppLayout'
import FeedbackPage from './pages/FeedbackPage'
import HomePage from './pages/HomePage'
import JudgeResultPage from './pages/JudgeResultPage'
import LoginPage from './pages/LoginPage'
import NotFoundPage from './pages/NotFoundPage'
import RetrospectPage from './pages/RetrospectPage'
import ProblemDetailPage from './pages/ProblemDetailPage'
import ProblemsPage from './pages/ProblemsPage'
import RankingPage from './pages/RankingPage'
import SchedulePage from './pages/SchedulePage'
import SignupPage from './pages/SignupPage'
import SolvePage from './pages/SolvePage'
import SundayPage from './pages/SundayPage'
import { useLang } from './hooks/useLang'

const OAUTH_CALLBACK_PATHS = ['/', '/auth/callback']

export default function App() {
  // 언어를 바꾸면 여기서부터 화면 전체를 다시 그린다. 각 컴포넌트는 t()만 부르면 된다.
  useLang()
  const location = useLocation()
  const params = new URLSearchParams(location.search)

  if (OAUTH_CALLBACK_PATHS.includes(location.pathname) && (params.has('code') || params.has('error'))) {
    return <Navigate to={`/login${location.search}`} replace />
  }

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/auth/callback" element={<Navigate to="/login" replace />} />

      <Route element={<RequireAuth><AppLayout /></RequireAuth>}>
        <Route path="/" element={<HomePage />} />
        <Route path="/problems" element={<ProblemsPage />} />
        <Route path="/problems/:problemId" element={<ProblemDetailPage />} />
        <Route path="/submissions/:submissionId" element={<JudgeResultPage />} />
        <Route path="/submissions/:submissionId/feedback" element={<FeedbackPage />} />
        <Route path="/schedule" element={<SchedulePage />} />
        <Route path="/ranking" element={<RankingPage />} />
        <Route path="/retrospect" element={<RetrospectPage />} />
        <Route path="/sunday" element={<SundayPage />} />
      </Route>

      <Route path="/problems/:problemId/solve" element={<RequireAuth><SolvePage /></RequireAuth>} />
      <Route element={<AppLayout />}>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
