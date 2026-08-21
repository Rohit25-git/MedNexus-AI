import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { addAuditLog } from '../services/db';
import { 
  ShieldAlert, 
  Clock, 
  Phone, 
  Mail, 
  Lock, 
  Unlock, 
  Check, 
  X, 
  Eye, 
  AlertTriangle,
  Users,
  Search,
  Building,
  UserCheck
} from 'lucide-react';

interface ErPatient {
  id: string;
  name: string;
  age: string;
  gender: string;
  bloodGroup: string;
  allergies: string;
  chronicDiseases: string;
  iceName: string;
  icePhone: string;
  iceEmail: string;
  arrivalTime: string;
  priority: 'Critical' | 'High' | 'Medium' | 'Low';
  status: 'Triage Pending' | 'Emergency Access Requested' | 'Access Approved' | 'Discharged';
}

export const HospitalEmergency: React.FC = () => {
  const { user } = useAuth();
  const [erList, setErList] = useState<ErPatient[]>([]);
  
  // Selected modals
  const [selectedPat, setSelectedPat] = useState<ErPatient | null>(null);
  const [notifyPat, setNotifyPat] = useState<ErPatient | null>(null);
  const [notifySent, setNotifySent] = useState(false);

  // Search query
  const [searchVal, setSearchVal] = useState('');

  useEffect(() => {
    // Seed default emergency triage list
    setErList([
      { id: 'er-1', name: 'Rohit Jenkins', age: '29', gender: 'Male', bloodGroup: 'O+', allergies: 'Penicillin', chronicDiseases: 'Mild Asthma', iceName: 'Sarah Jenkins', icePhone: '+1 (555) 902-1243', iceEmail: 'sarah.j@gmail.com', arrivalTime: '10:15 PM', priority: 'Critical', status: 'Triage Pending' },
      { id: 'er-2', name: 'Robert Jenkins', age: '58', gender: 'Male', bloodGroup: 'A-', allergies: 'None', chronicDiseases: 'Hypertension', iceName: 'Sarah Jenkins', icePhone: '+1 (555) 902-1243', iceEmail: 'sarah.j@gmail.com', arrivalTime: '11:10 PM', priority: 'High', status: 'Access Approved' }
    ]);
  }, []);

  if (!user || user.role !== 'hospital') return null;

  const handleNotifyFamily = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notifyPat) return;

    setNotifySent(true);
    setTimeout(() => {
      setNotifySent(false);
      setNotifyPat(null);
    }, 3000);

    addAuditLog(
      'Notify Emergency Contacts',
      'emergency',
      user.fullName,
      'hospital',
      `Dispatched emergency SMS warnings to ${notifyPat.iceName} for patient ${notifyPat.name}.`
    );
  };

  const handleBypassRequest = (id: string, name: string) => {
    setErList(prev => prev.map(p => p.id === id ? { ...p, status: 'Access Approved' as const } : p));
    
    addAuditLog(
      'Emergency Bypass Activated',
      'emergency',
      user.fullName,
      'hospital',
      `Activated ER bypass override for patient ${name}. Whitelisted temporary clinician access keys.`
    );
  };

  const filtered = erList.filter(p => p.name.toLowerCase().includes(searchVal.toLowerCase()));

  return (
    <div className="space-y-8 font-sans">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
          <ShieldAlert className="h-7 w-7 text-rose-500" />
          Emergency Ward Triage
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Monitor admitted emergency cases, configure ICE notifications, and sign-off temporary bypass whitelist logs.
        </p>
      </div>

      {/* ER Triage Queue */}
      <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-3 border-b border-slate-100 dark:border-slate-850">
          <h3 className="font-extrabold text-xs uppercase tracking-wider text-slate-855 dark:text-slate-205">Active Triage Queue</h3>
          <div className="relative w-full sm:w-60">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search ER queue..."
              value={searchVal}
              onChange={(e) => setSearchVal(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard text-xs outline-none"
            />
          </div>
        </div>

        <div className="space-y-4">
          {filtered.length === 0 ? (
            <p className="text-center py-6 text-slate-400 text-xs">ER triage queue empty.</p>
          ) : (
            filtered.map(pat => {
              const isCritical = pat.priority === 'Critical';
              const isApproved = pat.status === 'Access Approved';

              return (
                <div 
                  key={pat.id}
                  className="p-5 rounded-2xl bg-rose-500/5 border border-rose-250/20 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-xs"
                >
                  <div className="flex gap-4 items-start">
                    <div className="h-10 w-10 rounded-full bg-rose-500/15 text-rose-650 flex items-center justify-center font-bold text-sm">
                      {pat.bloodGroup}
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-855 dark:text-white leading-tight">{pat.name} ({pat.gender})</h4>
                      <span className="text-[10px] text-slate-450 block mt-0.5">Admitted: {pat.arrivalTime} &bull; Age: {pat.age}</span>
                      
                      <div className="flex gap-2 mt-2">
                        <span className="text-[8px] font-bold px-2 py-0.5 rounded bg-rose-600 text-white uppercase animate-pulse">
                          {pat.priority} Priority
                        </span>
                        <span className="text-[8px] font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 uppercase">
                          {pat.status}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 w-full md:w-auto justify-end">
                    <button
                      onClick={() => setSelectedPat(pat)}
                      className="px-3 py-1.5 rounded-lg border border-slate-250 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-700 dark:text-slate-350 font-bold flex items-center gap-1"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>View Emergency ID</span>
                    </button>
                    <button
                      onClick={() => setNotifyPat(pat)}
                      className="px-3 py-1.5 rounded-lg border border-slate-250 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-700 dark:text-slate-350 font-bold flex items-center gap-1"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      <span>Notify Family</span>
                    </button>
                    {!isApproved ? (
                      <button
                        onClick={() => handleBypassRequest(pat.id, pat.name)}
                        className="px-3 py-1.5 rounded-lg bg-rose-650 hover:bg-rose-600 text-white font-bold flex items-center gap-1 shadow-md shadow-rose-500/10"
                      >
                        <Lock className="h-3.5 w-3.5" />
                        <span>Bypass Vault Override</span>
                      </button>
                    ) : (
                      <span className="text-[10px] font-semibold text-emerald-500 flex items-center gap-0.5 mr-2">
                        <Unlock className="h-3.5 w-3.5 animate-pulse" />
                        Override Active
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* VIEW ID MODAL */}
      {selectedPat && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm">
          <div className="w-full max-w-lg p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-2xl space-y-6 relative">
            <div className="pb-3 border-b border-slate-100 dark:border-slate-850 flex justify-between items-center">
              <h3 className="font-extrabold text-xs uppercase tracking-wider text-slate-855 dark:text-slate-200">Emergency Medical ID</h3>
              <button onClick={() => setSelectedPat(null)} className="text-xs text-slate-400 hover:text-slate-655">Close</button>
            </div>

            <div className="space-y-4 text-xs text-slate-655 dark:text-slate-350">
              <div className="flex items-center gap-3.5 pb-4 border-b border-slate-100 dark:border-slate-800/40">
                <div className="h-14 w-14 bg-rose-500/10 text-rose-650 rounded-2xl flex items-center justify-center font-black text-xl border border-rose-500/20">
                  {selectedPat.bloodGroup}
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-855 dark:text-white leading-tight">{selectedPat.name}</h4>
                  <span className="text-[10px] text-slate-450 block mt-0.5">Age: {selectedPat.age} &bull; Gender: {selectedPat.gender} &bull; Triage Admit: {selectedPat.arrivalTime}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Penicillin allergies</span>
                  <p className="font-semibold text-rose-600">{selectedPat.allergies}</p>
                </div>
                <div>
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Chronic Illnesses</span>
                  <p className="font-semibold">{selectedPat.chronicDiseases}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-3.5 border-t border-slate-100 dark:border-slate-800/40">
                <div>
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Primary Guardian (ICE)</span>
                  <p className="font-semibold">{selectedPat.iceName}</p>
                  <span className="text-[10px] font-mono text-primary-500 block mt-0.5">{selectedPat.icePhone}</span>
                </div>
              </div>

              {/* Emergency Timeline Block */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800/40 space-y-3">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Live Emergency Intervention Timeline</span>
                <div className="relative pl-4 border-l-2 border-primary-500/30 space-y-3 text-[10px]">
                  {[
                    { time: '09:32', event: 'Patient Arrived (Admitted & Triage Index logged)' },
                    { time: '09:35', event: 'ICE Family Notified (Automated SMS Dispatched)' },
                    { time: '09:37', event: 'Dr. Evelyn Harper Assigned to Case' },
                    { time: '09:41', event: 'QR Consent Access Approved (Biometric whitelist)' },
                    { time: '09:50', event: 'Stabilization & Treatment Program Started' }
                  ].map((t, idx) => (
                    <div key={idx} className="relative space-y-0.5">
                      <span className="absolute -left-[21px] top-1 h-2 w-2 rounded-full bg-primary-500 ring-4 ring-white dark:ring-darkCard"></span>
                      <div className="flex justify-between items-center text-slate-700 dark:text-slate-350">
                        <span className="font-bold">{t.event}</span>
                        <span className="text-slate-400 font-mono text-[9px]">{t.time}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* NOTIFY FAMILY MODAL */}
      {notifyPat && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm">
          <div className="w-full max-w-md p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-2xl space-y-5 relative">
            <div className="pb-3 border-b border-slate-100 dark:border-slate-850 flex justify-between items-center">
              <h3 className="font-bold text-xs uppercase tracking-wider text-slate-855 dark:text-slate-200">Notify Emergency Contacts</h3>
              <button onClick={() => setNotifyPat(null)} className="text-xs text-slate-400 hover:text-slate-655">Close</button>
            </div>

            <form onSubmit={handleNotifyFamily} className="space-y-4 text-xs">
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-150 dark:border-slate-850 font-mono text-[10px] space-y-1">
                <p><strong>[Emergency Alert]</strong></p>
                <p>{notifyPat.name} has been admitted to **Trauma ER Ward**.</p>
                <p>Admit Time: {notifyPat.arrivalTime}.</p>
                <p>Hospital node: Metro General Hospital.</p>
                <p>Please reach immediately.</p>
              </div>

              <div className="space-y-1 pt-2">
                <div className="flex items-center gap-2"><Phone className="h-4 w-4" /> Send SMS: {notifyPat.icePhone} ({notifyPat.iceName})</div>
                <div className="flex items-center gap-2"><Mail className="h-4 w-4" /> Send Email: {notifyPat.iceEmail}</div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-xl font-bold text-white bg-primary-600 hover:bg-primary-500 shadow-md text-xs mt-2"
              >
                Dispatch Alerts Gate
              </button>

              {notifySent && (
                <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-450 text-[10px] text-center font-bold">
                  ✓ Guardian warnings successfully dispatched.
                </div>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
