import React, { useState, useEffect } from 'react';
import { useMedicalRecords } from '../context/MedicalRecordContext';
import { getUsers } from '../services/db';
import { DoctorProfile } from '../types';
import { 
  KeyRound, 
  ShieldCheck, 
  Trash2, 
  FileText, 
  Lock, 
  Clock, 
  Check, 
  X, 
  Sliders, 
  ArrowRight,
  ShieldAlert,
  UserCheck
} from 'lucide-react';

export const ConsentManager: React.FC = () => {
  const { connections, consentRequests, grantConsent, revokeConsent, respondToConsentRequest } = useMedicalRecords();
  
  // Grant Access Form States
  const [selectedDocId, setSelectedDocId] = useState('');
  const [permissions, setPermissions] = useState<string[]>(['read_records']);
  const [expiryHours, setExpiryHours] = useState(24);
  const [availableDoctors, setAvailableDoctors] = useState<DoctorProfile[]>([]);
  const [formMsg, setFormMsg] = useState('');

  useEffect(() => {
    // Load all doctors from db that do NOT have active consent
    const allDoctors = getUsers().filter(u => u.role === 'doctor') as DoctorProfile[];
    const activeDocIds = connections.filter(c => c.status === 'active').map(c => c.doctorId);
    const unusedDocs = allDoctors.filter(d => !activeDocIds.includes(d.id));
    setAvailableDoctors(unusedDocs);
    if (unusedDocs.length > 0) {
      setSelectedDocId(unusedDocs[0].id);
    } else {
      setSelectedDocId('');
    }
  }, [connections]);

  const handleCheckboxChange = (perm: string) => {
    setPermissions((prev) => 
      prev.includes(perm) ? prev.filter(p => p !== perm) : [...prev, perm]
    );
  };

  const handleGrantSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDocId) return;

    grantConsent(selectedDocId, permissions as any, expiryHours);
    setFormMsg('Access credentials authorized successfully!');
    setPermissions(['read_records']);
    setExpiryHours(24);
    setTimeout(() => setFormMsg(''), 3000);
  };

  const activeConns = connections.filter(c => c.status === 'active');
  const pendingRequests = consentRequests.filter(r => r.status === 'pending');

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
          <KeyRound className="h-7 w-7 text-primary-500" />
          Consent Management Ledger
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Hospitals cannot access your information without active permission. Grant, review, or revoke doctor connection keys here.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Grant Access Form (Left Column) */}
        <div className="lg:col-span-5 p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/80 bg-white dark:bg-darkCard shadow-sm space-y-5">
          <div>
            <h3 className="font-bold text-slate-800 dark:text-slate-200">Authorize Doctor Key</h3>
            <p className="text-xs text-slate-400 mt-0.5">Encrypt and share access keys with a trusted specialist.</p>
          </div>

          {availableDoctors.length === 0 ? (
            <div className="p-4 rounded-2xl border border-slate-200/60 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30 text-center text-xs text-slate-400">
              All registered sandboxed doctors already hold active permissions. To test, revoke an existing doctor's access.
            </div>
          ) : (
            <form onSubmit={handleGrantSubmit} className="space-y-4">
              {/* Select Doctor */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Select Practitioner</label>
                <select
                  value={selectedDocId}
                  onChange={(e) => setSelectedDocId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-sm text-slate-700 dark:text-slate-300"
                >
                  {availableDoctors.map(doc => (
                    <option key={doc.id} value={doc.id}>{doc.fullName} ({doc.specialization} &bull; {doc.hospitalName})</option>
                  ))}
                </select>
              </div>

              {/* Permissions Checkboxes */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Scope of Access</label>
                <div className="space-y-2.5 pt-1">
                  <label className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={permissions.includes('read_records')} 
                      onChange={() => handleCheckboxChange('read_records')}
                      className="mt-0.5 rounded border-slate-300 text-primary-500 focus:ring-primary-500" 
                    />
                    <div>
                      <span className="font-semibold block">Read Records Vault</span>
                      <span className="text-[10px] text-slate-400">Allows viewing diagnostic timelines and OCR files.</span>
                    </div>
                  </label>

                  <label className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={permissions.includes('write_prescriptions')} 
                      onChange={() => handleCheckboxChange('write_prescriptions')}
                      className="mt-0.5 rounded border-slate-300 text-primary-500 focus:ring-primary-500" 
                    />
                    <div>
                      <span className="font-semibold block">Write Prescriptions & Notes</span>
                      <span className="text-[10px] text-slate-400">Allows prescribing refills and writing clinical summaries.</span>
                    </div>
                  </label>

                  <label className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={permissions.includes('emergency_access')} 
                      onChange={() => handleCheckboxChange('emergency_access')}
                      className="mt-0.5 rounded border-slate-300 text-primary-500 focus:ring-primary-500" 
                    />
                    <div>
                      <span className="font-semibold block">Emergency Access Override</span>
                      <span className="text-[10px] text-slate-400">Locks the key onto your ICE scanning bypass whitelist.</span>
                    </div>
                  </label>
                </div>
              </div>

              {/* Expiry Slider */}
              <div className="space-y-1.5 pt-2">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Access Duration</label>
                  <span className="text-xs font-bold text-primary-600 dark:text-cyan-400">
                    {expiryHours === 8760 ? '1 Year (Permanent)' : `${expiryHours} Hours`}
                  </span>
                </div>
                <input 
                  type="range" 
                  min={1} 
                  max={72} 
                  value={expiryHours > 72 ? 72 : expiryHours} // cap range at 72 for slider, double check
                  onChange={(e) => setExpiryHours(Number(e.target.value))}
                  className="w-full h-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 accent-primary-500 outline-none cursor-pointer" 
                />
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>1 Hour</span>
                  <span>24 Hours</span>
                  <span>72 Hours</span>
                </div>
              </div>

              {/* Quick Preset Buttons */}
              <div className="flex gap-2">
                <button type="button" onClick={() => setExpiryHours(2)} className="flex-1 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-[10px] font-bold hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-500 dark:text-slate-400">2 Hours</button>
                <button type="button" onClick={() => setExpiryHours(168)} className="flex-1 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-[10px] font-bold hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-500 dark:text-slate-400">7 Days</button>
                <button type="button" onClick={() => setExpiryHours(8760)} className="flex-1 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-[10px] font-bold hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-500 dark:text-slate-400">1 Year</button>
              </div>

              {/* Submit */}
              <button
                type="submit"
                className="w-full py-3 rounded-xl font-semibold text-white bg-primary-600 hover:bg-primary-500 shadow-md flex items-center justify-center gap-1.5 transition-all"
              >
                <span>Authorize Access Key</span>
              </button>

              {formMsg && (
                <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-250/30 text-emerald-600 dark:text-emerald-400 text-xs text-center font-semibold">
                  ✓ {formMsg}
                </div>
              )}
            </form>
          )}
        </div>

        {/* Doctor connections & pending requests (Right Column) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* 1. Pending Access Requests Inbox */}
          {pendingRequests.length > 0 && (
            <div className="p-6 rounded-3xl border border-primary-100/50 dark:border-primary-950/40 bg-primary-50/15 dark:bg-primary-950/10 shadow-sm space-y-4 glow-cyan border-l-4 border-l-primary-550">
              <h3 className="font-extrabold text-sm uppercase tracking-wider text-primary-750 dark:text-cyan-400 flex items-center gap-2">
                <ShieldAlert className="h-5 w-5" />
                Access Requests Inbox ({pendingRequests.length})
              </h3>
              
              <div className="space-y-4">
                {pendingRequests.map(req => (
                  <div key={req.id} className="p-4 rounded-2xl bg-white dark:bg-darkCard border border-primary-100 dark:border-primary-950/50 space-y-3.5 shadow-sm">
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <h4 className="text-xs font-bold text-slate-800 dark:text-white">{req.doctorName}</h4>
                        <span className="text-[10px] text-slate-400">{req.specialization} &bull; Metro General</span>
                      </div>
                      <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-primary-50 dark:bg-primary-950/35 text-primary-600 dark:text-cyan-400">Requires Review</span>
                    </div>

                    <p className="text-xs text-slate-550 dark:text-slate-350 leading-relaxed bg-slate-50/70 dark:bg-slate-900/40 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                      <span className="font-semibold block text-[10px] text-slate-400 uppercase mb-1">Reason for Request</span>
                      "{req.reason}"
                    </p>

                    <div className="flex items-center justify-between gap-4 pt-1">
                      <span className="text-[10px] text-slate-400 flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-primary-550" />
                        Scope: {req.requestedPermissions.join(', ')} ({req.expiryDurationHours}h)
                      </span>
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => respondToConsentRequest(req.id, false)}
                          className="p-1.5 rounded-lg border border-red-200 dark:border-red-950 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20"
                          aria-label="Reject"
                        >
                          <X className="h-4.5 w-4.5" />
                        </button>
                        <button 
                          onClick={() => respondToConsentRequest(req.id, true)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-500 text-xs font-semibold flex items-center gap-1"
                        >
                          <Check className="h-4 w-4" />
                          <span>Approve</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 2. Active Doctor Permissions List */}
          <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/80 bg-white dark:bg-darkCard shadow-sm">
            <div className="pb-4 border-b border-slate-100 dark:border-slate-850 flex items-center justify-between">
              <h3 className="font-extrabold text-sm uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-2">
                <UserCheck className="h-4.5 w-4.5 text-primary-500" />
                Active Authorized Doctors ({activeConns.length})
              </h3>
            </div>

            <div className="mt-5 divide-y divide-slate-100 dark:divide-slate-800/40">
              {activeConns.length === 0 ? (
                <div className="text-center py-10 space-y-2">
                  <Lock className="h-9 w-9 text-slate-350 dark:text-slate-700 mx-auto" />
                  <p className="text-xs text-slate-400 leading-relaxed">No medical connections active. All records encrypted under strict patient control.</p>
                </div>
              ) : (
                activeConns.map((conn) => (
                  <div key={conn.doctorId} className="py-4.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 first:pt-0 last:pb-0">
                    <div className="flex items-center gap-3">
                      {conn.photo ? (
                        <img src={conn.photo} alt={conn.doctorName} className="h-10 w-10 rounded-full object-cover border border-primary-500/10" />
                      ) : (
                        <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 font-bold">D</div>
                      )}
                      <div>
                        <h4 className="text-xs font-bold text-slate-800 dark:text-white leading-snug">{conn.doctorName}</h4>
                        <span className="text-[10px] text-slate-400 block truncate mt-0.5">{conn.specialization} &bull; {conn.hospitalName}</span>
                        
                        {/* Scope list */}
                        <div className="flex flex-wrap items-center gap-1.5 mt-2">
                          {conn.permissions.map(scope => (
                            <span key={scope} className="text-[9px] font-semibold px-2 py-0.5 rounded bg-slate-50 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 capitalize text-slate-500 dark:text-slate-400">
                              {scope.replace('_', ' ')}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-row sm:flex-col items-end gap-2 w-full sm:w-auto justify-between sm:justify-center">
                      {conn.expiryDate && (
                        <span className="text-[9px] text-slate-400 flex items-center gap-1 leading-none">
                          <Clock className="h-3 w-3 text-primary-500" />
                          Expires {new Date(conn.expiryDate).toLocaleDateString()}
                        </span>
                      )}
                      <button
                        onClick={() => revokeConsent(conn.doctorId)}
                        className="px-3.5 py-2 rounded-xl border border-red-150 text-red-500 hover:bg-red-50 dark:border-red-950/50 dark:hover:bg-red-950/20 text-xs font-semibold flex items-center gap-1"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Revoke</span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
