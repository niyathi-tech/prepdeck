import { Navigate, Route, Routes } from 'react-router';
import AppLayout from './components/AppLayout';
import RequireAuth from './components/RequireAuth';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import NotePage from './pages/NotePage';
import PracticePage from './pages/PracticePage';
import TopicsPage from './pages/TopicsPage';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<AuthPage mode="login" />} />
      <Route path="/signup" element={<AuthPage mode="register" />} />

      <Route element={<RequireAuth />}>
        <Route element={<AppLayout />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/topics" element={<TopicsPage />} />
          <Route path="/topics/:topicId" element={<TopicsPage />} />
          <Route path="/notes/:noteId" element={<NotePage />} />
          <Route path="/practice" element={<PracticePage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
