import React, { useState, useEffect } from 'react';
import { useMedicalRecords } from '../context/MedicalRecordContext';
import { useAuth } from '../context/AuthContext';
import { getAuditLogs, getConsentRequests } from '../services/db';
import { 
  Building2, 
  Search, 
  ShieldAlert, 
  UserPlus, 
  Clock, 
  CheckCircle, 
  FileText,
  AlertTriangle,
  ArrowRight,
  Calendar,
  Users,
  QrCode,
  Bell,
  HeartPulse,
  TrendingUp,
  DollarSign,
  Plus
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export const DoctorDashboard: React.FC = () => {
  const { user } = useAuth();
  const { connections, consentRequests } = useMedicalRecords();
  const navigate = useNavigate();
  const [recentAudits, setRecentAudits] = useState<any[]>([]);

  useEffect(() => {
    if (user) {
      const logs = getAuditLogs().filter(l => 
        l.actorName === user.fullName || 
        l.details.includes(user.fullName)
      );
      setRecentAudits(logs.slice(0, 5));
    }
  }, [user, connections]);

  if (!user || user.role !== 'doctor') return null;

  // Compute stats
  const activePatients = connections.filter(c => c.status === 'active').length;
  const pendingRequests = getConsentRequests().filter(r => r.status === 'pending').length;
  
  // Dashboard Metrics
  const kpiCards = [
    { title: "Today's Appointments", value: "3 Scheduled", icon: Calendar, color: "from-blue-500/10 to-blue-500/5 text-blue-500 border-blue-500/20", path: "/dashboard/doctor/appointments" },
    { title: "Pending QR Requests", value: `${pendingRequests} Requests`, icon: QrCode, color: "from-amber-500/10 to-amber-500/5 text-amber-500 border-amber-500/20", path: "/dashboard/doctor/qr-requests" },
    { title: "Trusted Patients", value: `${activePatients} Connected`, icon: Users, color: "from-emerald-500/10 to-emerald-500/5 text-emerald-500 border-emerald-500/20", path: "/dashboard/doctor/trusted-patients" },
    { title: "Active ER Cases", value: "1 Active", icon: ShieldAlert, color: "from-rose-500/10 to-rose-500/5 text-rose-500 border-rose-500/20", path: "/dashboard/doctor/emergencies" },
    { title: "Unread Notifications", value: "4 New", icon: Bell, color: "from-indigo-500/10 to-indigo-500/5 text-indigo-500 border-indigo-500/20", path: "/dashboard/doctor/notifications" },
    { title: "Vital Health Alerts", value: "2 Warning", icon: HeartPulse, color: "from-rose-500/10 to-rose-500/5 text-rose-500 border-rose-500/20", path: "/dashboard/doctor/monitoring" },
    { title: "Recent Consultations", value: "12 Completed", icon: FileText, color: "from-cyan-500/10 to-cyan-500/5 text-cyan-500 border-cyan-500/20", path: "/dashboard/doctor/patients" },
    { title: "Today's Clinical Revenue", value: "$450.00", icon: DollarSign, color: "from-emerald-500/10 to-emerald-500/5 text-emerald-500 border-emerald-500/20", path: "/dashboard/doctor/analytics" }
  ];

  const quickActions = [
    { label: "Search Patient Vault", desc: "Lookup file index & override keys", icon: Search, path: "/dashboard/doctor/patients", bg: "bg-primary-600 hover:bg-primary-500 text-white" },
    { label: "Consultation Notes", desc: "Draft and finalize patient logs", icon: Plus, path: "/dashboard/doctor/notes", bg: "bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 dark:bg-darkCard dark:hover:bg-slate-850 dark:border-slate-800 dark:text-slate-350" },
    { label: "Digital Refill Prescriptions", desc: "Write electronic refill signatures", icon: FileText, path: "/dashboard/doctor/prescriptions", bg: "bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 dark:bg-darkCard dark:hover:bg-slate-850 dark:border-slate-800 dark:text-slate-350" },
    { label: "Triage Emergency Bypass", desc: "Admit critical override patients", icon: ShieldAlert, path: "/dashboard/doctor/emergencies", bg: "bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 dark:bg-darkCard dark:hover:bg-slate-850 dark:border-slate-800 dark:text-slate-350" }
  ];

  return (
    <div className="space-y-8 font-sans">
      {/* Welcome Banner */}
      <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-44 h-44 bg-gradient-to-br from-primary-400/10 to-accent-400/10 rounded-full blur-2xl"></div>
        <div className="space-y-1 relative z-10">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Welcome back, {user.fullName}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Attending Clinician at **{(user as any).hospitalName || 'Metro General Hospital'}**. You have {activePatients} active patient vaults linked.
          </p>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <Link 
              key={idx}
              to={kpi.path}
              className="p-5 rounded-2xl border border-slate-200/50 dark:border-slate-800/80 bg-white dark:bg-darkCard hover:bg-slate-50/50 dark:hover:bg-slate-850/30 transition-all shadow-sm flex items-start justify-between group"
            >
              <div>
                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">{kpi.title}</span>
                <span className="text-lg sm:text-xl font-bold text-slate-855 dark:text-white block mt-1.5">{kpi.value}</span>
              </div>
              <div className={`h-10 w-10 rounded-xl bg-gradient-to-b ${kpi.color} flex items-center justify-center group-hover:scale-105 transition-transform`}>
                <Icon className="h-5 w-5" />
              </div>
            </Link>
          );
        })}
      </div>

      {/* Quick Actions Panel */}
      <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/80 bg-white dark:bg-darkCard shadow-sm space-y-4">
        <h3 className="font-extrabold text-xs uppercase tracking-wider text-slate-855 dark:text-slate-200">Clinical Shortcuts</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {quickActions.map((act, idx) => {
            const Icon = act.icon;
            return (
              <button
                key={idx}
                onClick={() => navigate(act.path)}
                className={`p-4 rounded-2xl text-left flex flex-col justify-between h-28 hover:scale-[1.01] transition-all ${act.bg}`}
              >
                <div className="h-8.5 w-8.5 rounded-lg bg-slate-100/10 backdrop-blur-md flex items-center justify-center">
                  <Icon className="h-4.5 w-4.5" />
                </div>
                <div>
                  <span className="text-xs font-bold block">{act.label}</span>
                  <span className="text-[9px] opacity-70 block mt-0.5 leading-snug">{act.desc}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Recent Activity Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Activity logs */}
        <div className="lg:col-span-8 p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/80 bg-white dark:bg-darkCard shadow-sm space-y-5">
          <div className="pb-3 border-b border-slate-100 dark:border-slate-850 flex items-center justify-between">
            <h3 className="font-extrabold text-xs uppercase tracking-wider text-slate-855 dark:text-slate-200">Recent Practitioner Actions</h3>
          </div>

          <div className="space-y-4">
            {recentAudits.length === 0 ? (
              <p className="text-center py-6 text-xs text-slate-400">No logs generated during this session.</p>
            ) : (
              recentAudits.map((log) => (
                <div key={log.id} className="p-3.5 rounded-2xl bg-slate-50/50 dark:bg-slate-900/40 border border-slate-200/50 dark:border-slate-850 text-xs flex justify-between items-start gap-4">
                  <div className="space-y-1">
                    <span className="font-bold text-slate-700 dark:text-slate-350 block">{log.action}</span>
                    <p className="text-slate-500 dark:text-slate-400 leading-relaxed font-sans">{log.details}</p>
                  </div>
                  <span className="text-[10px] text-slate-400 whitespace-nowrap block pt-0.5 flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* ER Overview Alert */}
        <div className="lg:col-span-4 p-6 rounded-3xl border border-rose-250/20 bg-rose-500/5 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-rose-700 dark:text-rose-400">
            <ShieldAlert className="h-5 w-5 animate-bounce" />
            <h4 className="font-bold text-xs uppercase tracking-wider">Active ER Bypass Alert</h4>
          </div>
          <p className="text-xs text-slate-655 dark:text-slate-350 leading-relaxed font-sans">
            "A critical patient has been admitted to Ward 4 with an emergency ledger token bypass override. You are whitelisted for 4 hours to write notes and configure ICE contact updates."
          </p>
          <button 
            onClick={() => navigate('/dashboard/doctor/emergencies')}
            className="w-full py-2 bg-rose-650 hover:bg-rose-600 text-white rounded-xl text-xs font-bold text-center block shadow-sm shadow-rose-500/10"
          >
            Review ER Case
          </button>
        </div>
      </div>
    </div>
  );
};
