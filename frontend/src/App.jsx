import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import ErrorBoundary from './components/common/ErrorBoundary';
import ProtectedRoute from './components/common/ProtectedRoute';
import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/DashboardLayout';

// Public Pages
import Home from './pages/public/Home';
import About from './pages/public/About';
import Login from './pages/public/Login';
import Register from './pages/public/Register';
import VerifyEmail from './pages/public/VerifyEmail';
import ForgotPassword from './pages/public/ForgotPassword';
import ResetPassword from './pages/public/ResetPassword';

// Student Pages
import StudentDashboard from './pages/student/Dashboard';
import StudentProfile from './pages/student/Profile';
import StudentSkills from './pages/student/Skills';
import StudentJobs from './pages/student/Jobs';
import StudentApplications from './pages/student/Applications';
import StudentSavedJobs from './pages/student/SavedJobs';
import StudentRecommendations from './pages/student/Recommendations';

// Company Pages
import CompanyDashboard from './pages/company/Dashboard';
import CompanyPostJob from './pages/company/PostJob';
import CompanyManageJobs from './pages/company/ManageJobs';
import CompanyApplicants from './pages/company/Applicants';
import CompanyInterviews from './pages/company/Interviews';
import CompanyProfile from './pages/company/Profile';

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard';
import AdminStudents from './pages/admin/Students';
import AdminCompanies from './pages/admin/Companies';
import AdminJobs from './pages/admin/Jobs';
import AdminAnalytics from './pages/admin/Analytics';
import AdminLeaderboard from './pages/admin/Leaderboard';

function App() {
  const { isAuthenticated, user } = useAuth();

  const getDefaultDashboard = () => {
    if (!user) return '/';
    switch (user.role) {
      case 'student': return '/student/dashboard';
      case 'company': return '/company/dashboard';
      case 'admin': return '/admin/dashboard';
      default: return '/';
    }
  };

  return (
    <ErrorBoundary>
      <Routes>
        {/* Public Routes */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/login" element={
            isAuthenticated ? <Navigate to={getDefaultDashboard()} replace /> : <Login />
          } />
          <Route path="/register" element={
            isAuthenticated ? <Navigate to={getDefaultDashboard()} replace /> : <Register />
          } />
          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
        </Route>

        {/* Student Routes */}
        <Route element={
          <ProtectedRoute allowedRoles={['student']}>
            <DashboardLayout />
          </ProtectedRoute>
        }>
          <Route path="/student/dashboard" element={<StudentDashboard />} />
          <Route path="/student/profile" element={<StudentProfile />} />
          <Route path="/student/skills" element={<StudentSkills />} />
          <Route path="/student/jobs" element={<StudentJobs />} />
          <Route path="/student/applications" element={<StudentApplications />} />
          <Route path="/student/saved-jobs" element={<StudentSavedJobs />} />
          <Route path="/student/recommendations" element={<StudentRecommendations />} />
        </Route>

        {/* Company Routes */}
        <Route element={
          <ProtectedRoute allowedRoles={['company']}>
            <DashboardLayout />
          </ProtectedRoute>
        }>
          <Route path="/company/dashboard" element={<CompanyDashboard />} />
          <Route path="/company/post-job" element={<CompanyPostJob />} />
          <Route path="/company/manage-jobs" element={<CompanyManageJobs />} />
          <Route path="/company/applicants" element={<CompanyApplicants />} />
          <Route path="/company/interviews" element={<CompanyInterviews />} />
          <Route path="/company/profile" element={<CompanyProfile />} />
        </Route>

        {/* Admin Routes */}
        <Route element={
          <ProtectedRoute allowedRoles={['admin']}>
            <DashboardLayout />
          </ProtectedRoute>
        }>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/students" element={<AdminStudents />} />
          <Route path="/admin/companies" element={<AdminCompanies />} />
          <Route path="/admin/jobs" element={<AdminJobs />} />
          <Route path="/admin/analytics" element={<AdminAnalytics />} />
          <Route path="/admin/leaderboard" element={<AdminLeaderboard />} />
        </Route>

        {/* Catch all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ErrorBoundary>
  );
}

export default App;
