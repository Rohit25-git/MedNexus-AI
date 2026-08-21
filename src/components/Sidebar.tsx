import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  Shield, 
  LayoutDashboard, 
  FolderLock, 
  KeyRound, 
  Activity, 
  SmartphoneNfc, 
  Bot, 
  Users, 
  UserCheck, 
  History, 
  FileText, 
  Settings, 
  LogOut,
  Menu,
  X,
  Building2,
  Lock,
  QrCode,
  Bell,
  Clock,
  Calendar
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, setIsOpen }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const patientNav = [
    { name: 'Dashboard', path: '/dashboard/patient', icon: LayoutDashboard },
    { name: 'Medical Records', path: '/dashboard/patient/records', icon: FolderLock },
    { name: 'Health Timeline', path: '/dashboard/patient/timeline', icon: History },
    { name: 'Health Monitoring', path: '/dashboard/patient/vitals', icon: Activity },
    { name: 'Trusted Doctors', path: '/dashboard/patient/doctors', icon: UserCheck },
    { name: 'QR Sharing', path: '/dashboard/patient/qr-sharing', icon: QrCode },
    { name: 'Emergency Profile', path: '/dashboard/patient/emergency', icon: SmartphoneNfc },
    { name: 'Appointments', path: '/dashboard/patient/appointments', icon: FileText },
    { name: 'Notifications', path: '/dashboard/patient/notifications', icon: Bell },
    { name: 'Access History', path: '/dashboard/patient/access-history', icon: Clock },
    { name: 'AI Health Companion', path: '/dashboard/patient/ai-assistant', icon: Bot },
    { name: 'Settings', path: '/dashboard/patient/settings', icon: Settings },
  ];

  const doctorNav = [
    { name: 'Dashboard', path: '/dashboard/doctor', icon: LayoutDashboard },
    { name: 'Patients', path: '/dashboard/doctor/patients', icon: Users },
    { name: 'Trusted Patients', path: '/dashboard/doctor/trusted-patients', icon: UserCheck },
    { name: 'QR Access Requests', path: '/dashboard/doctor/qr-requests', icon: QrCode },
    { name: 'Appointments', path: '/dashboard/doctor/appointments', icon: Calendar },
    { name: 'Consultation Notes', path: '/dashboard/doctor/notes', icon: FileText },
    { name: 'Prescriptions', path: '/dashboard/doctor/prescriptions', icon: FileText },
    { name: 'Health Monitoring', path: '/dashboard/doctor/monitoring', icon: Activity },
    { name: 'Emergency Cases', path: '/dashboard/doctor/emergencies', icon: Shield },
    { name: 'Analytics', path: '/dashboard/doctor/analytics', icon: History },
    { name: 'Notifications', path: '/dashboard/doctor/notifications', icon: Bell },
    { name: 'Settings', path: '/dashboard/doctor/settings', icon: Settings },
  ];

  const hospitalNav = [
    { name: 'Dashboard', path: '/dashboard/hospital', icon: Building2 },
    { name: 'Doctors', path: '/dashboard/hospital/doctors', icon: Users },
    { name: 'Patients', path: '/dashboard/hospital/patients', icon: UserCheck },
    { name: 'Admissions', path: '/dashboard/hospital/admissions', icon: Clock },
    { name: 'Emergency', path: '/dashboard/hospital/emergency', icon: Shield },
    { name: 'Departments', path: '/dashboard/hospital/departments', icon: Building2 },
    { name: 'Analytics', path: '/dashboard/hospital/analytics', icon: History },
    { name: 'Notifications', path: '/dashboard/hospital/notifications', icon: Bell },
    { name: 'Settings', path: '/dashboard/hospital/settings', icon: Settings },
  ];

  const adminNav = [
    { name: 'System Overview', path: '/dashboard/admin', icon: Shield },
  ];

  const getNavItems = () => {
    switch (user.role) {
      case 'patient': return patientNav;
      case 'doctor': return doctorNav;
      case 'hospital': return hospitalNav;
      case 'admin': return adminNav;
      default: return [];
    }
  };

  const navItems = getNavItems();

  return (
    <>
      {/* Mobile Sidebar overlay */}
      <div 
        className={`fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm lg:hidden transition-opacity duration-350 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={() => setIsOpen(false)}
      />

      {/* Main Sidebar Wrapper */}
      <aside 
        className={`fixed top-0 left-0 bottom-0 z-50 w-72 border-r border-slate-200/60 dark:border-slate-800/60 bg-white dark:bg-darkBg/95 backdrop-blur-md transition-transform duration-300 ease-in-out lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex flex-col h-full px-5 py-6">
          {/* Logo Section */}
          <div className="flex items-center justify-between pb-6 border-b border-slate-100 dark:border-slate-800/80">
            <div className="flex items-center gap-2.5">
              <div className="h-8.5 w-8.5 rounded-lg bg-gradient-to-tr from-primary-600 to-accent-400 flex items-center justify-center shadow-lg shadow-primary-500/20">
                <Shield className="h-4.5 w-4.5 text-white" />
              </div>
              <span className="text-lg font-bold tracking-tight bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
                MedNexus <span className="text-primary-500 font-extrabold">AI</span>
              </span>
            </div>
            <button 
              onClick={() => setIsOpen(false)} 
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* User Profile Summary */}
          <div className="mt-6 p-4 rounded-2xl bg-gradient-to-br from-primary-50/50 to-accent-50/20 dark:from-slate-800/30 dark:to-slate-900/30 border border-primary-100/30 dark:border-slate-800/50 flex items-center gap-3">
            {user.photo ? (
              <img src={user.photo} alt={user.fullName} className="h-10 w-10 rounded-full object-cover border border-primary-500/30" />
            ) : (
              <div className="h-10 w-10 rounded-full bg-primary-100 dark:bg-slate-800 flex items-center justify-center text-primary-600 dark:text-cyan-400 font-bold">
                {user.fullName.charAt(0)}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-semibold truncate text-slate-800 dark:text-slate-200">{user.fullName}</h4>
              <p className="text-xs text-slate-400 capitalize flex items-center gap-1.5 mt-0.5">
                {user.role === 'admin' && <Lock className="h-3 w-3 text-red-500" />}
                {user.role} Account
              </p>
            </div>
          </div>

          {/* Nav Items */}
          <nav className="mt-8 flex-1 space-y-1.5 overflow-y-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.name}
                  to={item.path}
                  end
                  onClick={() => setIsOpen(false)}
                  className={({ isActive }) => 
                    `flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                      isActive 
                        ? 'bg-gradient-to-r from-primary-50 to-primary-100/50 text-primary-600 dark:from-primary-950/40 dark:to-primary-900/10 dark:text-cyan-400 border-l-2 border-primary-500' 
                        : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-50/50 dark:hover:bg-slate-800/30'
                    }`
                  }
                >
                  <Icon className="h-4.5 w-4.5" />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}
          </nav>

          {/* Footer Actions */}
          <div className="pt-6 border-t border-slate-100 dark:border-slate-800/80 space-y-1">
            <button 
              onClick={handleLogout}
              className="flex w-full items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium text-slate-500 hover:text-red-500 dark:text-slate-400 dark:hover:text-red-400 hover:bg-red-50/50 dark:hover:bg-red-950/20 transition-all duration-200"
            >
              <LogOut className="h-4.5 w-4.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
