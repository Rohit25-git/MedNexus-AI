import React from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line
} from 'recharts';
import { 
  TrendingUp, 
  Users, 
  Clock, 
  DollarSign, 
  Calendar,
  Award
} from 'lucide-react';

export const DoctorAnalytics: React.FC = () => {
  const { user } = useAuth();

  if (!user || user.role !== 'doctor') return null;

  // Mock analytics dataset
  const patientData = [
    { name: 'Mon', count: 4, hours: 2.5, revenue: 150 },
    { name: 'Tue', count: 6, hours: 3.5, revenue: 220 },
    { name: 'Wed', count: 8, hours: 5.0, revenue: 310 },
    { name: 'Thu', count: 5, hours: 3.0, revenue: 190 },
    { name: 'Fri', count: 7, hours: 4.5, revenue: 260 },
    { name: 'Sat', count: 3, hours: 2.0, revenue: 110 }
  ];

  return (
    <div className="space-y-8 font-sans">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
          <TrendingUp className="h-7 w-7 text-primary-500" />
          Clinical Analytics Dashboard
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Review patient load indicators, average consultation hours, and electronic billing summaries.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        {[
          { label: "Weekly Consultations", value: "33 patients", icon: Users, color: "text-blue-500 bg-blue-500/5 border-blue-500/10" },
          { label: "Clinical Hours Logged", value: "20.5 hours", icon: Clock, color: "text-indigo-500 bg-indigo-500/5 border-indigo-500/10" },
          { label: "Revenue Generated", value: "$1,240.00", icon: DollarSign, color: "text-emerald-500 bg-emerald-500/5 border-emerald-500/10" },
          { label: "Patient Satisfaction", value: "4.9 / 5.0", icon: Award, color: "text-amber-500 bg-amber-500/5 border-amber-500/10" }
        ].map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <div key={idx} className={`p-5 rounded-2xl border space-y-2 shadow-sm ${kpi.color}`}>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-450 block">{kpi.label}</span>
              <span className="text-xl font-black block tracking-tight">{kpi.value}</span>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Patient Count Chart */}
        <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm space-y-4">
          <span className="text-[10px] font-bold text-slate-450 uppercase block">Weekly Patients Load</span>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={patientData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#88888820" />
                <XAxis dataKey="name" stroke="#888888" fontSize={9} />
                <YAxis stroke="#888888" fontSize={9} />
                <Tooltip contentStyle={{ fontSize: 10 }} />
                <Bar dataKey="count" fill="#4f46e5" radius={[4, 4, 0, 0]} name="Patients Seen" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Revenue Trend Chart */}
        <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm space-y-4">
          <span className="text-[10px] font-bold text-slate-455 uppercase block">Consultation Revenues</span>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={patientData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#88888820" />
                <XAxis dataKey="name" stroke="#888888" fontSize={9} />
                <YAxis stroke="#888888" fontSize={9} />
                <Tooltip contentStyle={{ fontSize: 10 }} />
                <Line type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={2.5} name="Revenue ($)" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
