import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getAuditLogs, getUsers } from '../services/db';
import { DoctorProfile, AuditLog } from '../types';
import { 
  Building2, 
  Users, 
  ShieldAlert, 
  CheckCircle, 
  Clock, 
  FileText,
  AlertTriangle,
  Calendar,
  Bed,
  Layers,
  Activity,
  History
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export const HospitalDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [staff, setStaff] = useState<DoctorProfile[]>([]);
  const [emergencyLogs, setEmergencyLogs] = useState<AuditLog[]>([]);

  useEffect(() => {
    if (user) {
      // Find all doctors registered under this hospital name
      const allUsers = getUsers();
      const docs = allUsers.filter(u => u.role === 'doctor') as DoctorProfile[];
      setStaff(docs);

      // Load ER/emergency bypass logs
      const logs = getAuditLogs();
      const erLogs = logs.filter(l => l.category === 'emergency' || l.action.toLowerCase().includes('emergency'));
      setEmergencyLogs(erLogs);
    }
  }, [user]);

  if (!user || user.role !== 'hospital') return null;

  // Hospital Stats
  const totalDoctors = staff.length;
  const erQueueCount = 1; // Rohit Jenkins
  const occupiedBeds = "14 / 50 Beds";
  const todayAdmissions = 4;
  const avgWaitTime = "12 Minutes";
  const criticalCases = 1;

  const kpis = [
    { title: "Today's Admissions", value: `${todayAdmissions} Admitted`, icon: Calendar, color: "from-blue-500/10 to-blue-500/5 text-blue-500 border-blue-500/20", path: "/dashboard/hospital/admissions" },
    { title: "Emergency Patients", value: `${erQueueCount} Triaged`, icon: ShieldAlert, color: "from-rose-500/10 to-rose-500/5 text-rose-500 border-rose-500/20", path: "/dashboard/hospital/emergency" },
    { title: "Doctors Available", value: `${totalDoctors} Roster`, icon: Users, color: "from-emerald-500/10 to-emerald-500/5 text-emerald-500 border-emerald-500/20", path: "/dashboard/hospital/doctors" },
    { title: "Beds Occupancy Index", value: occupiedBeds, icon: Bed, color: "from-indigo-500/10 to-indigo-500/5 text-indigo-500 border-indigo-500/20", path: "/dashboard/hospital/patients" },
    { title: "Avg Waiting Time", value: avgWaitTime, icon: Clock, color: "from-cyan-500/10 to-cyan-500/5 text-cyan-500 border-cyan-500/20", path: "/dashboard/hospital/analytics" },
    { title: "Critical ER Cases", value: `${criticalCases} Cases`, icon: AlertTriangle, color: "from-amber-500/10 to-amber-500/5 text-amber-500 border-amber-500/20", path: "/dashboard/hospital/emergency" }
  ];

  const departmentSectors = [
    { name: "Emergency Ward", beds: "12/15", status: "High Triage Load" },
    { name: "Cardiology Unit", beds: "4/8", status: "Stable" },
    { name: "Intensive Care (ICU)", beds: "5/6", status: "Critical Ratios" },
    { name: "Radiology Unit", beds: "N/A", status: "Operational" }
  ];

  return (
    <div className="space-y-8 font-sans">
      {/* Header */}
      <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-44 h-44 bg-gradient-to-br from-primary-400/10 to-accent-400/10 rounded-full blur-2xl"></div>
        <div className="space-y-1 relative z-10">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
            <Building2 className="h-7.5 w-7.5 text-primary-500" />
            Hospital Administration Portal
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Node: **{(user as any).hospitalName || 'Metro General Hospital'}** &bull; Registry License Code: **{(user as any).licenseNumber || 'HOSP-METRO-09A'}**
          </p>
        </div>
      </div>

      {/* KPIs Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {kpis.map((kpi, idx) => {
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

      {/* Hospital Live Dashboard (Operational Command Station) */}
      <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/80 bg-white dark:bg-darkCard shadow-sm space-y-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary-500/5 rounded-full blur-xl pointer-events-none"></div>
        
        {/* Banner Title */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-850">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <h3 className="font-extrabold text-xs uppercase tracking-wider text-slate-800 dark:text-slate-200">Live Hospital Command Board</h3>
          </div>
          <span className="text-[9px] font-bold text-slate-400 font-mono">Auto-refreshing &bull; Live Ledger sync</span>
        </div>

        {/* Live Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
          
          {/* 1. Emergency Triage Queue */}
          <div className="space-y-3.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Live Emergency Triage Queue</span>
            <div className="grid grid-cols-2 gap-2">
              <div className="p-3 rounded-2xl bg-rose-500/5 border border-rose-500/10 flex justify-between items-center">
                <span className="font-semibold text-rose-600 dark:text-rose-455">Critical</span>
                <span className="h-5 px-2 rounded-lg bg-rose-500 text-white font-bold text-[10px] flex items-center justify-center animate-pulse">2</span>
              </div>
              <div className="p-3 rounded-2xl bg-amber-500/5 border border-amber-500/10 flex justify-between items-center">
                <span className="font-semibold text-amber-600 dark:text-amber-455">High</span>
                <span className="h-5 px-2 rounded-lg bg-amber-500 text-white font-bold text-[10px] flex items-center justify-center">4</span>
              </div>
              <div className="p-3 rounded-2xl bg-yellow-500/5 border border-yellow-500/10 flex justify-between items-center">
                <span className="font-semibold text-yellow-600 dark:text-yellow-455">Medium</span>
                <span className="h-5 px-2 rounded-lg bg-yellow-500 text-slate-900 font-bold text-[10px] flex items-center justify-center">9</span>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/30 border border-slate-150 dark:border-slate-850 flex justify-between items-center">
                <span className="font-semibold text-slate-500 dark:text-slate-400">Low Priority</span>
                <span className="h-5 px-2 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-350 font-bold text-[10px] flex items-center justify-center">15</span>
              </div>
            </div>
          </div>

          {/* 2. Beds & Staff Ratios */}
          <div className="space-y-3.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Capacity & Resources Ratios</span>
            <div className="space-y-3">
              {/* Beds */}
              <div className="space-y-1">
                <div className="flex justify-between text-[10px]">
                  <span className="font-bold text-slate-650 dark:text-slate-300">Beds Occupancy (85%)</span>
                  <span className="text-slate-400">102 Occupied / 18 Available</span>
                </div>
                <div className="w-full h-2 bg-slate-100 dark:bg-slate-850 rounded-full overflow-hidden">
                  <div className="h-full bg-primary-500 rounded-full" style={{ width: '85%' }}></div>
                </div>
              </div>
              
              {/* Doctors */}
              <div className="p-3 rounded-2xl bg-slate-50/50 dark:bg-slate-900/20 border border-slate-150 dark:border-slate-850 flex justify-between items-center">
                <div>
                  <span className="font-bold text-slate-700 dark:text-slate-350 block">Clinicians on Duty</span>
                  <span className="text-[9px] text-slate-400 block mt-0.5">Active physical attendance registry</span>
                </div>
                <span className="text-sm font-black text-primary-555 dark:text-cyan-400">18 Doctors</span>
              </div>
            </div>
          </div>

          {/* 3. Daily Traffic flows */}
          <div className="space-y-3.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Today's Traffic flows</span>
            <div className="grid grid-cols-2 gap-2">
              <div className="p-3.5 rounded-2xl bg-emerald-500/5 border border-emerald-500/10 text-center">
                <span className="text-[9px] font-bold text-emerald-600 dark:text-emerald-455 uppercase block">Admissions</span>
                <span className="text-xl font-extrabold text-slate-855 dark:text-white block mt-1">64</span>
                <span className="text-[8px] text-slate-400 block mt-0.5">&uarr; 12% vs yesterday</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-blue-500/5 border border-blue-500/10 text-center">
                <span className="text-[9px] font-bold text-blue-600 dark:text-blue-455 uppercase block">Discharges</span>
                <span className="text-xl font-extrabold text-slate-855 dark:text-white block mt-1">51</span>
                <span className="text-[8px] text-slate-400 block mt-0.5">&darr; 4% vs yesterday</span>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Main Grid: Departments Status & Overrides */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Department Roster list */}
        <div className="lg:col-span-6 p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/80 bg-white dark:bg-darkCard shadow-sm space-y-4">
          <div className="pb-3 border-b border-slate-100 dark:border-slate-850">
            <h3 className="font-extrabold text-xs uppercase tracking-wider text-slate-855 dark:text-slate-200">Department Status Grid</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {departmentSectors.map((d, i) => (
              <div key={i} className="p-3.5 rounded-2xl bg-slate-50/50 dark:bg-slate-900/40 border border-slate-150 dark:border-slate-850 text-xs">
                <span className="font-bold text-slate-700 dark:text-slate-350 block">{d.name}</span>
                <span className="text-[10px] text-slate-400 mt-1 block">Beds Occupancy: {d.beds}</span>
                <span className="text-[9px] font-bold text-primary-500 mt-0.5 block">{d.status}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Emergency bypass audit alerts */}
        <div className="lg:col-span-6 p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/80 bg-white dark:bg-darkCard shadow-sm space-y-5">
          <div className="pb-3 border-b border-slate-100 dark:border-slate-850 flex items-center justify-between">
            <h3 className="font-extrabold text-xs uppercase tracking-wider text-slate-855 dark:text-slate-200">ER Override Audits</h3>
            <Link to="/dashboard/hospital/emergency" className="text-xs text-primary-500 hover:underline">Manage Queue</Link>
          </div>

          <div className="space-y-3.5">
            {emergencyLogs.length === 0 ? (
              <p className="text-center py-6 text-xs text-slate-400">No emergency bypasses reported.</p>
            ) : (
              emergencyLogs.slice(0, 3).map((log) => (
                <div key={log.id} className="p-3 rounded-2xl bg-rose-500/5 border border-rose-250/20 text-xs space-y-1">
                  <div className="flex justify-between items-center text-[9px] text-rose-500 font-bold uppercase">
                    <span>{log.action}</span>
                    <span>{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <p className="text-slate-655 dark:text-slate-350 leading-relaxed font-sans">{log.details}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
