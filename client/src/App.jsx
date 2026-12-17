import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/useAuth';
import { Shell } from './components/Shared.jsx';

const Landing = lazy(() => import('./pages/Landing.jsx'));
const AuthPage = lazy(() => import('./pages/AuthPage.jsx'));
const Dashboard = lazy(() => import('./pages/Dashboard.jsx'));
const Tasks = lazy(() => import('./pages/Tasks.jsx'));
const Kanban = lazy(() => import('./pages/Kanban.jsx'));
const AIPage = lazy(() => import('./pages/AIPage.jsx'));
const Analytics = lazy(() => import('./pages/Analytics.jsx'));
const Settings = lazy(() => import('./pages/Settings.jsx'));

function Protected({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

function LoadingRoute() {
  return <div className="loader" role="status" aria-live="polite">Loading page</div>;
}

export default function App() {
  return (
    <Suspense fallback={<LoadingRoute />}>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/register" element={<AuthPage mode="register" />} />
        <Route
          path="/dashboard"
          element={(
            <Protected>
              <Shell title="Overview">
                <Dashboard />
              </Shell>
            </Protected>
          )}
        />
        <Route
          path="/tasks"
          element={(
            <Protected>
              <Shell title="My Tasks">
                <Tasks />
              </Shell>
            </Protected>
          )}
        />
        <Route
          path="/kanban"
          element={(
            <Protected>
              <Shell title="Kanban Board">
                <Kanban />
              </Shell>
            </Protected>
          )}
        />
        <Route
          path="/ai"
          element={(
            <Protected>
              <Shell title="AI Assistant">
                <AIPage />
              </Shell>
            </Protected>
          )}
        />
        <Route
          path="/analytics"
          element={(
            <Protected>
              <Shell title="Analytics">
                <Analytics />
              </Shell>
            </Protected>
          )}
        />
        <Route
          path="/settings"
          element={(
            <Protected>
              <Shell title="Settings">
                <Settings />
              </Shell>
            </Protected>
          )}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
