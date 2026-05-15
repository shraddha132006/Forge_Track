import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './hooks/useAuth';
import ProtectedRoute from './components/ProtectedRoute';
import RoleGuard from './components/RoleGuard';
import Layout from './components/Layout';

// Pages
import Login from './pages/Login';
import Forbidden from './pages/Forbidden';
import DevTokens from './pages/DevTokens';
import MentorDashboard from './pages/MentorDashboard';
import MarkAttendance from './pages/MarkAttendance';
import StudentHistory from './pages/StudentHistory';
import MaterialsLibrary from './pages/MaterialsLibrary';
import StudentDashboard from './pages/StudentDashboard';
import UploadWizard from './pages/UploadWizard';

// Student Pages (Placeholders)
const MyAttendance = () => <Layout title="My Attendance"><div className="card-glass p-8 text-center"><p className="text-body-lg text-fg-secondary">Student portal features are coming in Phase 4.</p></div></Layout>;
const UpcomingSessions = () => <Layout title="Upcoming Sessions"><div className="card-glass p-8 text-center"><p className="text-body-lg text-fg-secondary">Stay tuned for the schedule.</p></div></Layout>;
const StudentMaterials = () => <Layout title="Study Materials"><div className="card-glass p-8 text-center"><p className="text-body-lg text-fg-secondary">Materials will be available here soon.</p></div></Layout>;


const RootRedirect = () => {
  const { user, loading } = useAuth();

  if (loading) return null;

  if (!user) return <Navigate to="/login" replace />;

  return user.role === 'mentor' 
    ? <Navigate to="/dashboard" replace /> 
    : <Navigate to="/student-portal" replace />;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="app-main min-h-screen bg-void text-fg-primary selection:bg-accent-glow/30 font-body">
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/403" element={<Forbidden />} />
            <Route path="/dev-tokens" element={<DevTokens />} />

            {/* Mentor Routes */}
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <RoleGuard allowedRole="mentor">
                  <MentorDashboard />
                </RoleGuard>
              </ProtectedRoute>
            } />
            <Route path="/student-portal" element={
              <ProtectedRoute>
                <RoleGuard allowedRole="student">
                  <StudentDashboard />
                </RoleGuard>
              </ProtectedRoute>
            } />
            <Route path="/attendance" element={
              <ProtectedRoute>
                <RoleGuard allowedRole="mentor">
                  <MarkAttendance />
                </RoleGuard>
              </ProtectedRoute>
            } />
            <Route path="/history" element={
              <ProtectedRoute>
                <RoleGuard allowedRole="mentor">
                  <StudentHistory />
                </RoleGuard>
              </ProtectedRoute>
            } />
            <Route path="/materials" element={
              <ProtectedRoute>
                <RoleGuard allowedRole="mentor">
                  <MaterialsLibrary />
                </RoleGuard>
              </ProtectedRoute>
            } />
            <Route path="/upload" element={
              <ProtectedRoute>
                <RoleGuard allowedRole="mentor">
                  <UploadWizard />
                </RoleGuard>
              </ProtectedRoute>
            } />

            {/* Student Routes */}
            <Route path="/me/attendance" element={
              <ProtectedRoute>
                <RoleGuard allowedRole="student">
                  <MyAttendance />
                </RoleGuard>
              </ProtectedRoute>
            } />
            <Route path="/me/upcoming" element={
              <ProtectedRoute>
                <RoleGuard allowedRole="student">
                  <UpcomingSessions />
                </RoleGuard>
              </ProtectedRoute>
            } />
            <Route path="/me/materials" element={
              <ProtectedRoute>
                <RoleGuard allowedRole="student">
                  <StudentMaterials />
                </RoleGuard>
              </ProtectedRoute>
            } />

            {/* Root Redirect */}
            {/* Root Redirect */}
            <Route path="/" element={<RootRedirect />} />
            
            {/* 404 Fallback */}
            <Route path="*" element={<Navigate to="/403" replace />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
