import React, { Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { AuthProvider } from './context/AuthContext';
import { MainLayout } from './layouts/MainLayout';
import { LoadingState } from './components/common/LoadingState';
import { Home } from './pages/Home';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { ScrollToTop } from './components/common/ScrollToTop';

// Dynamic code splitting for optimized bundle delivery and reduced Initial JS payload
const About = React.lazy(() => import('./pages/About').then((m) => ({ default: m.About })));
const OurCompanies = React.lazy(() => import('./pages/OurCompanies').then((m) => ({ default: m.OurCompanies })));
const EstateLanding = React.lazy(() => import('./pages/EstateLanding').then((m) => ({ default: m.EstateLanding })));
const NetworksLanding = React.lazy(() => import('./pages/NetworksLanding').then((m) => ({ default: m.NetworksLanding })));
const Properties = React.lazy(() => import('./pages/Properties').then((m) => ({ default: m.Properties })));
const PropertyDetail = React.lazy(() => import('./pages/PropertyDetail').then((m) => ({ default: m.PropertyDetail })));
const LandPlots = React.lazy(() => import('./pages/LandPlots').then((m) => ({ default: m.LandPlots })));
const LandPlotDetail = React.lazy(() => import('./pages/LandPlotDetail').then((m) => ({ default: m.LandPlotDetail })));
const Careers = React.lazy(() => import('./pages/Careers').then((m) => ({ default: m.Careers })));
const JobDetail = React.lazy(() => import('./pages/JobDetail').then((m) => ({ default: m.JobDetail })));
const JobApply = React.lazy(() => import('./pages/JobApply').then((m) => ({ default: m.JobApply })));
const Internships = React.lazy(() => import('./pages/Internships').then((m) => ({ default: m.Internships })));
const InternshipDetail = React.lazy(() => import('./pages/InternshipDetail').then((m) => ({ default: m.InternshipDetail })));
const InternshipApply = React.lazy(() => import('./pages/InternshipApply').then((m) => ({ default: m.InternshipApply })));
const Contact = React.lazy(() => import('./pages/Contact').then((m) => ({ default: m.Contact })));
const Privacy = React.lazy(() => import('./pages/Privacy').then((m) => ({ default: m.Privacy })));
const AdminLogin = React.lazy(() => import('./pages/admin/AdminLogin').then((m) => ({ default: m.AdminLogin })));
const EstateAdminDashboard = React.lazy(() =>
  import('./pages/admin/EstateAdminDashboard').then((m) => ({ default: m.EstateAdminDashboard }))
);
const HROverview = React.lazy(() => import('./pages/hr/HROverview').then((m) => ({ default: m.HROverview })));
const HRApplications = React.lazy(() =>
  import('./pages/hr/HRApplications').then((m) => ({ default: m.HRApplications }))
);
const HRApplicationDetail = React.lazy(() =>
  import('./pages/hr/HRApplicationDetail').then((m) => ({ default: m.HRApplicationDetail }))
);
const HRPositions = React.lazy(() => import('./pages/hr/HRPositions').then((m) => ({ default: m.HRPositions })));
const NotFound = React.lazy(() => import('./pages/NotFound').then((m) => ({ default: m.NotFound })));

export const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <ScrollToTop />
          <MainLayout>
            <Suspense fallback={<div className="min-h-[85vh] flex items-center justify-center py-24"><LoadingState message="Loading page..." /></div>}>
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<About />} />
                <Route path="/companies" element={<OurCompanies />} />
                <Route path="/companies/estate" element={<EstateLanding />} />
                <Route path="/companies/networks" element={<NetworksLanding />} />
                <Route path="/estate" element={<Navigate to="/companies/estate" replace />} />
                <Route path="/networks" element={<Navigate to="/companies/networks" replace />} />
                <Route path="/estate/properties" element={<Properties />} />
                <Route path="/estate/properties/:id" element={<PropertyDetail />} />
                <Route path="/properties" element={<Navigate to="/estate/properties" replace />} />
                <Route path="/estate/land-plots" element={<LandPlots />} />
                <Route path="/estate/land-plots/:id" element={<LandPlotDetail />} />
                <Route path="/land-plots" element={<Navigate to="/estate/land-plots" replace />} />
                <Route path="/careers" element={<Careers />} />
                <Route path="/careers/jobs/:id" element={<JobDetail />} />
                <Route path="/careers/jobs/:id/apply" element={<JobApply />} />
                <Route path="/careers/internships" element={<Internships />} />
                <Route path="/careers/internships/:id" element={<InternshipDetail />} />
                <Route path="/careers/internships/:id/apply" element={<InternshipApply />} />
                <Route path="/internships" element={<Navigate to="/careers/internships" replace />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/privacy" element={<Privacy />} />

                {/* Estate Administrative Routes */}
                <Route path="/admin/login" element={<AdminLogin />} />
                <Route path="/admin/estate/login" element={<AdminLogin defaultPortal="estate" />} />
                <Route path="/admin" element={<Navigate to="/admin/estate" replace />} />
                <Route
                  path="/admin/estate"
                  element={
                    <ProtectedRoute
                      allowedRoles={['superadmin', 'super_admin', 'estate_admin', 'estate_manager']}
                    >
                      <EstateAdminDashboard />
                    </ProtectedRoute>
                  }
                />

                {/* Networks Administrative Routes */}
                <Route path="/admin/networks/login" element={<AdminLogin defaultPortal="networks" />} />
                <Route
                  path="/admin/networks"
                  element={
                    <ProtectedRoute
                      allowedRoles={[
                        'superadmin',
                        'super_admin',
                        'hr_admin',
                        'hr_manager',
                        'hr_viewer',
                      ]}
                    >
                      <HROverview />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/networks/applications"
                  element={
                    <ProtectedRoute
                      allowedRoles={[
                        'superadmin',
                        'super_admin',
                        'hr_admin',
                        'hr_manager',
                        'hr_viewer',
                      ]}
                    >
                      <HRApplications />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/networks/applications/:id"
                  element={
                    <ProtectedRoute
                      allowedRoles={[
                        'superadmin',
                        'super_admin',
                        'hr_admin',
                        'hr_manager',
                        'hr_viewer',
                      ]}
                    >
                      <HRApplicationDetail />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/networks/positions"
                  element={
                    <ProtectedRoute
                      allowedRoles={[
                        'superadmin',
                        'super_admin',
                        'hr_admin',
                        'hr_manager',
                        'hr_viewer',
                      ]}
                    >
                      <HRPositions />
                    </ProtectedRoute>
                  }
                />

                {/* HR Aliases for backward compatibility */}
                <Route
                  path="/hr"
                  element={
                    <ProtectedRoute
                      allowedRoles={[
                        'superadmin',
                        'super_admin',
                        'hr_admin',
                        'hr_manager',
                        'hr_viewer',
                      ]}
                    >
                      <HROverview />
                    </ProtectedRoute>
                  }
                />
                <Route path="/hr/overview" element={<Navigate to="/admin/networks" replace />} />
                <Route
                  path="/hr/applications"
                  element={
                    <ProtectedRoute
                      allowedRoles={[
                        'superadmin',
                        'super_admin',
                        'hr_admin',
                        'hr_manager',
                        'hr_viewer',
                      ]}
                    >
                      <HRApplications />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/hr/applications/:id"
                  element={
                    <ProtectedRoute
                      allowedRoles={[
                        'superadmin',
                        'super_admin',
                        'hr_admin',
                        'hr_manager',
                        'hr_viewer',
                      ]}
                    >
                      <HRApplicationDetail />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/hr/positions"
                  element={
                    <ProtectedRoute
                      allowedRoles={[
                        'superadmin',
                        'super_admin',
                        'hr_admin',
                        'hr_manager',
                        'hr_viewer',
                      ]}
                    >
                      <HRPositions />
                    </ProtectedRoute>
                  }
                />

                {/* 404 Route */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </MainLayout>
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  );
};

export default App;
