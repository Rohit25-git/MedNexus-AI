import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { MedicalRecordProvider } from './context/MedicalRecordContext';

// Layouts
import { PublicLayout } from './layouts/PublicLayout';
import { AuthLayout } from './layouts/AuthLayout';
import { DashboardLayout } from './layouts/DashboardLayout';

// Pages
import { Landing } from './pages/Landing';
import { Login } from './pages/Login';
import { Register } from './pages/Register';

// Patient Pages
import { PatientDashboard } from './pages/PatientDashboard';
import { PatientTimeline } from './pages/PatientTimeline';
import { MedicalVault } from './pages/MedicalVault';
import { ConsentManager } from './pages/ConsentManager';
import { QrSharing } from './pages/QrSharing';
import { DoctorCircle } from './pages/DoctorCircle';
import { EmergencyProfile } from './pages/EmergencyProfile';
import { DailyVitals } from './pages/DailyVitals';
import { Appointments } from './pages/Appointments';
import { PatientNotifications } from './pages/PatientNotifications';
import { AccessHistory } from './pages/AccessHistory';
import { AIAssistant } from './pages/AIAssistant';
import { PatientSettings } from './pages/PatientSettings';

// Doctor Pages
import { DoctorDashboard } from './pages/DoctorDashboard';
import { DoctorPatients } from './pages/DoctorPatients';
import { DoctorTrustedPatients } from './pages/DoctorTrustedPatients';
import { DoctorQrRequests } from './pages/DoctorQrRequests';
import { DoctorAppointments } from './pages/DoctorAppointments';
import { DoctorNotes } from './pages/DoctorNotes';
import { DoctorPrescriptions } from './pages/DoctorPrescriptions';
import { DoctorMonitoring } from './pages/DoctorMonitoring';
import { DoctorEmergencies } from './pages/DoctorEmergencies';
import { DoctorAnalytics } from './pages/DoctorAnalytics';
import { DoctorNotifications } from './pages/DoctorNotifications';
import { DoctorSettings } from './pages/DoctorSettings';

// Hospital Pages
import { HospitalDashboard } from './pages/HospitalDashboard';
import { HospitalDoctors } from './pages/HospitalDoctors';
import { HospitalPatients } from './pages/HospitalPatients';
import { HospitalAdmissions } from './pages/HospitalAdmissions';
import { HospitalEmergency } from './pages/HospitalEmergency';
import { HospitalDepartments } from './pages/HospitalDepartments';
import { HospitalAnalytics } from './pages/HospitalAnalytics';
import { HospitalNotifications } from './pages/HospitalNotifications';
import { HospitalSettings } from './pages/HospitalSettings';

// Admin Pages
import { AdminDashboard } from './pages/AdminDashboard';

// Route Guard Component
const RoleGuard: React.FC<{ children: React.ReactNode; allowedRoles: string[] }> = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-darkBg">
        <div className="h-9 w-9 rounded-full border-4 border-primary-500 border-t-transparent animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    // If not allowed, redirect to their role dashboard
    return <Navigate to={`/dashboard/${user.role}`} replace />;
  }

  return <>{children}</>;
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <MedicalRecordProvider>
          <Routes>
            {/* Public Routes */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<Landing />} />
            </Route>

            {/* Auth Routes */}
            <Route element={<AuthLayout />}>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
            </Route>

            {/* Dashboards Routing */}
            <Route element={<DashboardLayout />}>
              
              {/* Patient Dashboards */}
              <Route 
                path="/dashboard/patient" 
                element={
                  <RoleGuard allowedRoles={['patient']}>
                    <PatientDashboard />
                  </RoleGuard>
                } 
              />
              <Route 
                path="/dashboard/patient/records" 
                element={
                  <RoleGuard allowedRoles={['patient']}>
                    <MedicalVault />
                  </RoleGuard>
                } 
              />
              <Route 
                path="/dashboard/patient/timeline" 
                element={
                  <RoleGuard allowedRoles={['patient']}>
                    <PatientTimeline />
                  </RoleGuard>
                } 
              />
              <Route 
                path="/dashboard/patient/vitals" 
                element={
                  <RoleGuard allowedRoles={['patient']}>
                    <DailyVitals />
                  </RoleGuard>
                } 
              />
              <Route 
                path="/dashboard/patient/doctors" 
                element={
                  <RoleGuard allowedRoles={['patient']}>
                    <DoctorCircle />
                  </RoleGuard>
                } 
              />
              <Route 
                path="/dashboard/patient/qr-sharing" 
                element={
                  <RoleGuard allowedRoles={['patient']}>
                    <QrSharing />
                  </RoleGuard>
                } 
              />
              <Route 
                path="/dashboard/patient/consent" 
                element={
                  <RoleGuard allowedRoles={['patient']}>
                    <ConsentManager />
                  </RoleGuard>
                } 
              />
              <Route 
                path="/dashboard/patient/emergency" 
                element={
                  <RoleGuard allowedRoles={['patient']}>
                    <EmergencyProfile />
                  </RoleGuard>
                } 
              />
              <Route 
                path="/dashboard/patient/appointments" 
                element={
                  <RoleGuard allowedRoles={['patient']}>
                    <Appointments />
                  </RoleGuard>
                } 
              />
              <Route 
                path="/dashboard/patient/notifications" 
                element={
                  <RoleGuard allowedRoles={['patient']}>
                    <PatientNotifications />
                  </RoleGuard>
                } 
              />
              <Route 
                path="/dashboard/patient/access-history" 
                element={
                  <RoleGuard allowedRoles={['patient']}>
                    <AccessHistory />
                  </RoleGuard>
                } 
              />
              <Route 
                path="/dashboard/patient/ai-assistant" 
                element={
                  <RoleGuard allowedRoles={['patient']}>
                    <AIAssistant />
                  </RoleGuard>
                } 
              />
              <Route 
                path="/dashboard/patient/settings" 
                element={
                  <RoleGuard allowedRoles={['patient']}>
                    <PatientSettings />
                  </RoleGuard>
                } 
              />

              {/* Doctor Dashboards */}
              <Route 
                path="/dashboard/doctor" 
                element={
                  <RoleGuard allowedRoles={['doctor']}>
                    <DoctorDashboard />
                  </RoleGuard>
                } 
              />
              <Route 
                path="/dashboard/doctor/patients" 
                element={
                  <RoleGuard allowedRoles={['doctor']}>
                    <DoctorPatients />
                  </RoleGuard>
                } 
              />
              <Route 
                path="/dashboard/doctor/trusted-patients" 
                element={
                  <RoleGuard allowedRoles={['doctor']}>
                    <DoctorTrustedPatients />
                  </RoleGuard>
                } 
              />
              <Route 
                path="/dashboard/doctor/qr-requests" 
                element={
                  <RoleGuard allowedRoles={['doctor']}>
                    <DoctorQrRequests />
                  </RoleGuard>
                } 
              />
              <Route 
                path="/dashboard/doctor/appointments" 
                element={
                  <RoleGuard allowedRoles={['doctor']}>
                    <DoctorAppointments />
                  </RoleGuard>
                } 
              />
              <Route 
                path="/dashboard/doctor/notes" 
                element={
                  <RoleGuard allowedRoles={['doctor']}>
                    <DoctorNotes />
                  </RoleGuard>
                } 
              />
              <Route 
                path="/dashboard/doctor/prescriptions" 
                element={
                  <RoleGuard allowedRoles={['doctor']}>
                    <DoctorPrescriptions />
                  </RoleGuard>
                } 
              />
              <Route 
                path="/dashboard/doctor/monitoring" 
                element={
                  <RoleGuard allowedRoles={['doctor']}>
                    <DoctorMonitoring />
                  </RoleGuard>
                } 
              />
              <Route 
                path="/dashboard/doctor/emergencies" 
                element={
                  <RoleGuard allowedRoles={['doctor']}>
                    <DoctorEmergencies />
                  </RoleGuard>
                } 
              />
              <Route 
                path="/dashboard/doctor/analytics" 
                element={
                  <RoleGuard allowedRoles={['doctor']}>
                    <DoctorAnalytics />
                  </RoleGuard>
                } 
              />
              <Route 
                path="/dashboard/doctor/notifications" 
                element={
                  <RoleGuard allowedRoles={['doctor']}>
                    <DoctorNotifications />
                  </RoleGuard>
                } 
              />
              <Route 
                path="/dashboard/doctor/settings" 
                element={
                  <RoleGuard allowedRoles={['doctor']}>
                    <DoctorSettings />
                  </RoleGuard>
                } 
              />

              {/* Hospital Dashboards */}
              <Route 
                path="/dashboard/hospital" 
                element={
                  <RoleGuard allowedRoles={['hospital']}>
                    <HospitalDashboard />
                  </RoleGuard>
                } 
              />
              <Route 
                path="/dashboard/hospital/doctors" 
                element={
                  <RoleGuard allowedRoles={['hospital']}>
                    <HospitalDoctors />
                  </RoleGuard>
                } 
              />
              <Route 
                path="/dashboard/hospital/patients" 
                element={
                  <RoleGuard allowedRoles={['hospital']}>
                    <HospitalPatients />
                  </RoleGuard>
                } 
              />
              <Route 
                path="/dashboard/hospital/admissions" 
                element={
                  <RoleGuard allowedRoles={['hospital']}>
                    <HospitalAdmissions />
                  </RoleGuard>
                } 
              />
              <Route 
                path="/dashboard/hospital/emergency" 
                element={
                  <RoleGuard allowedRoles={['hospital']}>
                    <HospitalEmergency />
                  </RoleGuard>
                } 
              />
              <Route 
                path="/dashboard/hospital/departments" 
                element={
                  <RoleGuard allowedRoles={['hospital']}>
                    <HospitalDepartments />
                  </RoleGuard>
                } 
              />
              <Route 
                path="/dashboard/hospital/analytics" 
                element={
                  <RoleGuard allowedRoles={['hospital']}>
                    <HospitalAnalytics />
                  </RoleGuard>
                } 
              />
              <Route 
                path="/dashboard/hospital/notifications" 
                element={
                  <RoleGuard allowedRoles={['hospital']}>
                    <HospitalNotifications />
                  </RoleGuard>
                } 
              />
              <Route 
                path="/dashboard/hospital/settings" 
                element={
                  <RoleGuard allowedRoles={['hospital']}>
                    <HospitalSettings />
                  </RoleGuard>
                } 
              />

              {/* Super Admin Dashboards */}
              <Route 
                path="/dashboard/admin" 
                element={
                  <RoleGuard allowedRoles={['admin']}>
                    <AdminDashboard />
                  </RoleGuard>
                } 
              />

            </Route>

            {/* Fallback Redirections */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </MedicalRecordProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
