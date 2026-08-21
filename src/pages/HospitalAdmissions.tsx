import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getAuditLogs } from '../services/db';
import { 
  Calendar, 
  Clock, 
  Search, 
  SlidersHorizontal,
  Building,
  User,
  History
} from 'lucide-react';

interface AdmissionLog {
  id: string;
  patientName: string;
  age: string;
  gender: string;
  bloodGroup: string;
  admitDate: string;
  dischargeDate?: string;
  bed: string;
  department: string;
  diagnosis: string;
}

export const HospitalAdmissions: React.FC = () => {
  const { user } = useAuth();
  const [logs, setLogs] = useState<AdmissionLog[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    // Seed admissions log data
    setLogs([
      { id: 'ad-1', patientName: 'Rohit Jenkins', age: '29', gender: 'Male', bloodGroup: 'O+', admitDate: '2026-07-11', bed: 'Bed 4', department: 'Emergency Medicine', diagnosis: 'Road accident / trauma' },
      { id: 'ad-2', patientName: 'Sarah Jenkins', age: '27', gender: 'Female', bloodGroup: 'A+', admitDate: '2026-07-04', dischargeDate: '2026-07-08', bed: 'Bed 10', department: 'Cardiology Unit', diagnosis: 'Arrythmia / ECG monitoring' },
      { id: 'ad-3', patientName: 'Robert Jenkins', age: '58', gender: 'Male', bloodGroup: 'O+', admitDate: '2026-06-20', dischargeDate: '2026-06-25', bed: 'Bed 15', department: 'General Medicine', diagnosis: 'Hypertension audit' }
    ]);
  }, []);

  if (!user || user.role !== 'hospital') return null;

  const filteredLogs = logs.filter(l => 
    l.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    l.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
    l.bed.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 font-sans">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
          <History className="h-7 w-7 text-primary-500" />
          Admissions Log Ledger
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Historical record of ward patient admissions, discharges, and department transfers.
        </p>
      </div>

      {/* Filter panel */}
      <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
          <SlidersHorizontal className="h-4 w-4 text-primary-500" />
          <span>Filter Logs</span>
        </div>
        <div className="relative w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-450" />
          <input
            type="text"
            placeholder="Search by patient name, bed location, or clinical department..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9.5 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard text-xs outline-none focus:border-primary-500"
          />
        </div>
      </div>

      {/* Logs Table */}
      <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left text-slate-550 dark:text-slate-405 min-w-[700px]">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-850 text-slate-400 font-bold uppercase tracking-wider text-[9px]">
                <th className="pb-3">Patient Name</th>
                <th className="pb-3">Ward bed</th>
                <th className="pb-3">Admit Date</th>
                <th className="pb-3">Discharge Date</th>
                <th className="pb-3">Department</th>
                <th className="pb-3">Diagnosis Reason</th>
                <th className="pb-3">Blood</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-800/40">
              {filteredLogs.map(l => (
                <tr key={l.id} className="py-3.5 hover:bg-slate-50/20 dark:hover:bg-slate-900/10">
                  <td className="py-3.5 font-semibold text-slate-800 dark:text-slate-300">{l.patientName} ({l.gender})</td>
                  <td className="py-3.5 font-mono">{l.bed}</td>
                  <td className="py-3.5 flex items-center gap-1 mt-1"><Calendar className="h-3.5 w-3.5 text-slate-400" /> {l.admitDate}</td>
                  <td className="py-3.5">{l.dischargeDate || <span className="text-emerald-500 font-bold uppercase text-[9px]">Active</span>}</td>
                  <td className="py-3.5">{l.department}</td>
                  <td className="py-3.5 max-w-xs truncate" title={l.diagnosis}>{l.diagnosis}</td>
                  <td className="py-3.5 font-bold text-rose-500">{l.bloodGroup}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
