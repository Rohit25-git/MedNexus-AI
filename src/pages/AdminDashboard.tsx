import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getAuditLogs, getUsers, saveUser, addAuditLog } from '../services/db';
import { AuditLog, UserProfile, PatientProfile, DoctorProfile, HospitalProfile } from '../types';
import { 
  Shield, 
  UserCheck, 
  History, 
  Database, 
  Search, 
  Check, 
  Activity,
  Server,
  Lock,
  Building,
  Users,
  Building2,
  Cpu,
  Settings,
  Globe,
  Sliders,
  DollarSign,
  Smartphone,
  Info,
  AlertTriangle,
  X,
  CreditCard
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line
} from 'recharts';

export const AdminDashboard: React.FC = () => {
  const { user } = useAuth();
  
  // Navigation State
  const [activeTab, setActiveTab] = useState('overview');

  // Stats State
  const [stats, setStats] = useState({ patients: 0, doctors: 0, hospitals: 0, logs: 0 });
  const [hospitalsList, setHospitalsList] = useState<HospitalProfile[]>([]);
  const [doctorsList, setDoctorsList] = useState<DoctorProfile[]>([]);
  const [patientsList, setPatientsList] = useState<PatientProfile[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

  // Search & Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('all');

  // AI Model Settings
  const [ocrModel, setOcrModel] = useState('paddleocr');
  const [llmModel, setLlmModel] = useState('qwen-2.5-7b');

  // System Configs
  const [sysLanguage, setSysLanguage] = useState('english');
  const [timezone, setTimezone] = useState('ist');
  const [smsGateway, setSmsGateway] = useState('twilio');
  const [maintenanceMode, setMaintenanceMode] = useState(false);

  // Government Integrations Configs
  const [abdmEnabled, setAbdmEnabled] = useState(false);
  const [abhaSync, setAbhaSync] = useState(false);
  const [eSanjeevani, setESanjeevani] = useState(false);

  // Insurance config
  const [insuranceProvider, setInsuranceProvider] = useState('Ayushman Bharat');

  // Active Sessions
  const [sessions, setSessions] = useState([
    { id: '1', device: 'Chrome / Windows 11', ip: '192.168.1.45', lastActive: 'Just now', location: 'New Delhi, IN' },
    { id: '2', device: 'Safari / iPhone 15', ip: '103.45.12.89', lastActive: '2 hours ago', location: 'Mumbai, IN' }
  ]);

  useEffect(() => {
    const allUsers = getUsers();
    const logs = getAuditLogs();

    setStats({
      patients: allUsers.filter(u => u.role === 'patient').length,
      doctors: allUsers.filter(u => u.role === 'doctor').length,
      hospitals: allUsers.filter(u => u.role === 'hospital').length,
      logs: logs.length
    });

    setHospitalsList(allUsers.filter(u => u.role === 'hospital') as HospitalProfile[]);
    setDoctorsList(allUsers.filter(u => u.role === 'doctor') as DoctorProfile[]);
    setPatientsList(allUsers.filter(u => u.role === 'patient') as PatientProfile[]);
    setAuditLogs(logs);
  }, []);

  if (!user || user.role !== 'admin') return null;

  // Manage Hospital Approvals
  const toggleHospitalVerify = (hId: string, currentStatus: boolean) => {
    const updatedList = hospitalsList.map(h => {
      if (h.id === hId) {
        const updated = { ...h, isVerified: !currentStatus };
        saveUser(updated);
        return updated;
      }
      return h;
    });
    setHospitalsList(updatedList);

    const match = hospitalsList.find(h => h.id === hId);
    if (match) {
      addAuditLog(
        currentStatus ? 'Suspend Hospital Affiliation' : 'Approve Hospital Affiliation',
        'system',
        user.fullName,
        'admin',
        `${currentStatus ? 'Suspended' : 'Approved'} license verification for ${match.hospitalName}.`
      );
    }
  };

  // Manage Doctor Approvals
  const toggleDoctorVerify = (dId: string, currentStatus: boolean) => {
    const updatedList = doctorsList.map(d => {
      if (d.id === dId) {
        const updated = { ...d, isVerified: !currentStatus };
        saveUser(updated);
        return updated;
      }
      return d;
    });
    setDoctorsList(updatedList);

    const match = doctorsList.find(d => d.id === dId);
    if (match) {
      addAuditLog(
        currentStatus ? 'Suspend Practitioner Account' : 'Verify Practitioner Registration',
        'system',
        user.fullName,
        'admin',
        `${currentStatus ? 'Suspended' : 'Verified'} clinical license registration for Dr. ${match.fullName}.`
      );
    }
  };

  // Revoke device session
  const revokeSession = (id: string) => {
    setSessions(prev => prev.filter(s => s.id !== id));
  };

  // Analytics Chart Data
  const usageData = [
    { name: 'Jul 6', activeUsers: 450, reports: 120, qrUsage: 80, erBypasses: 1 },
    { name: 'Jul 7', activeUsers: 512, reports: 180, qrUsage: 140, erBypasses: 2 },
    { name: 'Jul 8', activeUsers: 490, reports: 150, qrUsage: 110, erBypasses: 0 },
    { name: 'Jul 9', activeUsers: 580, reports: 220, qrUsage: 190, erBypasses: 3 },
    { name: 'Jul 10', activeUsers: 640, reports: 250, qrUsage: 220, erBypasses: 4 },
    { name: 'Jul 11', activeUsers: 410, reports: 140, qrUsage: 90, erBypasses: 1 }
  ];

  return (
    <div className="space-y-8 font-sans">
      
      {/* Welcome Banner */}
      <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-44 h-44 bg-gradient-to-br from-primary-400/10 to-accent-400/10 rounded-full blur-2xl"></div>
        <div className="space-y-1 relative z-10">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
            <Shield className="h-7 w-7 text-primary-500" />
            Super Admin Control Center
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            MedNexus AI Regional Ledger node. System state is healthy.
          </p>
        </div>
      </div>

      {/* Tabs navigation */}
      <div className="flex gap-1 border-b border-slate-100 dark:border-slate-800/80 overflow-x-auto pb-1.5 text-xs font-bold">
        {[
          { id: 'overview', label: 'Dashboard Overview', icon: Activity },
          { id: 'hospitals', label: 'Hospitals', icon: Building2 },
          { id: 'doctors', label: 'Doctors Roster', icon: Users },
          { id: 'patients', label: 'Patients', icon: UserCheck },
          { id: 'ai', label: 'AI Models', icon: Cpu },
          { id: 'integrations', label: 'Government Stack', icon: Globe },
          { id: 'security', label: 'Security & Sessions', icon: Lock },
          { id: 'settings', label: 'System Config', icon: Settings },
          { id: 'subscriptions', label: 'Pricing Plans', icon: CreditCard }
        ].map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 text-xs font-bold border-b-2 whitespace-nowrap flex items-center gap-1.5 transition-colors ${
                activeTab === tab.id
                  ? 'border-primary-500 text-primary-600 dark:text-cyan-400'
                  : 'border-transparent text-slate-400 hover:text-slate-655'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB CONTENT PAGES */}

      {/* 1. OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Metrics grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Patients', value: stats.patients, icon: UserCheck, color: 'from-blue-500/10 to-blue-500/5 text-blue-500 border-blue-500/20' },
              { label: 'Verified Clinicians', value: stats.doctors, icon: Users, color: 'from-emerald-500/10 to-emerald-500/5 text-emerald-500 border-emerald-500/20' },
              { label: 'Affiliated Hospitals', value: stats.hospitals, icon: Building2, color: 'from-indigo-500/10 to-indigo-500/5 text-indigo-500 border-indigo-500/20' },
              { label: 'Ledger Audit Trails', value: stats.logs, icon: History, color: 'from-cyan-500/10 to-cyan-500/5 text-cyan-500 border-cyan-500/20' }
            ].map((kpi, idx) => {
              const Icon = kpi.icon;
              return (
                <div key={idx} className="p-5 rounded-2xl border border-slate-200/50 dark:border-slate-805 bg-white dark:bg-darkCard flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">{kpi.label}</span>
                    <span className="text-lg sm:text-xl font-bold text-slate-855 dark:text-white block mt-1.5">{kpi.value}</span>
                  </div>
                  <div className={`h-9 w-9 rounded-xl bg-gradient-to-b ${kpi.color} flex items-center justify-center`}>
                    <Icon className="h-4.5 w-4.5" />
                  </div>
                </div>
              );
            })}
          </div>

          {/* System Health Statuses */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { label: 'Main API Server', val: 'Healthy', details: '99.98% uptime', status: 'healthy' },
              { label: 'PostgreSQL Database', val: 'Healthy', details: '20 connections pool', status: 'healthy' },
              { label: 'Redis Cache Layer', val: 'Running', details: '0.4ms latency', status: 'healthy' }
            ].map((s, idx) => (
              <div key={idx} className="p-4 rounded-2xl border border-slate-150 dark:border-slate-850 bg-slate-50/20 dark:bg-slate-900/10 flex justify-between items-center text-xs">
                <div>
                  <span className="font-bold text-slate-850 dark:text-slate-200 block">{s.label}</span>
                  <span className="text-[10px] text-slate-450 mt-0.5 block">{s.details}</span>
                </div>
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping"></span>
              </div>
            ))}
          </div>

          {/* Recharts Usage charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm space-y-4">
              <span className="text-[10px] font-bold text-slate-450 uppercase block">Platform Usage Trend</span>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={usageData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#88888820" />
                    <XAxis dataKey="name" stroke="#888888" fontSize={9} />
                    <YAxis stroke="#888888" fontSize={9} />
                    <Tooltip contentStyle={{ fontSize: 10 }} />
                    <Line type="monotone" dataKey="activeUsers" stroke="#4f46e5" strokeWidth={2.5} name="Daily Active Users" />
                    <Line type="monotone" dataKey="qrUsage" stroke="#10b981" strokeWidth={2} name="QR Keys Generated" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Audit ledger logs */}
            <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm space-y-4 max-h-[290px] overflow-y-auto">
              <span className="text-[10px] font-bold text-slate-450 uppercase block">Ledger Audit Trails</span>
              <div className="space-y-3">
                {auditLogs.slice(0, 4).map(log => (
                  <div key={log.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-150 dark:border-slate-850 text-[10px] flex justify-between items-start gap-3">
                    <div>
                      <strong className="block text-slate-800 dark:text-slate-300">{log.action} ({log.actorName})</strong>
                      <p className="text-slate-500 font-sans mt-0.5">{log.details}</p>
                    </div>
                    <span className="text-slate-400 whitespace-nowrap">{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. HOSPITALS TAB */}
      {activeTab === 'hospitals' && (
        <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm space-y-4">
          <span className="text-[10px] font-bold text-slate-455 uppercase block pb-2 border-b">Hospital registrations</span>
          
          <div className="space-y-3.5">
            {hospitalsList.map(h => (
              <div key={h.id} className="p-4 rounded-2xl bg-slate-50/50 dark:bg-slate-900/30 border border-slate-150 dark:border-slate-850 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-xs">
                <div className="space-y-1">
                  <h4 className="font-bold text-slate-800 dark:text-white leading-tight">{h.hospitalName}</h4>
                  <span className="text-[10px] text-slate-400 block">Licence: {h.licenseNumber} &bull; Admin: {h.adminName}</span>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => toggleHospitalVerify(h.id, h.isVerified)}
                    className={`px-3 py-1.5 rounded-lg font-bold text-[10px] uppercase tracking-wider ${
                      h.isVerified 
                        ? 'bg-rose-500/10 text-rose-600 hover:bg-rose-500/20' 
                        : 'bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20'
                    }`}
                  >
                    {h.isVerified ? 'Suspend License' : 'Verify & Approve'}
                  </button>
                  <button 
                    onClick={() => alert(`Assigned Premium Hospital Roster to ${h.hospitalName}`)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-[10px] font-bold text-slate-700 dark:text-slate-350"
                  >
                    Plan: Pro Enterprise
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. DOCTORS TAB */}
      {activeTab === 'doctors' && (
        <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm space-y-4">
          <span className="text-[10px] font-bold text-slate-455 uppercase block pb-2 border-b">Registered Practicioners</span>
          
          <div className="space-y-3.5">
            {doctorsList.map(d => (
              <div key={d.id} className="p-4 rounded-2xl bg-slate-50/50 dark:bg-slate-900/30 border border-slate-150 dark:border-slate-850 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-xs">
                <div className="space-y-1">
                  <h4 className="font-bold text-slate-800 dark:text-white leading-tight">{d.fullName}</h4>
                  <span className="text-[10px] text-slate-400 block">{d.specialization} &bull; Reg: {d.registrationNumber} &bull; Facility: {d.hospitalName}</span>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => toggleDoctorVerify(d.id, d.isVerified)}
                    className={`px-3 py-1.5 rounded-lg font-bold text-[10px] uppercase tracking-wider ${
                      d.isVerified 
                        ? 'bg-rose-500/10 text-rose-600 hover:bg-rose-500/20' 
                        : 'bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20'
                    }`}
                  >
                    {d.isVerified ? 'Suspend credentials' : 'Verify Practitioner'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. PATIENTS TAB */}
      {activeTab === 'patients' && (
        <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm space-y-4">
          <span className="text-[10px] font-bold text-slate-455 uppercase block pb-2 border-b">Patient Database Registry</span>
          
          <div className="space-y-3.5">
            {patientsList.map(p => (
              <div key={p.id} className="p-4 rounded-2xl bg-slate-50/50 dark:bg-slate-900/30 border border-slate-150 dark:border-slate-850 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-xs">
                <div className="space-y-1">
                  <h4 className="font-bold text-slate-800 dark:text-white leading-tight">{p.fullName}</h4>
                  <span className="text-[10px] text-slate-400 block">ID: {p.id} &bull; Blood: {p.bloodGroup} &bull; Insurance: {p.insuranceStatus}</span>
                </div>

                <button
                  onClick={() => alert(`Suspended user profile ${p.fullName} from registry.`)}
                  className="px-3 py-1.5 bg-rose-500/10 text-rose-650 hover:bg-rose-500/20 font-bold rounded-lg text-[10px] uppercase tracking-wider"
                >
                  Deactivate Profile
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. AI MODELS TAB */}
      {activeTab === 'ai' && (
        <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm space-y-6">
          <div>
            <h3 className="font-bold text-slate-855 dark:text-slate-200 text-xs uppercase tracking-wider">AI Model Selector Console</h3>
            <p className="text-[10px] text-slate-450 mt-0.5">Switch model pipelines for OCR extractions, summaries, or chat grounding.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
            {/* OCR Select */}
            <div className="space-y-2">
              <span className="font-bold block text-slate-450 uppercase text-[9px]">OCR Extraction Engine</span>
              <select
                value={ocrModel}
                onChange={(e) => setOcrModel(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-white dark:bg-darkCard outline-none"
              >
                <option value="paddleocr">PaddleOCR v4 (Local Embedded)</option>
                <option value="tesseract">Tesseract OCR (Fallback)</option>
                <option value="google_cloud_vision">Google Cloud Vision (API Cloud)</option>
              </select>
            </div>

            {/* LLM Model Select */}
            <div className="space-y-2">
              <span className="font-bold block text-slate-455 uppercase text-[9px]">TIMELINE & CHAT COGNITIVE LLM</span>
              <select
                value={llmModel}
                onChange={(e) => setLlmModel(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-white dark:bg-darkCard outline-none"
              >
                <option value="qwen-2.5-7b">Qwen 2.5 7B (Ollama Local)</option>
                <option value="llama3-8b">Llama 3 8B (Ollama Local)</option>
                <option value="openai_gpt4o">OpenAI GPT-4o (Cloud API)</option>
                <option value="gemini_pro">Google Gemini 1.5 Pro (Cloud API)</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* 6. GOVERNMENT INTEGRATIONS TAB */}
      {activeTab === 'integrations' && (
        <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm space-y-6">
          <div>
            <h3 className="font-bold text-slate-855 dark:text-slate-200 text-xs uppercase tracking-wider">Government Health Stack Adapters</h3>
            <p className="text-[10px] text-slate-450 mt-0.5">Toggle connections to ABDM sandbox gateways (disabled by default).</p>
          </div>

          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-250/20 text-amber-700 dark:text-amber-450 flex items-start gap-2.5 leading-relaxed font-sans">
              <Info className="h-5 w-5 flex-shrink-0 mt-0.5" />
              <p>
                <strong>Sandbox Credentials Notice:</strong> Government healthcare integrations utilize sandboxed simulators. No real patient data is pushed to Ayushman Bharat digital registries without active token authentication.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { id: 'abdm', label: 'ABDM Consent Manager Gateway', state: abdmEnabled, setter: setAbdmEnabled },
                { id: 'abha', label: 'ABHA Health ID Registry Verification', state: abhaSync, setter: setAbhaSync },
                { id: 'sanjeevani', label: 'eSanjeevani Teleconsultation link', state: eSanjeevani, setter: setESanjeevani }
              ].map(g => (
                <div key={g.id} className="p-4 rounded-2xl border border-slate-150 dark:border-slate-850 bg-slate-50/20 dark:bg-slate-900/10 flex justify-between items-center">
                  <div>
                    <span className="font-bold block text-slate-700 dark:text-slate-300 leading-snug">{g.label}</span>
                    <span className="text-[9px] text-slate-400 block mt-0.5">{g.state ? 'Adapter whitelisted' : 'Disabled'}</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={g.state}
                    onChange={(e) => {
                      g.setter(e.target.checked);
                      addAuditLog(
                        'Modify Integrations Settings',
                        'system',
                        user.fullName,
                        'admin',
                        `${g.state ? 'Disabled' : 'Enabled'} ABDM adapter ${g.label}.`
                      );
                    }}
                    className="rounded text-primary-500"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 7. SECURITY & SESSIONS TAB */}
      {activeTab === 'security' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Security details (Left Column) */}
          <div className="lg:col-span-8 p-6 rounded-3xl border border-slate-200/50 dark:border-slate-805 bg-white dark:bg-darkCard shadow-sm space-y-4">
            <h3 className="font-bold text-xs uppercase tracking-wider text-slate-800 dark:text-slate-200 pb-3 border-b border-slate-100 dark:border-slate-850">
              Active Admin Devices & Sessions
            </h3>

            <div className="space-y-3.5">
              {sessions.map(s => (
                <div key={s.id} className="p-3.5 rounded-2xl bg-slate-50/50 dark:bg-slate-900/30 border border-slate-150 dark:border-slate-850 text-xs flex justify-between items-center gap-3">
                  <div className="flex gap-3 items-center">
                    <Smartphone className="h-5 w-5 text-slate-400" />
                    <div>
                      <strong className="block text-slate-750 dark:text-slate-350">{s.device}</strong>
                      <span className="text-[10px] text-slate-400 block mt-0.5">IP: {s.ip} &bull; {s.location} &bull; {s.lastActive}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => revokeSession(s.id)}
                    className="px-2.5 py-1.5 border border-rose-250/20 text-rose-600 bg-rose-500/5 hover:bg-rose-500/10 font-bold rounded-lg text-[9px] uppercase"
                  >
                    Revoke Token
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Security Score (Right Column) */}
          <div className="lg:col-span-4 p-6 rounded-3xl border border-emerald-500/10 bg-emerald-500/5 shadow-sm space-y-4">
            <h4 className="font-bold text-xs uppercase tracking-wider text-emerald-600 dark:text-emerald-450">Ledger Security Score</h4>
            <span className="text-3xl font-black block tracking-tight text-emerald-500">98 / 100</span>
            <p className="text-xs text-slate-500 leading-relaxed font-sans">
              "System security score is critical-safe. No double-sig bypass warnings or unauthorized IP footprints detected in the ledger."
            </p>
          </div>
        </div>
      )}

      {/* 8. SYSTEM SETTINGS TAB */}
      {activeTab === 'settings' && (
        <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-805 bg-white dark:bg-darkCard shadow-sm space-y-5">
          <h3 className="font-bold text-xs uppercase tracking-wider text-slate-800 dark:text-slate-200 pb-3 border-b border-slate-100 dark:border-slate-850">
            System Parameters Configuration
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase block">Default System Language</label>
              <select
                value={sysLanguage}
                onChange={(e) => setSysLanguage(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none"
              >
                <option value="english">English</option>
                <option value="hindi">Hindi (हिंदी)</option>
                <option value="tamil">Tamil (தமிழ்)</option>
                <option value="telugu">Telugu (తెలుగు)</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase block">System Timezone</label>
              <select
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-805 bg-white dark:bg-darkCard outline-none text-slate-700 dark:text-slate-350"
              >
                <option value="ist">India Standard Time (IST)</option>
                <option value="utc">Coordinated Universal Time (UTC)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-3 border-t border-slate-100 dark:border-slate-800/40">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase block">Twilio SMS Gateway Configuration</label>
              <input
                type="text"
                value={smsGateway}
                onChange={(e) => setSmsGateway(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none"
              />
            </div>
            
            <div className="space-y-2 pt-5">
              <label className="flex items-center gap-2 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={maintenanceMode}
                  onChange={(e) => setMaintenanceMode(e.target.checked)}
                  className="rounded text-primary-500" 
                />
                <span className="font-bold text-slate-800 dark:text-slate-200">Activate System Maintenance Mode</span>
              </label>
            </div>
          </div>
        </div>
      )}

      {/* 9. SUBSCRIPTIONS TAB */}
      {activeTab === 'subscriptions' && (
        <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm space-y-6">
          <div className="text-center space-y-2">
            <h3 className="font-bold text-slate-855 dark:text-white text-base">Subscription Plans Catalog</h3>
            <p className="text-[10px] text-slate-450">Pricing models mapped to clinicians, hospital enterprises, and regional governments.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
            {[
              { title: "Free Basic", price: "$0.00", user: "Patients", features: ["10 whitelisted uploads", "ICE emergency token", "Self health graphs"] },
              { title: "Premium Patient", price: "$4.99/mo", user: "Patients", features: ["Unlimited secure files", "Wearable IoT synchronization", "Grounded AI Chat"] },
              { title: "Doctor Pro", price: "$49.00/mo", user: "Specialists", features: ["Unlimited whitelists", "Digital refill prescrip", "AI Doctor Assistant"] },
              { title: "Hospital Enterprise", price: "$499.00/mo", user: "Hospitals", features: ["Centralized ward beds tracker", "Unlimited triage bypasses", "Dedicated NGINX proxy"] }
            ].map((plan, idx) => (
              <div key={idx} className="p-5 rounded-2xl border border-slate-200 dark:border-slate-805 bg-slate-50/30 dark:bg-slate-900/10 flex flex-col justify-between h-72 text-center">
                <div className="space-y-2">
                  <span className="text-[9px] font-bold text-primary-500 uppercase tracking-widest block">{plan.title}</span>
                  <span className="text-2xl font-black text-slate-855 dark:text-white block">{plan.price}</span>
                  <span className="text-[10px] text-slate-400 block">For {plan.user}</span>
                  
                  <ul className="space-y-1.5 pt-3 text-[10px] text-slate-550 dark:text-slate-400 text-left list-disc list-inside">
                    {plan.features.map((f, i) => <li key={i} className="truncate">{f}</li>)}
                  </ul>
                </div>
                <button
                  onClick={() => alert(`Subscription simulation complete. Assigned plan: ${plan.title}`)}
                  className="w-full py-2 bg-primary-600 hover:bg-primary-500 text-white font-bold rounded-lg text-[10px] uppercase shadow-sm"
                >
                  Configure Plan
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
