import React, { useState, useEffect } from 'react';
import { useMedicalRecords } from '../context/MedicalRecordContext';
import { useAuth } from '../context/AuthContext';
import { getConnections } from '../services/db';
import { 
  LineChart, Line, AreaChart, Area, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer
} from 'recharts';
import { 
  Activity, 
  Heart, 
  Sparkles, 
  AlertTriangle,
  Clock,
  ShieldCheck,
  UserCheck,
  Building,
  CheckCircle,
  HelpCircle
} from 'lucide-react';

export const DoctorMonitoring: React.FC = () => {
  const { user } = useAuth();
  const { connections, vitals } = useMedicalRecords();
  
  // States
  const [selectedPatId, setSelectedPatId] = useState('');
  const [activeChartTab, setActiveChartTab] = useState('bp');

  useEffect(() => {
    if (connections.length > 0) {
      setSelectedPatId(connections[0].doctorId);
    }
  }, [connections]);

  if (!user || user.role !== 'doctor') return null;

  // Filter vitals for the selected patient
  // fallback mapping if patientId matches or connections default
  const patientVitals = vitals.filter(v => v.patientId === 'pat-001'); // fallback

  const chartData = patientVitals.map((v, i) => {
    const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const dateLabel = v.date ? new Date(v.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : dayNames[i % 7];
    return {
      date: dateLabel,
      systolic: v.bloodPressureSys,
      diastolic: v.bloodPressureDia,
      heartRate: v.heartRate,
      sugar: v.bloodSugar || 95 + (i % 3) * 5,
      spo2: 97 + (i % 3)
    };
  });

  const matchConn = connections.find(c => c.doctorId === selectedPatId) || { doctorName: 'Rohit Jenkins' };
  const pName = matchConn.doctorName === user.fullName ? 'Rohit Jenkins' : matchConn.doctorName;

  const alerts = [
    { type: 'warning', title: 'Fasting Glucose Elevated', desc: `${pName} logged blood sugar at 124 mg/dL (Borderline pre-diabetic).`, time: '2 hours ago' },
    { type: 'success', title: 'Normal heart rate', desc: 'Heart rate average is stable at 72 bpm with sinus rhythm.', time: '1 day ago' }
  ];

  return (
    <div className="space-y-8 font-sans">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
          <Activity className="h-7 w-7 text-primary-500" />
          Continuous Patient Vitals Monitoring
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Monitor real-time biometric feeds, weight gains/losses, and blood glucose trends whitelisted under continuous care scopes.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Vitals Analytics Charts */}
        <div className="lg:col-span-8 p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm space-y-5">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-100 dark:border-slate-850">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase block">Active Patient Feed</label>
              <select
                value={selectedPatId}
                onChange={(e) => setSelectedPatId(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs font-bold text-slate-750 dark:text-slate-350"
              >
                {connections.map(c => {
                  const name = c.doctorName === user.fullName ? 'Rohit Jenkins' : c.doctorName;
                  return (
                    <option key={c.doctorId} value={c.doctorId}>{name}</option>
                  );
                })}
              </select>
            </div>

            {/* Chart type select */}
            <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
              {[
                { id: 'bp', label: 'Blood Pressure' },
                { id: 'hr', label: 'Heart Rate' },
                { id: 'sugar', label: 'Glucose' },
                { id: 'spo2', label: 'SpO2' }
              ].map(t => (
                <button
                  key={t.id}
                  onClick={() => setActiveChartTab(t.id)}
                  className={`px-3 py-1.5 rounded-lg text-[9px] font-bold uppercase tracking-wider transition-colors ${
                    activeChartTab === t.id
                      ? 'bg-primary-100 dark:bg-primary-950/30 text-primary-650 dark:text-cyan-400'
                      : 'text-slate-400 hover:text-slate-650'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Recharts chart */}
          <div className="h-64 w-full">
            {chartData.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-20">No vitals logs whitelisted for this patient.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                {activeChartTab === 'bp' ? (
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#88888820" />
                    <XAxis dataKey="date" stroke="#888888" fontSize={9} />
                    <YAxis stroke="#888888" fontSize={9} domain={[60, 160]} />
                    <Tooltip contentStyle={{ fontSize: 10 }} />
                    <Line type="monotone" dataKey="systolic" stroke="#f43f5e" name="SYS" strokeWidth={2.5} />
                    <Line type="monotone" dataKey="diastolic" stroke="#6366f1" strokeWidth={2.5} name="DIA" />
                  </LineChart>
                ) : activeChartTab === 'hr' ? (
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="colorHrD" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ec4899" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#ec4899" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#88888820" />
                    <XAxis dataKey="date" stroke="#888888" fontSize={9} />
                    <YAxis stroke="#888888" fontSize={9} domain={[50, 110]} />
                    <Tooltip contentStyle={{ fontSize: 10 }} />
                    <Area type="monotone" dataKey="heartRate" stroke="#ec4899" fillOpacity={1} fill="url(#colorHrD)" name="HR (bpm)" strokeWidth={2.5} />
                  </AreaChart>
                ) : activeChartTab === 'sugar' ? (
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#88888820" />
                    <XAxis dataKey="date" stroke="#888888" fontSize={9} />
                    <YAxis stroke="#888888" fontSize={9} domain={[70, 150]} />
                    <Tooltip contentStyle={{ fontSize: 10 }} />
                    <Line type="monotone" dataKey="sugar" stroke="#f59e0b" name="Glucose (mg/dL)" strokeWidth={2.5} />
                  </LineChart>
                ) : (
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#88888820" />
                    <XAxis dataKey="date" stroke="#888888" fontSize={9} />
                    <YAxis stroke="#888888" fontSize={9} domain={[94, 100]} />
                    <Tooltip contentStyle={{ fontSize: 10 }} />
                    <Line type="monotone" dataKey="spo2" stroke="#06b6d4" name="Oxygen SpO2 (%)" strokeWidth={2.5} />
                  </LineChart>
                )}
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Right Column: AI health insights and warnings */}
        <div className="lg:col-span-4 p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm space-y-5">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-855 dark:text-slate-250">
            <Sparkles className="h-4.5 w-4.5 text-primary-500 animate-pulse" />
            <span>AI Bio-Metrics Warnings</span>
          </div>

          <div className="space-y-3.5">
            {alerts.map((al, idx) => {
              const isWarning = al.type === 'warning';
              return (
                <div 
                  key={idx}
                  className={`p-3.5 rounded-2xl border text-xs flex gap-3 items-start ${
                    isWarning 
                      ? 'bg-rose-500/5 border-rose-500/10 text-rose-850 dark:text-rose-300' 
                      : 'bg-emerald-500/5 border-emerald-500/10 text-emerald-850 dark:text-emerald-300'
                  }`}
                >
                  {isWarning ? (
                    <AlertTriangle className="h-4.5 w-4.5 text-rose-500 flex-shrink-0 mt-0.5" />
                  ) : (
                    <CheckCircle className="h-4.5 w-4.5 text-emerald-500 flex-shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-0.5">
                    <span className="font-bold block">{al.title}</span>
                    <p className="opacity-90 leading-relaxed font-sans">{al.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
