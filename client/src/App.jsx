import { Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';
import useAuthStore from './store/authStore';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Jobs from './pages/Jobs';
import JobDetail from './pages/JobDetail';
import Profile from './pages/Profile';
import SkillGapAnalyzer from './pages/SkillGapAnalyzer';
import MockInterview from './pages/MockInterview';
import RecruiterDashboard from './pages/RecruiterDashboard';
import PostJob from './pages/PostJob';
import Applicants from './pages/Applicants';
import AdminPanel from './pages/AdminPanel';
import NotFound from './pages/NotFound';
import SavedJobs from './pages/SavedJobs';

function App() {
  const { getMe } = useAuthStore();

  useEffect(() => {
    getMe();
  }, []);

  return (
    <>
      <Navbar />
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/jobs" element={<Jobs />} />
        <Route path="/jobs/:id" element={<JobDetail />} />

        {/* Jobseeker only */}
        <Route path="/profile" element={
          <ProtectedRoute allowedRoles={['jobseeker', 'recruiter', 'admin', 'company']}>
            <Profile />
          </ProtectedRoute>
        } />
        <Route path="/skill-gap/:jobId" element={
          <ProtectedRoute allowedRoles={['jobseeker']}>
            <SkillGapAnalyzer />
          </ProtectedRoute>
        } />
        <Route path="/mock-interview/:jobId" element={
          <ProtectedRoute allowedRoles={['jobseeker']}>
            <MockInterview />
          </ProtectedRoute>
        } />
        <Route path="/saved-jobs" element={
          <ProtectedRoute allowedRoles={['jobseeker']}>
            <SavedJobs />
          </ProtectedRoute>
        } />


        {/* Recruiter only */}
        <Route path="/recruiter-dashboard" element={
          <ProtectedRoute allowedRoles={['recruiter', 'admin']}>
            <RecruiterDashboard />
          </ProtectedRoute>
        } />
        <Route path="/post-job" element={
          <ProtectedRoute allowedRoles={['recruiter', 'admin']}>
            <PostJob />
          </ProtectedRoute>
        } />
        <Route path="/applicants/:jobId" element={
          <ProtectedRoute allowedRoles={['recruiter', 'admin']}>
            <Applicants />
          </ProtectedRoute>
        } />

        {/* Admin only */}
        <Route path="/admin" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminPanel />
          </ProtectedRoute>
        } />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}

export default App;