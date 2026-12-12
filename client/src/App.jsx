import { Navigate, Outlet, Route, Routes, Link } from 'react-router-dom';
import Layout from './components/layout/Layout.jsx';
import { SessionProvider, useSession } from './context/SessionContext.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Employees from './pages/Employees.jsx';
import EmployeeProfile from './pages/EmployeeProfile.jsx';
import Discovery from './pages/Discovery.jsx';
import Projects from './pages/Projects.jsx';
import ProjectDetail from './pages/ProjectDetail.jsx';
import ProjectIntake from './pages/ProjectIntake.jsx';
import Matching from './pages/Matching.jsx';
import SkillGaps from './pages/SkillGaps.jsx';
import Staffing from './pages/Staffing.jsx';
import Portal from './pages/Portal.jsx';
import Metrics from './pages/Metrics.jsx';
import Analytics from './pages/Analytics.jsx';
import { Compass } from 'lucide-react';

function RequireAuth() {
  const { signedIn } = useSession();
  return signedIn ? <Outlet /> : <Navigate to="/login" replace />;
}

function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-50 text-brand-600"><Compass size={26} /></span>
      <h1 className="mt-4 text-2xl font-semibold text-ink-900">Page not found</h1>
      <p className="mt-1 text-sm text-ink-500">The page you were looking for doesn't exist.</p>
      <Link to="/" className="btn-primary mt-4">Back to dashboard</Link>
    </div>
  );
}

export default function App() {
  return (
    <SessionProvider>
      <Routes>
        <Route path="login" element={<Login />} />
        <Route element={<RequireAuth />}>
          <Route element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="employees" element={<Employees />} />
            <Route path="employees/:id" element={<EmployeeProfile />} />
            <Route path="discovery" element={<Discovery />} />
            <Route path="projects" element={<Projects />} />
            <Route path="projects/new" element={<ProjectIntake />} />
            <Route path="projects/:id" element={<ProjectDetail />} />
            <Route path="projects/:id/match" element={<Matching />} />
            <Route path="projects/:id/gaps" element={<SkillGaps />} />
            <Route path="projects/:id/staffing" element={<Staffing />} />
            <Route path="portal" element={<Portal />} />
            <Route path="metrics" element={<Metrics />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Route>
      </Routes>
    </SessionProvider>
  );
}
