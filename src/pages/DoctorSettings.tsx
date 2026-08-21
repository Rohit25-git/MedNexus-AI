import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Settings, 
  User, 
  Clock, 
  Building, 
  ShieldCheck, 
  Save 
} from 'lucide-react';

export const DoctorSettings: React.FC = () => {
  const { user, updateProfile } = useAuth();
  
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [clinic, setClinic] = useState((user as any)?.hospitalName || 'Metro General Hospital');
  const [specialty, setSpecialty] = useState((user as any)?.specialization || 'Cardiologist');

  const [saveSuccess, setSaveSuccess] = useState(false);

  if (!user || user.role !== 'doctor') return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      ...user,
      fullName,
      email,
      phone,
      hospitalName: clinic,
      specialization: specialty
    } as any);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  return (
    <div className="space-y-8 font-sans">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
          <Settings className="h-7 w-7 text-primary-500" />
          Doctor Settings Console
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Configure clinic timings, consultation availability schedules, and registration credentials.
        </p>
      </div>

      <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm">
        <form onSubmit={handleSave} className="space-y-5">
          <h3 className="font-extrabold text-xs uppercase tracking-wider text-slate-855 dark:text-slate-250 pb-3 border-b border-slate-100 dark:border-slate-850">
            Professional Profile Configuration
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase block">Clinician Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase block">Specialization Field</label>
              <input
                type="text"
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase block">Clinic Hospital node</label>
              <input
                type="text"
                value={clinic}
                onChange={(e) => setClinic(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase block">Primary Contact</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase block">Availability Schedule</label>
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-150 dark:border-slate-850 text-xs text-slate-500 leading-relaxed font-sans">
              Currently configured: **Monday to Friday: 09:00 AM - 05:00 PM**. Virtual consultations whitelisted.
            </div>
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 bg-primary-600 hover:bg-primary-500 text-white rounded-xl text-xs font-bold shadow-md flex items-center gap-1"
          >
            <Save className="h-4 w-4" />
            <span>Save Settings</span>
          </button>

          {saveSuccess && (
            <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-450 text-[10px] font-bold text-center">
              ✓ Doctor settings successfully saved.
            </div>
          )}
        </form>
      </div>
    </div>
  );
};
