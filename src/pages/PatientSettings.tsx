import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Settings, 
  User, 
  Lock, 
  Bell, 
  Smartphone, 
  Laptop, 
  ShieldCheck, 
  Globe, 
  Trash2,
  Sliders,
  CheckCircle,
  EyeOff
} from 'lucide-react';

export const PatientSettings: React.FC = () => {
  const { user, updateProfile } = useAuth();
  const [activeSettingsTab, setActiveSettingsTab] = useState('profile');

  // Profile Form States
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [age, setAge] = useState((user as any)?.age || '29');
  
  // Privacy States
  const [twoFactor, setTwoFactor] = useState(true);
  const [zeroKnowledge, setZeroKnowledge] = useState(true);

  // QR defaults
  const [defaultDuration, setDefaultDuration] = useState('3600');
  
  const [saveMsg, setSaveMsg] = useState(false);

  if (!user || user.role !== 'patient') return null;

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      ...user,
      fullName,
      email,
      phone,
      age: Number(age)
    } as any);
    setSaveMsg(true);
    setTimeout(() => setSaveMsg(false), 3000);
  };

  return (
    <div className="space-y-8 font-sans">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
          <Settings className="h-7 w-7 text-primary-500" />
          Patient Settings Console
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Configure security, encryption parameters, wearable syncing, and default QR timers.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Side: Tabs */}
        <div className="lg:col-span-3 p-4 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm space-y-1">
          {[
            { id: 'profile', label: 'Profile Settings', icon: User },
            { id: 'privacy', label: 'Privacy & Keys', icon: Lock },
            { id: 'notifications', label: 'Notifications', icon: Bell },
            { id: 'devices', label: 'Wearable Syncing', icon: Laptop }
          ].map(t => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setActiveSettingsTab(t.id)}
                className={`w-full px-4 py-3.5 rounded-2xl text-left text-xs font-bold transition-all flex items-center gap-2.5 ${
                  activeSettingsTab === t.id
                    ? 'bg-primary-600 text-white shadow-md'
                    : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-650 dark:text-slate-350'
                }`}
              >
                <Icon className="h-4.5 w-4.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Right Side: Tab Contents */}
        <div className="lg:col-span-9 p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm">
          
          {/* PROFILE SETTINGS TAB */}
          {activeSettingsTab === 'profile' && (
            <form onSubmit={handleProfileSave} className="space-y-4">
              <h3 className="font-extrabold text-xs uppercase tracking-wider text-slate-855 dark:text-slate-200 pb-3 border-b border-slate-100 dark:border-slate-850">
                Demographics Configuration
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase block">Full Name</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase block">Email Address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase block">Phone Contact</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase block">Age</label>
                  <input
                    type="number"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs text-center"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl font-bold text-white bg-primary-600 hover:bg-primary-500 shadow-md text-xs transition-all"
              >
                Save Demographics Changes
              </button>

              {saveMsg && (
                <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-450 text-[10px] font-bold text-center">
                  ✓ Profile settings saved successfully.
                </div>
              )}
            </form>
          )}

          {/* PRIVACY & ENCRYPTION TAB */}
          {activeSettingsTab === 'privacy' && (
            <div className="space-y-5">
              <h3 className="font-extrabold text-xs uppercase tracking-wider text-slate-855 dark:text-slate-200 pb-3 border-b border-slate-100 dark:border-slate-850">
                Zero-Knowledge Cryptographic Lock
              </h3>

              <div className="space-y-4 text-xs text-slate-650 dark:text-slate-350">
                <div className="flex justify-between items-start gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-150 dark:border-slate-850">
                  <div className="space-y-1">
                    <span className="font-bold text-slate-850 dark:text-white block">AES-256 Vault Encryption</span>
                    <p className="opacity-90 font-sans leading-relaxed">
                      Encrypts your medical files with client-side zero-knowledge keys. MedNexus servers never witness your decrypt passwords.
                    </p>
                  </div>
                  <input 
                    type="checkbox" 
                    checked={zeroKnowledge} 
                    onChange={(e) => setZeroKnowledge(e.target.checked)}
                    className="rounded text-primary-500 focus:ring-primary-500 mt-1 cursor-pointer"
                  />
                </div>

                <div className="flex justify-between items-start gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-150 dark:border-slate-850">
                  <div className="space-y-1">
                    <span className="font-bold text-slate-855 dark:text-white block">2FA OTP SMS Verification</span>
                    <p className="opacity-90 font-sans leading-relaxed">
                      Forces multi-factor cell notifications prior to whitelisting clinical access requests.
                    </p>
                  </div>
                  <input 
                    type="checkbox" 
                    checked={twoFactor} 
                    onChange={(e) => setTwoFactor(e.target.checked)}
                    className="rounded text-primary-500 focus:ring-primary-500 mt-1 cursor-pointer"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-850 text-[10px] text-slate-400 flex items-center gap-1.5">
                <ShieldCheck className="h-4.5 w-4.5 text-emerald-500" />
                <span>Encryption tokens are refreshed every 24 hours.</span>
              </div>
            </div>
          )}

          {/* NOTIFICATIONS TAB */}
          {activeSettingsTab === 'notifications' && (
            <div className="space-y-4">
              <h3 className="font-extrabold text-xs uppercase tracking-wider text-slate-855 dark:text-slate-200 pb-3 border-b border-slate-100 dark:border-slate-850">
                Notification Preferences
              </h3>

              <div className="space-y-3 text-xs text-slate-655 dark:text-slate-350">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input type="checkbox" defaultChecked className="rounded text-primary-500" />
                  <span>Send SMS alerts when doctors request record connections.</span>
                </label>
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input type="checkbox" defaultChecked className="rounded text-primary-500" />
                  <span>Send instant emergency override alarm signals to ICE contacts.</span>
                </label>
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input type="checkbox" className="rounded text-primary-500" />
                  <span>Email weekly health vital progress summaries.</span>
                </label>
              </div>
            </div>
          )}

          {/* DEVICES TAB */}
          {activeSettingsTab === 'devices' && (
            <div className="space-y-4">
              <h3 className="font-extrabold text-xs uppercase tracking-wider text-slate-855 dark:text-slate-200 pb-3 border-b border-slate-100 dark:border-slate-850">
                Connected Devices & Wearables Sync
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-2xl bg-rose-500/5 border border-rose-250/20 flex justify-between items-center">
                  <div>
                    <span className="font-bold text-rose-800 dark:text-rose-300 block">Apple Health Kit</span>
                    <span className="text-[10px] text-slate-400 block mt-0.5">Syncs heart rate and sleeping intervals.</span>
                  </div>
                  <button className="px-3 py-1 bg-rose-600 hover:bg-rose-500 text-white rounded-lg font-bold text-[10px] shadow-sm">Sync Active</button>
                </div>

                <div className="p-4 rounded-2xl bg-cyan-500/5 border border-cyan-250/20 flex justify-between items-center">
                  <div>
                    <span className="font-bold text-cyan-800 dark:text-cyan-300 block">Fitbit Platform</span>
                    <span className="text-[10px] text-slate-400 block mt-0.5">Syncs step thresholds and activity.</span>
                  </div>
                  <button className="px-3 py-1 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 rounded-lg text-slate-700 dark:text-slate-350 font-bold text-[10px]">Connect Link</button>
                </div>
              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
};
