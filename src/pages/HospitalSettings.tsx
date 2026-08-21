import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Settings, 
  Building, 
  ShieldCheck, 
  Save 
} from 'lucide-react';

export const HospitalSettings: React.FC = () => {
  const { user, updateProfile } = useAuth();
  
  const [hospitalName, setHospitalName] = useState(user?.fullName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [license, setLicense] = useState((user as any)?.licenseNumber || 'HOSP-METRO-09A');
  const [totalBeds, setTotalBeds] = useState('50');

  const [saveSuccess, setSaveSuccess] = useState(false);

  if (!user || user.role !== 'hospital') return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      ...user,
      fullName: hospitalName,
      email,
      licenseNumber: license,
      totalBeds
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
          Hospital Settings Console
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Configure hospital profile variables, bed numbers, and registration codes.
        </p>
      </div>

      <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm">
        <form onSubmit={handleSave} className="space-y-5">
          <h3 className="font-extrabold text-xs uppercase tracking-wider text-slate-855 dark:text-slate-250 pb-3 border-b border-slate-100 dark:border-slate-850">
            Administrative Information Settings
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase block">Hospital Name</label>
              <input
                type="text"
                value={hospitalName}
                onChange={(e) => setHospitalName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase block">Hospital Contact Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase block">Licence Registry Code</label>
              <input
                type="text"
                value={license}
                onChange={(e) => setLicense(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase block">Total Ward Beds</label>
              <input
                type="number"
                value={totalBeds}
                onChange={(e) => setTotalBeds(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs"
                required
              />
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
              ✓ Hospital settings successfully saved.
            </div>
          )}
        </form>
      </div>
    </div>
  );
};
