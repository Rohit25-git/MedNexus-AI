import React, { useState, useEffect } from 'react';
import { useMedicalRecords } from '../context/MedicalRecordContext';
import { useAuth } from '../context/AuthContext';
import { addAuditLog, saveConnection, getConnections, getRecords } from '../services/db';
import { DoctorConnection, MedicalRecord } from '../types';
import { 
  ShieldAlert, 
  SmartphoneNfc, 
  Phone, 
  Mail, 
  UserCheck, 
  Eye, 
  Check, 
  X, 
  AlertTriangle,
  Lock,
  Unlock,
  Sliders,
  Bell,
  Clock,
  Heart,
  Plus,
  Info
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface EmergencyPatient {
  id: string;
  name: string;
  age: string;
  gender: string;
  bloodGroup: string;
  allergies: string;
  chronicDiseases: string;
  criticalMeds: string;
  iceName: string;
  icePhone: string;
  iceEmail: string;
  iceRelation: string;
  arrivalTime: string;
  ward: string;
  priority: 'Critical' | 'High' | 'Medium';
  status: 'Admitted' | 'In Treatment' | 'Stable';
  insuranceStatus: 'Active Cover' | 'Uninsured';
  trustedDoctor: string;
}

export const DoctorEmergencies: React.FC = () => {
  const { user } = useAuth();
  const { emergencyBypass } = useMedicalRecords();
  const navigate = useNavigate();

  // ER Patients List State
  const [erPatients, setErPatients] = useState<EmergencyPatient[]>([]);
  
  // Selected Patient for View Emergency Profile
  const [selectedErPat, setSelectedErPat] = useState<EmergencyPatient | null>(null);

  // Notify Family State
  const [notifyingPat, setNotifyingPat] = useState<EmergencyPatient | null>(null);
  const [notifySuccessMsg, setNotifySuccessMsg] = useState(false);

  // Request Access Modal States
  const [accessPat, setAccessPat] = useState<EmergencyPatient | null>(null);
  const [consciousness, setConsciousness] = useState<'conscious' | 'unconscious'>('conscious');
  const [overrideStep, setOverrideStep] = useState<'select' | 'conscious_sent' | 'unconscious_auth' | 'granted'>('select');
  const [bypassSuccess, setBypassSuccess] = useState(false);

  // New emergency note draft
  const [erNotePat, setErNotePat] = useState<EmergencyPatient | null>(null);
  const [erNoteText, setErNoteText] = useState('');
  const [noteSuccess, setNoteSuccess] = useState(false);

  useEffect(() => {
    // Seed default emergency cases
    setErPatients([
      {
        id: 'pat-001',
        name: 'Rohit Jenkins',
        age: '29',
        gender: 'Male',
        bloodGroup: 'O+',
        allergies: 'Penicillin, Tree Nuts',
        chronicDiseases: 'Mild Asthma',
        criticalMeds: 'Albuterol Inhaler (PRN)',
        iceName: 'Sarah Jenkins',
        icePhone: '+1 (555) 902-1243',
        iceEmail: 'sarah.j@gmail.com',
        iceRelation: 'Spouse',
        arrivalTime: '10:15 PM',
        ward: 'Emergency Ward Bed 4',
        priority: 'Critical',
        status: 'Admitted',
        insuranceStatus: 'Active Cover',
        trustedDoctor: 'Dr. Evelyn Harper'
      }
    ]);
  }, []);

  if (!user || user.role !== 'doctor') return null;

  const handleNotifyFamilySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notifyingPat) return;

    setNotifySuccessMsg(true);
    setTimeout(() => {
      setNotifySuccessMsg(false);
      setNotifyingPat(null);
    }, 3000);

    addAuditLog(
      'Notify Emergency Contacts',
      'emergency',
      user.fullName,
      'doctor',
      `Sent emergency SMS/Email notifications to ${notifyingPat.iceName} (relation: ${notifyingPat.iceRelation}) for patient ${notifyingPat.name}.`
    );
  };

  const handleOverrideTrigger = () => {
    if (!accessPat) return;

    if (consciousness === 'conscious') {
      setOverrideStep('conscious_sent');
      // Simulate patient clicking approve after 3 seconds
      setTimeout(() => {
        // Create emergency connection key in DB
        const newConn: DoctorConnection = {
          doctorId: user.id,
          doctorName: accessPat.name,
          specialization: (user as any).specialization,
          hospitalName: (user as any).hospitalName,
          email: user.email,
          phone: user.phone,
          status: 'active',
          grantedAt: new Date().toISOString(),
          permissions: ['read_records', 'write_prescriptions', 'emergency_access']
        };
        saveConnection(newConn);
        setBypassSuccess(true);
        setOverrideStep('granted');
        
        addAuditLog(
          'Emergency Bypass Approved',
          'emergency',
          user.fullName,
          'doctor',
          `Conscious patient ${accessPat.name} approved emergency bypass override. Temporary access granted for 4 hours.`
        );
      }, 3000);
    } else {
      setOverrideStep('unconscious_auth');
      // Simulate family contact approval + trusted doctor sign-off
      setTimeout(() => {
        const newConn: DoctorConnection = {
          doctorId: user.id,
          doctorName: accessPat.name,
          specialization: (user as any).specialization,
          hospitalName: (user as any).hospitalName,
          email: user.email,
          phone: user.phone,
          status: 'active',
          grantedAt: new Date().toISOString(),
          permissions: ['read_records', 'write_prescriptions', 'emergency_access']
        };
        saveConnection(newConn);
        setBypassSuccess(true);
        setOverrideStep('granted');
        
        addAuditLog(
          'Emergency Bypass Override Sign-off',
          'emergency',
          user.fullName,
          'doctor',
          `Emergency override activated for unconscious patient ${accessPat.name}. Double signature authentication completed by primary ICE contact (${accessPat.iceName}) and Chief Resident.`
        );
      }, 4000);
    }
  };

  const handleSaveErNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!erNotePat) return;

    setNoteSuccess(true);
    setTimeout(() => {
      setNoteSuccess(false);
      setErNoteText('');
      setErNotePat(null);
    }, 2500);

    addAuditLog(
      'Emergency Note Added',
      'emergency',
      user.fullName,
      'doctor',
      `Added clinical emergency note for patient ${erNotePat.name}: "${erNoteText}".`
    );
  };

  return (
    <div className="space-y-8 font-sans">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
          <ShieldAlert className="h-7 w-7 text-rose-500" />
          Emergency Triage Portal
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Review admitted emergency patients, trigger guardian notification gates, or activate zero-knowledge bypass overrides.
        </p>
      </div>

      {/* Emergency Cases List */}
      <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm space-y-4">
        <h3 className="font-extrabold text-xs uppercase tracking-wider text-slate-855 dark:text-slate-200 pb-3 border-b border-slate-100 dark:border-slate-850">
          Triage Admission Queue
        </h3>

        <div className="space-y-4">
          {erPatients.length === 0 ? (
            <p className="text-center py-8 text-slate-400 text-xs">No active ER cases triaged.</p>
          ) : (
            erPatients.map(pat => {
              const isCritical = pat.priority === 'Critical';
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
                      <h4 className="font-bold text-slate-850 dark:text-white leading-tight">{pat.name} ({pat.gender})</h4>
                      <span className="text-[10px] text-slate-400 block mt-0.5">Ward: {pat.ward} &bull; Admitted: {pat.arrivalTime}</span>
                      
                      <div className="flex gap-2 mt-2">
                        <span className="text-[8px] font-bold px-2 py-0.5 rounded bg-rose-600 text-white uppercase animate-pulse">
                          {pat.priority} Triage
                        </span>
                        <span className="text-[8px] font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 uppercase">
                          {pat.status}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Quick actions for ER */}
                  <div className="flex flex-wrap gap-2 w-full md:w-auto justify-end">
                    <button
                      onClick={() => setSelectedErPat(pat)}
                      className="px-3 py-1.5 rounded-lg border border-slate-250 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-700 dark:text-slate-350 font-bold flex items-center gap-1"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>View Emergency Profile</span>
                    </button>
                    <button
                      onClick={() => setNotifyingPat(pat)}
                      className="px-3 py-1.5 rounded-lg border border-slate-250 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-700 dark:text-slate-350 font-bold flex items-center gap-1"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      <span>Notify Family</span>
                    </button>
                    <button
                      onClick={() => { setAccessPat(pat); setOverrideStep('select'); setBypassSuccess(false); }}
                      className="px-3 py-1.5 rounded-lg bg-rose-650 hover:bg-rose-600 text-white font-bold flex items-center gap-1 shadow-md shadow-rose-500/10"
                    >
                      <Lock className="h-3.5 w-3.5" />
                      <span>Request Full Access</span>
                    </button>
                    <button
                      onClick={() => setErNotePat(pat)}
                      className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-slate-650"
                      title="Add Emergency Note"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* 1. VIEW EMERGENCY PROFILE MODAL */}
      {selectedErPat && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-lg p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-2xl space-y-6 relative">
            <div className="pb-3 border-b border-slate-100 dark:border-slate-850 flex justify-between items-center">
              <h3 className="font-extrabold text-xs uppercase tracking-wider text-slate-855 dark:text-slate-200">Emergency Medical ID (Zero-Knowledge Lock)</h3>
              <button onClick={() => setSelectedErPat(null)} className="text-xs text-slate-400 hover:text-slate-600">Close</button>
            </div>

            <div className="space-y-5 text-xs text-slate-655 dark:text-slate-350">
              <div className="flex items-center gap-3.5 pb-4 border-b border-slate-100 dark:border-slate-800/40">
                <div className="h-14 w-14 bg-rose-500/10 text-rose-650 rounded-2xl flex items-center justify-center font-black text-xl border border-rose-500/20">
                  {selectedErPat.bloodGroup}
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-850 dark:text-white leading-tight">{selectedErPat.name}</h4>
                  <span className="text-[10px] text-slate-450 block mt-0.5">Age: {selectedErPat.age} &bull; Gender: {selectedErPat.gender} &bull; Insurance: {selectedErPat.insuranceStatus}</span>
                </div>
              </div>

              {/* LOCK ADVICE WARNING */}
              <div className="p-3 bg-rose-500/5 border border-rose-250/20 rounded-2xl text-[10px] text-rose-800 dark:text-rose-450 leading-relaxed font-sans flex items-start gap-2">
                <Lock className="h-4 w-4 flex-shrink-0 mt-0.5" />
                <p>
                  <strong>Private Vault Locked:</strong> Medical timelines, reports, prescriptions, and consult notes are hidden under Zero-Knowledge guidelines. Scan patient QR keys or claim a full access override token to view them.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Critical Allergies</span>
                  <p className="font-semibold text-rose-600">{selectedErPat.allergies}</p>
                </div>
                <div>
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Chronic Illnesses</span>
                  <p className="font-semibold">{selectedErPat.chronicDiseases}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-3.5 border-t border-slate-100 dark:border-slate-800/40">
                <div>
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Critical Medications</span>
                  <p className="font-semibold">{selectedErPat.criticalMeds}</p>
                </div>
                <div>
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Primary ICE Guardian</span>
                  <p className="font-semibold">{selectedErPat.iceName} ({selectedErPat.iceRelation})</p>
                  <span className="text-[10px] font-mono text-primary-500 block mt-0.5">{selectedErPat.icePhone}</span>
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

      {/* 2. NOTIFY FAMILY MODAL */}
      {notifyingPat && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-2xl space-y-5 relative">
            <div className="pb-3 border-b border-slate-100 dark:border-slate-850 flex justify-between items-center">
              <h3 className="font-bold text-xs uppercase tracking-wider text-slate-855 dark:text-slate-200">Send Emergency Alerts</h3>
              <button onClick={() => setNotifyingPat(null)} className="text-xs text-slate-400 hover:text-slate-600">Close</button>
            </div>

            <form onSubmit={handleNotifyFamilySubmit} className="space-y-4 text-xs">
              <div className="space-y-2 text-slate-550 dark:text-slate-450 leading-relaxed font-sans">
                <span className="font-bold block text-slate-750 dark:text-slate-350">Preview Notification Message:</span>
                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-150 dark:border-slate-850 font-mono text-[10px] space-y-1">
                  <p><strong>[Emergency Alert]</strong></p>
                  <p>{notifyingPat.name} has been admitted to **{(user as any).hospitalName || 'Metro General Hospital'}** Emergency Ward.</p>
                  <p>Department: ER Trauma Ward Bed 4.</p>
                  <p>Admit Time: {notifyingPat.arrivalTime}.</p>
                  <p>Hospital Contact: +1 (555) 998-0012.</p>
                  <p>Please reach immediately.</p>
                </div>
              </div>

              <div className="space-y-2 pt-2 text-[10px] text-slate-450">
                <div className="flex items-center gap-2"><Phone className="h-4 w-4" /> Send SMS: {notifyingPat.icePhone} ({notifyingPat.iceName})</div>
                <div className="flex items-center gap-2"><Mail className="h-4 w-4" /> Send Email: {notifyingPat.iceEmail}</div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl font-bold text-white bg-primary-600 hover:bg-primary-500 shadow-md text-xs mt-2"
              >
                Dispatch Alerts Gate
              </button>

              {notifySuccessMsg && (
                <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-450 text-[10px] text-center font-bold">
                  ✓ SMS and Email warnings dispatched.
                </div>
              )}
            </form>
          </div>
        </div>
      )}

      {/* 3. REQUEST FULL ACCESS (BYPASS FLOW) MODAL */}
      {accessPat && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-2xl space-y-5 relative">
            <div className="pb-3 border-b border-slate-100 dark:border-slate-850 flex justify-between items-center">
              <h3 className="font-bold text-xs uppercase tracking-wider text-slate-855 dark:text-rose-500">
                ⚠️ Emergency Vault Bypass
              </h3>
              <button onClick={() => setAccessPat(null)} className="text-xs text-slate-400 hover:text-slate-600">Close</button>
            </div>

            {overrideStep === 'select' && (
              <div className="space-y-4 text-xs">
                <p className="leading-relaxed font-sans text-slate-500">
                  Select the consciousness state of the patient to determine override cryptographic authentication channels.
                </p>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <label className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 text-center cursor-pointer block">
                    <input 
                      type="radio" 
                      name="consciousness" 
                      checked={consciousness === 'conscious'}
                      onChange={() => setConsciousness('conscious')}
                      className="text-primary-500 block mx-auto mb-2" 
                    />
                    <strong className="block">Conscious</strong>
                    <span className="text-[10px] text-slate-400 font-sans block mt-0.5">Sends push to patient mobile</span>
                  </label>
                  <label className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 text-center cursor-pointer block">
                    <input 
                      type="radio" 
                      name="consciousness" 
                      checked={consciousness === 'unconscious'}
                      onChange={() => setConsciousness('unconscious')}
                      className="text-primary-500 block mx-auto mb-2" 
                    />
                    <strong className="block">Unconscious</strong>
                    <span className="text-[10px] text-slate-400 font-sans block mt-0.5">Requires ICE signoff + Audit Log</span>
                  </label>
                </div>

                <button
                  onClick={handleOverrideTrigger}
                  className="w-full py-3 rounded-xl font-bold text-white bg-rose-650 hover:bg-rose-600 text-xs shadow-md mt-2 flex items-center justify-center gap-1.5"
                >
                  <Unlock className="h-4.5 w-4.5" />
                  <span>Initiate Bypass Override</span>
                </button>
              </div>
            )}

            {overrideStep === 'conscious_sent' && (
              <div className="text-center py-6 space-y-4 text-xs">
                <span className="h-9 w-9 rounded-full border-4 border-primary-500 border-t-transparent animate-spin block mx-auto"></span>
                <span className="font-bold text-slate-800 dark:text-slate-200 block">Waiting Patient Confirmation</span>
                <p className="text-slate-400 font-sans leading-relaxed max-w-xs mx-auto">
                  A high-priority override authorization request has been sent to **{accessPat.name}**'s mobile device.
                </p>
              </div>
            )}

            {overrideStep === 'unconscious_auth' && (
              <div className="text-center py-6 space-y-4 text-xs">
                <span className="h-9 w-9 rounded-full border-4 border-rose-500 border-t-transparent animate-spin block mx-auto"></span>
                <span className="font-bold text-rose-500 block uppercase tracking-wide">ICE Multi-Sig Overriding</span>
                <p className="text-slate-400 font-sans leading-relaxed max-w-xs mx-auto">
                  Pinging primary ICE guardian **{accessPat.iceName}** and requesting secondary authorization code ref validation...
                </p>
              </div>
            )}

            {overrideStep === 'granted' && (
              <div className="text-center py-6 space-y-4 text-xs">
                <div className="h-11 w-11 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto">
                  <Unlock className="h-6 w-6" />
                </div>
                <span className="font-bold text-emerald-500 block uppercase tracking-wider">Temporary access granted</span>
                <p className="text-slate-400 font-sans leading-relaxed max-w-xs mx-auto">
                  Audit ledger checksum completed. You have full read/write whitelisted access to patient records for **4 hours**.
                </p>
                <button
                  onClick={() => { setAccessPat(null); navigate('/dashboard/doctor/patients'); }}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold"
                >
                  Inspect Patient Records
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 4. ADD EMERGENCY NOTE MODAL */}
      {erNotePat && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-2xl space-y-5 relative">
            <div className="pb-3 border-b border-slate-100 dark:border-slate-850 flex justify-between items-center">
              <h3 className="font-bold text-xs uppercase tracking-wider text-slate-855 dark:text-slate-200">Add Clinical Emergency Note</h3>
              <button onClick={() => setErNotePat(null)} className="text-xs text-slate-400 hover:text-slate-600">Close</button>
            </div>

            <form onSubmit={handleSaveErNote} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase block">Emergency note details</label>
                <textarea
                  placeholder="e.g. Patient conscious but confused. Spirometry reveals rales on chest. Administered albuterol inhalation."
                  value={erNoteText}
                  onChange={(e) => setErNoteText(e.target.value)}
                  rows={3}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard text-xs outline-none resize-none focus:border-primary-500"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-xl font-bold text-white bg-primary-600 hover:bg-primary-500 shadow-md text-xs mt-2"
              >
                Log Emergency Note
              </button>

              {noteSuccess && (
                <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-450 text-[10px] text-center font-bold">
                  ✓ Note added successfully.
                </div>
              )}
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
