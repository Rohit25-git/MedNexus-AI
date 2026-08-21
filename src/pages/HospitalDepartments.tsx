import React from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Building2, 
  Users, 
  Activity, 
  Heart, 
  Brain, 
  Sliders, 
  Briefcase, 
  BedDouble, 
  Eye
} from 'lucide-react';

interface Department {
  id: string;
  name: string;
  head: string;
  staffCount: number;
  bedsOccupied: string;
  status: 'Operational' | 'Critical Capacity' | 'Maintenance';
  description: string;
}

export const HospitalDepartments: React.FC = () => {
  const { user } = useAuth();

  const depts: Department[] = [
    { id: 'dep-1', name: 'Emergency Medicine', head: 'Dr. Evelyn Harper', staffCount: 12, bedsOccupied: '12 / 15 Beds', status: 'Operational', description: 'Triage trauma admissions and dynamic bypass ledger authorizations.' },
    { id: 'dep-2', name: 'Cardiology Division', head: 'Dr. Evelyn Harper', staffCount: 6, bedsOccupied: '4 / 8 Beds', status: 'Operational', description: 'Electrocardiograms (ECG), vital feeds monitoring, and cardiac stress tests.' },
    { id: 'dep-3', name: 'Neurology Unit', head: 'Dr. Robert Carter', staffCount: 4, bedsOccupied: '2 / 5 Beds', status: 'Operational', description: 'Brain scans (MRI, EEG), chronic neuropathic diagnostics, and neuro-care.' },
    { id: 'dep-4', name: 'Intensive Care Unit (ICU)', head: 'Dr. Sarah Jenkins', staffCount: 8, bedsOccupied: '5 / 6 Beds', status: 'Critical Capacity', description: 'Life-support systems, real-time SpO2 alarms, and emergency bypass logs.' }
  ];

  if (!user || user.role !== 'hospital') return null;

  return (
    <div className="space-y-8 font-sans">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
          <Building2 className="h-7 w-7 text-primary-500" />
          Clinical Department Sectors
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Review department heads, bed occupancies, operational states, and staff assignments.
        </p>
      </div>

      {/* Grid of Department Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {depts.map(d => {
          const isCritical = d.status === 'Critical Capacity';
          return (
            <div 
              key={d.id} 
              className="p-5 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex justify-between items-start">
                  <h3 className="font-extrabold text-sm text-slate-855 dark:text-white">{d.name}</h3>
                  <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase ${
                    isCritical ? 'bg-rose-50 text-rose-500 dark:bg-rose-950/20' : 'bg-emerald-50 text-emerald-500 dark:bg-emerald-950/20'
                  }`}>{d.status}</span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-sans leading-relaxed">{d.description}</p>
              </div>

              <div className="grid grid-cols-2 gap-3 text-[10px] pt-3.5 border-t border-slate-100 dark:border-slate-850 text-slate-450 font-semibold">
                <div>
                  <span className="block text-slate-400 uppercase text-[8px] mb-0.5">Department Head</span>
                  <span className="text-slate-800 dark:text-slate-350">{d.head}</span>
                </div>
                <div>
                  <span className="block text-slate-400 uppercase text-[8px] mb-0.5">Staff & Beds</span>
                  <span className="text-slate-800 dark:text-slate-350">{d.staffCount} Staff &bull; {d.bedsOccupied}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
