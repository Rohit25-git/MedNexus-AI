import React, { useState, useEffect } from 'react';
import { Outlet, Navigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Sidebar } from '../components/Sidebar';
import { Menu, Bell, Shield, Sun, Moon } from 'lucide-react';
import { getAuditLogs } from '../services/db';

export const DashboardLayout: React.FC = () => {
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [recentAudits, setRecentAudits] = useState<any[]>([]);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark' || 
      (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches);
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  useEffect(() => {
    // Load notifications from audit log
    if (user) {
      const logs = getAuditLogs();
      if (user.role === 'patient') {
        // filter logs involving this patient's records or consent
        setRecentAudits(logs.filter(l => l.actorName === user.fullName || l.details.includes(user.fullName) || l.details.includes(user.id)).slice(0, 5));
      } else if (user.role === 'doctor') {
        setRecentAudits(logs.filter(l => l.actorName === user.fullName).slice(0, 5));
      } else {
        setRecentAudits(logs.slice(0, 5));
      }
    }
  }, [user, showNotifications]);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const toggleDarkMode = () => setIsDarkMode(!isDarkMode);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-darkBg transition-colors duration-200 text-slate-800 dark:text-slate-100 flex">
      {/* Sidebar Navigation */}
      <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col lg:pl-72 min-w-0">
        
        {/* Dashboard Topbar */}
        <header className="sticky top-0 z-30 h-16 sm:h-20 border-b border-slate-200/50 dark:border-slate-800/40 bg-white/80 dark:bg-darkBg/60 backdrop-blur-md flex items-center justify-between px-4 sm:px-8">
          {/* Mobile menu trigger */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border border-emerald-100/50 dark:border-emerald-950/50">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              Secure Connection
            </span>
          </div>

          {/* Topbar Utility Actions */}
          <div className="flex items-center gap-3">
            {/* Dark Mode Toggle */}
            <button 
              onClick={toggleDarkMode}
              className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
            >
              {isDarkMode ? <Sun className="h-4.5 w-4.5 text-yellow-500" /> : <Moon className="h-4.5 w-4.5 text-slate-500" />}
            </button>

            {/* Notifications Drawer Toggle */}
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors relative"
              >
                <Bell className="h-4.5 w-4.5" />
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-primary-500"></span>
              </button>

              {showNotifications && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowNotifications(false)} />
                  <div className="absolute right-0 mt-3 w-80 sm:w-96 z-50 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard shadow-2xl p-5 animate-float-short">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                      <h4 className="font-semibold text-sm text-slate-850 dark:text-slate-200">Compliance & Security Logs</h4>
                      <Link to="/dashboard/patient/consent" onClick={() => setShowNotifications(false)} className="text-xs text-primary-500 hover:underline">View all</Link>
                    </div>
                    <div className="mt-4 space-y-3">
                      {recentAudits.length === 0 ? (
                        <p className="text-xs text-slate-400 text-center py-4">No recent notification logs.</p>
                      ) : (
                        recentAudits.map((log) => (
                          <div key={log.id} className="text-xs border-b border-slate-50 dark:border-slate-800/40 pb-2.5 last:border-0 last:pb-0">
                            <div className="flex items-center justify-between text-slate-400">
                              <span className="font-medium text-slate-600 dark:text-slate-350">{log.action}</span>
                              <span>{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                            </div>
                            <p className="text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{log.details}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Simple Logo backup on Desktop topbar */}
            <div className="h-10 w-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center border border-slate-200/50 dark:border-slate-800">
              <Shield className="h-5 w-5 text-primary-500" />
            </div>
          </div>
        </header>

        {/* Content Wrapper */}
        <main className="flex-1 overflow-y-auto px-4 sm:px-8 py-6 sm:py-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
