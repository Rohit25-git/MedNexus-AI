import React from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area
} from 'recharts';
import { 
  TrendingUp, 
  Users, 
  BedDouble, 
  Clock, 
  Activity,
  Layers
} from 'lucide-react';

export const HospitalAnalytics: React.FC = () => {
  const { user } = useAuth();

  if (!user || user.role !== 'hospital') return null;

  // Mock analytics dataset
  const admissionsData = [
    { name: 'Jul 6', count: 12, bedOccupancy: 80, erCases: 2 },
    { name: 'Jul 7', count: 18, bedOccupancy: 84, erCases: 4 },
    { name: 'Jul 8', count: 15, bedOccupancy: 82, erCases: 3 },
    { name: 'Jul 9', count: 22, bedOccupancy: 90, erCases: 5 },
    { name: 'Jul 10', count: 25, bedOccupancy: 92, erCases: 6 },
    { name: 'Jul 11', count: 14, bedOccupancy: 80, erCases: 1 }
  ];

  return (
    <div className="space-y-8 font-sans">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
          <TrendingUp className="h-7 w-7 text-primary-500" />
          Hospital Performance Analytics
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Monitor admission trends, ER override statistics, department shares, and bed occupancy indexes.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        {[
          { label: "Total Admissions (Monthly)", value: "186 patients", icon: Users, color: "text-blue-500 bg-blue-500/5 border-blue-500/10" },
          { label: "Bed Occupancy Rate", value: "84 %", icon: BedDouble, color: "text-indigo-500 bg-indigo-500/5 border-indigo-500/10" },
          { label: "Emergency Overrides (Today)", value: "1 Bypass", icon: Activity, color: "text-rose-500 bg-rose-500/5 border-rose-500/10" },
          { label: "Avg Consultation Time", value: "14.5 Minutes", icon: Clock, color: "text-emerald-500 bg-emerald-500/5 border-emerald-500/10" }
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
        {/* Daily Admissions Chart */}
        <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm space-y-4">
          <span className="text-[10px] font-bold text-slate-450 uppercase block">Daily Patient Admissions</span>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={admissionsData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#88888820" />
                <XAxis dataKey="name" stroke="#888888" fontSize={9} />
                <YAxis stroke="#888888" fontSize={9} />
                <Tooltip contentStyle={{ fontSize: 10 }} />
                <Bar dataKey="count" fill="#4f46e5" radius={[4, 4, 0, 0]} name="Admissions count" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bed Occupancy Area Chart */}
        <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm space-y-4">
          <span className="text-[10px] font-bold text-slate-455 uppercase block">Bed Occupancy Ratio (%)</span>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={admissionsData}>
                <defs>
                  <linearGradient id="colorBedD" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#88888820" />
                <XAxis dataKey="name" stroke="#888888" fontSize={9} />
                <YAxis stroke="#888888" fontSize={9} domain={[50, 100]} />
                <Tooltip contentStyle={{ fontSize: 10 }} />
                <Area type="monotone" dataKey="bedOccupancy" stroke="#10b981" fillOpacity={1} fill="url(#colorBedD)" name="Occupancy (%)" strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
