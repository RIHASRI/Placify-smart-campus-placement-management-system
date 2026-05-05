import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

// Auth pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterStudentPage from './pages/auth/RegisterStudentPage';
import RegisterRecruiterPage from './pages/auth/RegisterRecruiterPage';

// Student pages
import StudentDashboard from './pages/student/Dashboard';
import StudentProfile from './pages/student/Profile';
import StudentJobs from './pages/student/Jobs';
import StudentApplications from './pages/student/Applications';
import JobDetail from './pages/student/JobDetail';

// Recruiter pages
import RecruiterDashboard from './pages/recruiter/Dashboard';
import RecruiterProfile from './pages/recruiter/Profile';
import RecruiterJobs from './pages/recruiter/Jobs';
import PostJob from './pages/recruiter/PostJob';
import JobApplicants from './pages/recruiter/JobApplicants';

// Admin pages
import AdminDashboard from './pages/admin/Dashboard';
import AdminStudents from './pages/admin/Students';
import AdminRecruiters from './pages/admin/Recruiters';
import AdminJobs from './pages/admin/Jobs';
import AdminAnalytics from './pages/admin/Analytics';
import AdminPreparation from './pages/admin/Preparation';

// Common
import PreparationGuides from './pages/PreparationGuides';
import GuideDetail from './pages/GuideDetail';

const ProtectedRoute = ({ children, allowedRole }) => {
  const { user, role, loading } = useAuth();
  if (loading) return <div className="flex items-center justify-center h-screen"><div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" /></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRole && role !== allowedRole) return <Navigate to={`/${role}`} replace />;
  return children;
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster 
          position="top-right" 
          toastOptions={{
            style: { background: '#1a1d2e', color: '#fff', border: '1px solid rgba(255,255,255,0.1)' },
            success: { iconTheme: { primary: '#20c997', secondary: '#1a1d2e' } },
            error: { iconTheme: { primary: '#fa5252', secondary: '#1a1d2e' } },
          }} 
        />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register/student" element={<RegisterStudentPage />} />
          <Route path="/register/recruiter" element={<RegisterRecruiterPage />} />
          <Route path="/preparation" element={<PreparationGuides />} />
          <Route path="/preparation/:id" element={<GuideDetail />} />

          {/* Student */}
          <Route path="/student" element={<ProtectedRoute allowedRole="student"><StudentDashboard /></ProtectedRoute>} />
          <Route path="/student/profile" element={<ProtectedRoute allowedRole="student"><StudentProfile /></ProtectedRoute>} />
          <Route path="/student/jobs" element={<ProtectedRoute allowedRole="student"><StudentJobs /></ProtectedRoute>} />
          <Route path="/student/jobs/:id" element={<ProtectedRoute allowedRole="student"><JobDetail /></ProtectedRoute>} />
          <Route path="/student/applications" element={<ProtectedRoute allowedRole="student"><StudentApplications /></ProtectedRoute>} />

          {/* Recruiter */}
          <Route path="/recruiter" element={<ProtectedRoute allowedRole="recruiter"><RecruiterDashboard /></ProtectedRoute>} />
          <Route path="/recruiter/profile" element={<ProtectedRoute allowedRole="recruiter"><RecruiterProfile /></ProtectedRoute>} />
          <Route path="/recruiter/jobs" element={<ProtectedRoute allowedRole="recruiter"><RecruiterJobs /></ProtectedRoute>} />
          <Route path="/recruiter/jobs/post" element={<ProtectedRoute allowedRole="recruiter"><PostJob /></ProtectedRoute>} />
          <Route path="/recruiter/jobs/:id/applicants" element={<ProtectedRoute allowedRole="recruiter"><JobApplicants /></ProtectedRoute>} />

          {/* Admin */}
          <Route path="/admin" element={<ProtectedRoute allowedRole="admin"><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/students" element={<ProtectedRoute allowedRole="admin"><AdminStudents /></ProtectedRoute>} />
          <Route path="/admin/recruiters" element={<ProtectedRoute allowedRole="admin"><AdminRecruiters /></ProtectedRoute>} />
          <Route path="/admin/jobs" element={<ProtectedRoute allowedRole="admin"><AdminJobs /></ProtectedRoute>} />
          <Route path="/admin/analytics" element={<ProtectedRoute allowedRole="admin"><AdminAnalytics /></ProtectedRoute>} />
          <Route path="/admin/preparation" element={<ProtectedRoute allowedRole="admin"><AdminPreparation /></ProtectedRoute>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
