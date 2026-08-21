import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getUsers, addAuditLog } from '../services/db';
import { PatientProfile } from '../types';
import { 
  Users, 
  Search, 
  Bed, 
  LogOut, 
  FileText, 
  Clock,
  UserCheck,
  Building,
  CheckCircle,
  HelpCircle,
  Share2
} from 'lucide-react';

interface AdmittedPatient {
  id: string;
  name: string;
  age: string;
  gender: string;
  bloodGroup: string;
  bed: string;
  status: 'Admitted' | 'Discharged' | 'Transferred';
  admitDate: string;
  department: string;
}

export const HospitalPatients: React.FC = () => {
  const { user } = useAuth();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [admittedList, setAdmittedList] = useState<AdmittedPatient[]>([]);
  const [admitPatName, setAdmitPatName] = useState('');
  const [admitBed, setAdmitBed] = useState('Bed 12');
  const [admitDept, setAdmitDept] = useState('General Medicine');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    // Seed default admitted patients list
    setAdmittedList([
      { id: 'pat-001', name: 'Rohit Jenkins', age: '29', gender: 'Male', bloodGroup: 'O+', bed: 'Bed 4', status: 'Admitted', admitDate: '2026-07-11', department: 'Emergency Medicine' },
      { id: 'pat-002', name: 'Sarah Jenkins', age: '27', gender: 'Female', bloodGroup: 'A+', bed: 'Bed 10', status: 'Discharged', admitDate: '2026-07-04', department: 'Cardiology Unit' }
    ]);
  }, []);

  if (!user || user.role !== 'hospital') return null;

  const handleOpenAdmit = () => {
    setAdmitPatName('');
    setAdmitBed(`Bed ${Math.floor(Math.random() * 20) + 1}`);
    setIsModalOpen(true);
  };

  const handleAdmitSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!admitPatName) return;

    const newAdmit: AdmittedPatient = {
      id: `pat-${Date.now().toString().slice(-4)}`,
      name: admitPatName,
      age: '30',
      gender: 'Male',
      bloodGroup: 'B+',
      bed: admitBed,
      status: 'Admitted',
      admitDate: new Date().toISOString().split('T')[0],
      department: admitDept
    };

    setAdmittedList(prev => [newAdmit, ...prev]);
    setIsModalOpen(false);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);

    addAuditLog(
      'Admit Patient',
      'system',
      user.fullName,
      'hospital',
      `Admitted patient ${admitPatName} to ${admitDept} (${admitBed}).`
    );
  };

  const handleDischarge = (id: string, name: string) => {
    if (window.confirm(`Discharge patient ${name} from clinical ward?`)) {
      setAdmittedList(prev => prev.map(p => p.id === id ? { ...p, status: 'Discharged' as const } : p));
      
      addAuditLog(
        'Discharge Patient',
        'system',
        user.fullName,
        'hospital',
        `Discharged patient ${name} from clinical care.`
      );
    }
  };

  const filteredAdmitted = admittedList.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.bed.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.department.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
            <Bed className="h-7 w-7 text-primary-500" />
            Ward Patient Admissions
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Track patient admissions, assign ward beds, and manage discharges.
          </p>
        </div>

        <button
          onClick={handleOpenAdmit}
          className="px-4 py-2.5 bg-primary-600 hover:bg-primary-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md"
        >
          <span>Admit Patient</span>
        </button>
      </div>

      {saveSuccess && (
        <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-450 text-xs font-semibold text-center">
          ✓ Patient admitted successfully. Bed assigned.
        </div>
      )}

      {/* Patients Admissions Table */}
      <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-3 border-b border-slate-100 dark:border-slate-850">
          <h3 className="font-extrabold text-xs uppercase tracking-wider text-slate-855 dark:text-slate-250">Admitted Patients List</h3>
          <div className="relative w-full sm:w-60">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by name, bed, department..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard text-xs outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left text-slate-550 dark:text-slate-405 min-w-[650px]">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-850 text-slate-400 font-bold uppercase tracking-wider text-[9px]">
                <th className="pb-3">Patient Name</th>
                <th className="pb-3">Ward Bed</th>
                <th className="pb-3">Admit Date</th>
                <th className="pb-3">Department</th>
                <th className="pb-3">Triage / Blood</th>
                <th className="pb-3">Status</th>
                <th className="pb-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-800/40">
              {filteredAdmitted.map(pat => {
                const isAdmitted = pat.status === 'Admitted';
                return (
                  <tr key={pat.id} className="py-3">
                    <td className="py-3 font-semibold text-slate-800 dark:text-slate-350">{pat.name} ({pat.gender})</td>
                    <td className="py-3 font-mono">{pat.bed}</td>
                    <td className="py-3">{pat.admitDate}</td>
                    <td className="py-3">{pat.department}</td>
                    <td className="py-3 font-bold text-rose-500">{pat.bloodGroup}</td>
                    <td className="py-3">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                        isAdmitted ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20' : 'bg-slate-100 text-slate-450 dark:bg-slate-800'
                      }`}>{pat.status}</span>
                    </td>
                    <td className="py-3">
                      {isAdmitted ? (
                        <button
                          onClick={() => handleDischarge(pat.id, pat.name)}
                          className="px-2.5 py-1 rounded bg-rose-500/5 hover:bg-rose-500/10 text-rose-600 border border-rose-500/10 font-bold text-[9px]"
                        >
                          Discharge
                        </button>
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADMIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm">
          <div className="w-full max-w-md p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-2xl space-y-5 relative">
            <div className="pb-3 border-b border-slate-100 dark:border-slate-850 flex justify-between items-center">
              <h3 className="font-bold text-xs uppercase tracking-wider text-slate-855 dark:text-slate-200">Admit Patient</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-xs text-slate-400 hover:text-slate-600">Close</button>
            </div>

            <form onSubmit={handleAdmitSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase block">Patient Name</label>
                <input
                  type="text"
                  placeholder="e.g. John Doe"
                  value={admitPatName}
                  onChange={(e) => setAdmitPatName(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard text-xs outline-none focus:border-primary-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase block">Assign Bed</label>
                  <input
                    type="text"
                    value={admitBed}
                    onChange={(e) => setAdmitBed(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard text-xs outline-none"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase block">Department</label>
                  <select
                    value={admitDept}
                    onChange={(e) => setAdmitDept(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard text-xs outline-none text-slate-700 dark:text-slate-350"
                  >
                    <option value="General Medicine">General Medicine</option>
                    <option value="Emergency Medicine">Emergency Medicine</option>
                    <option value="Cardiology Unit">Cardiology Unit</option>
                    <option value="Pediatrics Ward">Pediatrics Ward</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl font-bold text-white bg-primary-600 hover:bg-primary-500 shadow-md text-xs mt-2"
              >
                Admit to Ward
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
