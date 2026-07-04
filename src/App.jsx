import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';

// Layout & Pages
import AdminLayout from './components/layout/AdminLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import UploadCourse from './pages/UploadCourse';
import ManageCourses from './pages/ManageCourses';
import ManageStudents from './pages/ManageStudents';
import StudentSearch from './pages/StudentSearch';
import SendEmail from './pages/SendEmail';

// নতুন যোগ করা পেজগুলো 
import ArtworkGallery from './pages/ArtworkGallery';
import Blog from './pages/Blog';
import Exhibition from './pages/Exhibition';

// প্রোটেক্টেড রাউট কম্পোনেন্ট
function ProtectedRoute({ children }) {
  const { currentUser, isAdmin, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-cyan-400 font-bold tracking-widest text-sm animate-pulse">
        VERIFYING ADMIN CREDENTIALS...
      </div>
    );
  }

  if (!currentUser || !isAdmin) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <BrowserRouter>
          <Routes>
            {/* পাবলিক রাউট */}
            <Route path="/login" element={<Login />} />

            {/* সিকিউরড অ্যাডমিন রাউটস */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Dashboard />} />
              <Route path="upload-course" element={<UploadCourse />} />
              <Route path="manage-courses" element={<ManageCourses />} />
              <Route path="manage-students" element={<ManageStudents />} />
              <Route path="student-search" element={<StudentSearch />} />
              <Route path="send-email" element={<SendEmail />} />
              
              {/* নতুন যোগ করা রাউটগুলো */}
              <Route path="artwork-gallery" element={<ArtworkGallery />} />
              <Route path="blog" element={<Blog />} />
              <Route path="exhibition" element={<Exhibition />} />
            </Route>

            {/* ভুল কোনো ইউআরএল দিলে ড্যাশবোর্ডে রিডাইরেক্ট হবে */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </ThemeProvider>
    </AuthProvider>
  );
}