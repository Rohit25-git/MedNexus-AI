import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useMedicalRecords } from '../context/MedicalRecordContext';
import { getAuditLogs, getUsers } from '../services/db';
import { 
  FileText, 
  UserCheck, 
  Heart, 
  Calendar, 
  QrCode, 
  ShieldAlert, 
  ShieldCheck, 
  Activity, 
  Plus, 
  ArrowRight,
  TrendingUp,
  Clock,
  Sparkles
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export const PatientDashboard: React.FC = () => {
  const { user } = useAuth();
  const { records, connections, vitals } = useMedicalRecords();
  const navigate = useNavigate();
  const [recentAudits, setRecentAudits] = useState<any[]>([]);

  useEffect(() => {
    if (user) {
      const logs = getAuditLogs();
      const patientLogs = logs.filter(l => 
        l.actorName === user.fullName || 
        l.details.includes(user.fullName) || 
        l.details.includes(user.id)
      );
      setRecentAudits(patientLogs.slice(0, 5));
    }
  }, [user, records, connections, vitals]);

  if (!user || user.role !== 'patient') return null;

  // KPIs calculations
  const totalReports = records.length;
  const activeDoctors = connections.filter(c => c.status === 'active').length;
  
  // Health Score (calculated dynamically or default)
  const latestVital = vitals[vitals.length - 1];
  let healthScore = 78;
  if (latestVital) {
    const hrNormal = latestVital.heartRate >= 60 && latestVital.heartRate <= 90;
    const bpNormal = latestVital.bloodPressureSys >= 110 && latestVital.bloodPressureSys <= 130;
    const sugarNormal = latestVital.bloodSugar ? (latestVital.bloodSugar >= 80 && latestVital.bloodSugar <= 110) : true;
    if (hrNormal) healthScore += 6;
    if (bpNormal) healthScore += 8;
    if (sugarNormal) healthScore += 8;
  }
  
  const upcomingAppointments = 1; // Default sandbox upcoming appointment
  const recentQrShares = connections.filter(c => c.status === 'active' && c.permissions.includes('read_records')).length;
  const emergencyProfileStatus = (user as any).emergencyContact?.name ? 'Complete' : 'Needs Review';
  const insuranceStatus = (user as any).insuranceStatus === 'insured' ? 'Active' : 'Uninsured';
  const monitoringStreak = vitals.length; // Number of days logged

  const kpiCards = [
    { title: "Total Reports", value: `${totalReports} Files`, icon: FileText, color: "from-blue-500/10 to-blue-500/5 text-blue-500 border-blue-500/20", path: "/dashboard/patient/records" },
    { title: "Trusted Doctors", value: `${activeDoctors} Linked`, icon: UserCheck, color: "from-emerald-500/10 to-emerald-500/5 text-emerald-500 border-emerald-500/20", path: "/dashboard/patient/doctors" },
    { title: "Health Score", value: `${healthScore}/100`, icon: Heart, color: "from-rose-500/10 to-rose-500/5 text-rose-500 border-rose-500/20", path: "/dashboard/patient/vitals" },
    { title: "Appointments", value: `${upcomingAppointments} Pending`, icon: Calendar, color: "from-indigo-500/10 to-indigo-500/5 text-indigo-500 border-indigo-500/20", path: "/dashboard/patient/appointments" },
    { title: "Active QR Keys", value: `${recentQrShares} Active`, icon: QrCode, color: "from-cyan-500/10 to-cyan-500/5 text-cyan-500 border-cyan-500/20", path: "/dashboard/patient/qr-sharing" },
    { title: "Emergency Status", value: emergencyProfileStatus, icon: ShieldAlert, color: emergencyProfileStatus === 'Complete' ? "from-emerald-500/10 to-emerald-500/5 text-emerald-500 border-emerald-500/20" : "from-amber-500/10 to-amber-500/5 text-amber-500 border-amber-500/20", path: "/dashboard/patient/emergency" },
    { title: "Insurance Cover", value: insuranceStatus, icon: ShieldCheck, color: insuranceStatus === 'Active' ? "from-emerald-500/10 to-emerald-500/5 text-emerald-500 border-emerald-500/20" : "from-slate-500/10 to-slate-500/5 text-slate-500 border-slate-500/20", path: "/dashboard/patient/emergency" },
    { title: "Monitoring Streak", value: `${monitoringStreak} Days`, icon: Activity, color: "from-orange-500/10 to-orange-500/5 text-orange-500 border-orange-500/20", path: "/dashboard/patient/vitals" },
  ];

  const quickActions = [
    { label: "Upload Report", desc: "Drag & drop files", icon: Plus, path: "/dashboard/patient/records", bg: "bg-primary-600 hover:bg-primary-500 text-white" },
    { label: "Generate QR Key", desc: "Select files & timers", icon: QrCode, path: "/dashboard/patient/qr-sharing", bg: "bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 dark:bg-darkCard dark:hover:bg-slate-850 dark:border-slate-800 dark:text-slate-350" },
    { label: "Link Family Doctor", desc: "Search and authorise", icon: UserCheck, path: "/dashboard/patient/doctors", bg: "bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 dark:bg-darkCard dark:hover:bg-slate-850 dark:border-slate-800 dark:text-slate-350" },
    { label: "Add Vitals Data", desc: "BP, glucose, heart rate", icon: Activity, path: "/dashboard/patient/vitals", bg: "bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 dark:bg-darkCard dark:hover:bg-slate-850 dark:border-slate-800 dark:text-slate-350" },
    { label: "Book Consultation", desc: "Video or physical slot", icon: Calendar, path: "/dashboard/patient/appointments", bg: "bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 dark:bg-darkCard dark:hover:bg-slate-850 dark:border-slate-800 dark:text-slate-350" },
    { label: "Emergency Profile", desc: "Configure medical alerts", icon: ShieldAlert, path: "/dashboard/patient/emergency", bg: "bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 dark:bg-darkCard dark:hover:bg-slate-850 dark:border-slate-800 dark:text-slate-350" }
  ];

  return (
    <div className="space-y-8 font-sans">
      {/* Welcome banner */}
      <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-44 h-44 bg-gradient-to-br from-primary-400/10 to-accent-400/10 rounded-full blur-2xl"></div>
        <div className="space-y-1 relative z-10">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Secure Health Ledger: {user.fullName}
            </h1>
            <select
              className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard text-[9px] font-extrabold text-slate-500 cursor-pointer outline-none max-w-[150px]"
              onChange={(e) => alert(`Switched dashboard view to: ${e.target.value}`)}
            >
              <option value="Self">Switch: Self</option>
              <option value="Child">Switch: Rohit Jr (Child)</option>
              <option value="Elderly Parent">Switch: Robert (Parent)</option>
            </select>
          </div>
          <p className="text-sm text-slate-550 dark:text-slate-400">
            MedNexus AI has organized your timeline. You have granted active permissions to {activeDoctors} specialists.
          </p>
        </div>
        
        <Link 
          to="/dashboard/patient/ai-assistant"
          className="px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-primary-600 to-accent-600 hover:from-primary-500 hover:to-accent-500 shadow-lg flex items-center gap-1.5 transition-all relative z-10 glow-cyan"
        >
          <Sparkles className="h-4 w-4" />
          <span>Ask AI Companion</span>
        </Link>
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
                <span className="text-lg sm:text-xl font-bold text-slate-850 dark:text-white block mt-1.5">{kpi.value}</span>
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
        <h3 className="font-extrabold text-xs uppercase tracking-wider text-slate-850 dark:text-slate-200">Quick Actions</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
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

      {/* Recent Activity Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Activity Ledger (Left Column) */}
        <div className="lg:col-span-8 p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/80 bg-white dark:bg-darkCard shadow-sm space-y-5">
          <div className="pb-3 border-b border-slate-100 dark:border-slate-850 flex items-center justify-between">
            <h3 className="font-extrabold text-xs uppercase tracking-wider text-slate-855 dark:text-slate-200">Security Audit Logs</h3>
            <Link to="/dashboard/patient/access-history" className="text-xs text-primary-500 hover:underline">View Access History</Link>
          </div>

          <div className="space-y-4">
            {recentAudits.length === 0 ? (
              <p className="text-center py-6 text-xs text-slate-400">No recent ledger events logged.</p>
            ) : (
              recentAudits.map((log) => (
                <div key={log.id} className="p-3.5 rounded-2xl bg-slate-50/50 dark:bg-slate-900/40 border border-slate-200/50 dark:border-slate-850 text-xs flex justify-between items-start gap-4">
                  <div className="space-y-1">
                    <span className="font-bold text-slate-700 dark:text-slate-300 block">{log.action}</span>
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

        {/* Info panel / Streak tips (Right Column) */}
        <div className="lg:col-span-4 p-6 rounded-3xl border border-amber-250/20 bg-amber-500/5 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400">
            <TrendingUp className="h-5 w-5 animate-bounce" />
            <h4 className="font-bold text-xs uppercase tracking-wider">Health Tip of the Day</h4>
          </div>
          <p className="text-xs text-slate-650 dark:text-slate-350 leading-relaxed font-sans">
            "Your blood pressure trend shows slight elevation during morning hours. Ensure daily vital logs are entered consistently. Try limiting dietary sodium intake to under 2,000 mg today to support normal cardiovascular function."
          </p>
          <div className="pt-3 border-t border-amber-200/25 text-[10px] text-slate-450 flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-emerald-500" />
            <span>Encrypted under Patient Vault Guidelines</span>
          </div>
        </div>

      </div>

    </div>
  );
};
