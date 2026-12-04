import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import AppLayout from './components/layout/AppLayout'
import BoardPage from './BoardPage'
import HomePage from './pages/HomePage'
import LearningPage from './LearningPage'
import LoginPage from './pages/LoginPage'
import FeedbackPage from './pages/FeedbackPage'
import JudgeResultPage from './pages/JudgeResultPage'
import ProblemDetailPage from './pages/ProblemDetailPage'
import ProblemsPage from './pages/ProblemsPage'
import RankingPage from './RankingPage'
import SchedulePage from './SchedulePage'
import SignupPage from './pages/SignupPage'
import SolvePage from './pages/SolvePage'

function RankingRoute() {
  const navigate = useNavigate()
  return <RankingPage onBack={() => navigate('/')} />
}

function BoardRoute() {
  const navigate = useNavigate()
  return <BoardPage onBack={() => navigate('/')} />
}

function ScheduleRoute() {
  const navigate = useNavigate()
  return <SchedulePage onBack={() => navigate('/')} onSelectProblem={(problem) => navigate(`/problems/${problem.id}`)} />
}

function RetrospectRoute() {
  const navigate = useNavigate()
  return <LearningPage onBack={() => navigate('/')} />
}

export default function App() {
  const location = useLocation()
  const params = new URLSearchParams(location.search)

  if (location.pathname === '/' && (params.has('code') || params.has('error'))) {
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
      </Route>
      <Route path="/problems/:problemId/solve" element={<SolvePage />} />
      <Route path="/ranking" element={<RankingRoute />} />
      <Route path="/board" element={<BoardRoute />} />
      <Route path="/schedule" element={<ScheduleRoute />} />
      <Route path="/retrospect" element={<RetrospectRoute />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
