import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// Layout Wrappers
import AdminLayout from './components/AdminLayout';
import ClientLayout from './components/ClientLayout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { PublicLayout } from './layouts/PublicLayout';

// Provider contexts
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';

// Public Pages
import { Home } from './pages/public/Home';
import { About } from './pages/public/About';
import { Skills } from './pages/public/Skills';
import { Projects } from './pages/public/Projects';
import { ProjectDetail } from './pages/public/ProjectDetail';
import { Services } from './pages/public/Services';
import { Blog } from './pages/public/Blog';
import { BlogPostDetail } from './pages/public/BlogPostDetail';
import { Reviews } from './pages/public/Reviews';
import { Contact } from './pages/public/Contact';
import { StartProject } from './pages/public/StartProject';
import { Strategy } from './pages/public/Strategy';
import { Resume } from './pages/public/Resume';
import InvoiceView from './pages/public/InvoiceView';
import NotFound from './pages/public/NotFound';

// Client Pages
import { ClientLogin } from './pages/client/ClientLogin';
import { ClientDashboard } from './pages/client/ClientDashboard';
import { ClientMilestones } from './pages/client/ClientMilestones';
import { ClientFiles } from './pages/client/ClientFiles';
import { ClientInvoices } from './pages/client/ClientInvoices';
import { ClientUpdates } from './pages/client/ClientUpdates';
import { ClientMessages } from './pages/client/ClientMessages';
import { ClientProfile } from './pages/client/ClientProfile';
import { ForcedPasswordReset } from './pages/client/ForcedPasswordReset';

// Admin Pages
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminRequests from './pages/admin/AdminRequests';
import AdminProjects from './pages/admin/AdminProjects';
import AdminProjectDetail from './pages/admin/AdminProjectDetail';
import AdminInvoices from './pages/admin/AdminInvoices';
import AdminTemplates from './pages/admin/AdminTemplates';
import AdminCMS from './pages/admin/AdminCMS';
import AdminStrategy from './pages/admin/AdminStrategy';
import AdminReviews from './pages/admin/AdminReviews';
import AdminClients from './pages/admin/AdminClients';
import AdminBlog from './pages/admin/AdminBlog';
import AdminAnalytics from './pages/admin/AdminAnalytics';
import AdminSettings from './pages/admin/AdminSettings';

function ResumeRedirect() {
  React.useEffect(() => {
    window.location.replace('/Khizar_Ahmad_Resume.pdf?v=3');
  }, []);
  return (
    <div className="min-h-screen bg-[#060D18] flex items-center justify-center text-cyan-400 font-mono">
      Loading Resume...
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            
            {/* PUBLIC PORTFOLIO SITE CHANNELS */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/skills" element={<Skills />} />
              <Route path="/projects" element={<Projects />} />
              <Route path="/projects/:id" element={<ProjectDetail />} />
              <Route path="/services" element={<Services />} />
              <Route path="/blog" element={<Blog />} />
              <Route path="/blog/:slug" element={<BlogPostDetail />} />
              <Route path="/reviews" element={<Reviews />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/start-project" element={<StartProject />} />
              <Route path="/strategy" element={<Strategy />} />
              <Route path="/resume" element={<Resume />} />
            </Route>
            <Route path="/invoices/view/:token" element={<InvoiceView />} />

            {/* PORTAL ENTRIES (UNPROTECTED LOGINS) */}
            <Route path="/client/login" element={<ClientLogin />} />
            <Route path="/admin/login" element={<AdminLogin />} />

            {/* CLIENT WORKSPACE ROUTING */}
            <Route
              path="/client"
              element={
                <ProtectedRoute allowedRoles={['client']}>
                  <ClientLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/client/dashboard" replace />} />
              <Route path="dashboard" element={<ClientDashboard />} />
              <Route path="milestones" element={<ClientMilestones />} />
              <Route path="files" element={<ClientFiles />} />
              <Route path="invoices" element={<ClientInvoices />} />
              <Route path="updates" element={<ClientUpdates />} />
              <Route path="messages" element={<ClientMessages />} />
              <Route path="profile" element={<ClientProfile />} />
            </Route>

            {/* EXCLUDED FORCED RESET INTERCEPTED BY PROTECTED ROUTE */}
            <Route
              path="/client/forced-password-reset"
              element={
                <ProtectedRoute allowedRoles={['client']}>
                  <ForcedPasswordReset />
                </ProtectedRoute>
              }
            />

            {/* ADMINISTRATIVE CONSOLE WORKSPACE */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="requests" element={<AdminRequests />} />
              <Route path="projects" element={<AdminProjects />} />
              <Route path="projects/:id" element={<AdminProjectDetail />} />
              <Route path="invoices" element={<AdminInvoices />} />
              <Route path="templates" element={<AdminTemplates />} />
              <Route path="cms" element={<AdminCMS />} />
              <Route path="strategy" element={<AdminStrategy />} />
              <Route path="reviews" element={<AdminReviews />} />
              <Route path="clients" element={<AdminClients />} />
              <Route path="blog" element={<AdminBlog />} />
              <Route path="analytics" element={<AdminAnalytics />} />
              <Route path="settings" element={<AdminSettings />} />
            </Route>

            {/* 404 FALLBACK ROUTER */}
            <Route path="*" element={<NotFound />} />

          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}
