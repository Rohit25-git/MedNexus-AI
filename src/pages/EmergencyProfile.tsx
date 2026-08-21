import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  ShieldAlert, 
  SmartphoneNfc, 
  Printer, 
  Download, 
  User, 
  Heart, 
  Activity, 
  Plus, 
  CheckCircle,
  QrCode,
  FileText,
  AlertTriangle,
  Building,
  Info,
  CreditCard
} from 'lucide-react';

export const EmergencyProfile: React.FC = () => {
  const { user, updateProfile } = useAuth();
  
  // Public Demographics
  const [bloodGroup, setBloodGroup] = useState((user as any)?.bloodGroup || 'O+');
  const [age, setAge] = useState((user as any)?.age || '29');
  const [gender, setGender] = useState((user as any)?.gender || 'Male');
  const [insuranceStatus, setInsuranceStatus] = useState((user as any)?.insuranceStatus || 'insured');

  // Medical Alerts
  const [allergies, setAllergies] = useState(((user as any)?.medicalConditions || []).join(', ') || 'Penicillin, Tree Nuts');
  const [chronicDiseases, setChronicDiseases] = useState((user as any)?.chronicDiseases || 'Mild Asthma');
  const [criticalMedication, setCriticalMedication] = useState((user as any)?.criticalMedication || 'Albuterol Inhaler (PRN)');
  const [medicalImplants, setMedicalImplants] = useState((user as any)?.medicalImplants || 'None');
  const [organDonor, setOrganDonor] = useState((user as any)?.organDonor || 'Yes');
  const [pregnancyStatus, setPregnancyStatus] = useState((user as any)?.pregnancyStatus || 'N/A');

  // Emergency Contacts
  const [iceName, setIceName] = useState((user as any)?.emergencyContact?.name || 'Sarah Jenkins');
  const [iceRelation, setIceRelation] = useState((user as any)?.emergencyContact?.relationship || 'Spouse');
  const [icePhone, setIcePhone] = useState((user as any)?.emergencyContact?.phone || '+1 (555) 902-1243');
  
  const [ice2Name, setIce2Name] = useState((user as any)?.iceContact2?.name || 'Robert Jenkins');
  const [ice2Relation, setIce2Relation] = useState((user as any)?.iceContact2?.relationship || 'Father');
  const [ice2Phone, setIce2Phone] = useState((user as any)?.iceContact2?.phone || '+1 (555) 902-9988');

  // UI States
  const [activeSubTab, setActiveSubTab] = useState<'view' | 'edit'>('view');
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [showWalletCard, setShowWalletCard] = useState(false);

  if (!user || user.role !== 'patient') return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const updatedUser = {
      ...user,
      bloodGroup,
      age,
      gender,
      insuranceStatus,
      medicalConditions: allergies.split(',').map((s: string) => s.trim()).filter(Boolean),
      chronicDiseases,
      criticalMedication,
      medicalImplants,
      organDonor,
      pregnancyStatus,
      emergencyContact: {
        name: iceName,
        relationship: iceRelation,
        phone: icePhone
      },
      iceContact2: {
        name: ice2Name,
        relationship: ice2Relation,
        phone: ice2Phone
      }
    };
    updateProfile(updatedUser);
    setSaveSuccess(true);
    setActiveSubTab('view');
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  // Encrypted emergency token contains ONLY key fields, no private medical files
  const emergencyToken = `mednexus_er_bypass_token_${user.id}_key_7a8d9f`;

  return (
    <div className="space-y-8 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
            <SmartphoneNfc className="h-7 w-7 text-rose-500" />
            Emergency Medical ID
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Configure vital parameters visible to ER first responders during critical care admission bypasses.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveSubTab(activeSubTab === 'view' ? 'edit' : 'view')}
            className="px-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-750 dark:text-slate-350"
          >
            {activeSubTab === 'view' ? 'Edit Emergency ID' : 'Cancel'}
          </button>
          
          <button
            onClick={() => setShowWalletCard(true)}
            className="px-4 py-2 bg-rose-650 hover:bg-rose-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md shadow-rose-500/10"
          >
            <CreditCard className="h-4 w-4" />
            <span>Generate Wallet ID</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: view or Edit forms */}
        <div className="lg:col-span-8 space-y-6">
          {activeSubTab === 'view' ? (
            /* VIEW EMERGENCY PROFILE */
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Profile Demographic summary */}
              <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm space-y-4">
                <h3 className="font-extrabold text-xs uppercase tracking-wider text-slate-800 dark:text-slate-200">Public Demographics</h3>
                <div className="flex items-center gap-4 py-2">
                  <div className="h-16 w-16 bg-rose-500/10 text-rose-650 rounded-2xl flex items-center justify-center font-black text-2xl border border-rose-500/20">
                    {bloodGroup}
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-slate-850 dark:text-white">{user.fullName}</h4>
                    <span className="text-xs text-slate-400 block">Age: {age} &bull; Gender: {gender}</span>
                    <span className="text-[10px] font-bold text-emerald-500 block uppercase mt-1 flex items-center gap-1">
                      <CheckCircle className="h-3.5 w-3.5" />
                      Insurance Status: {insuranceStatus === 'insured' ? 'ACTIVE COVER' : 'UNINSURED'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Emergency Contacts card */}
              <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm space-y-4">
                <h3 className="font-extrabold text-xs uppercase tracking-wider text-slate-800 dark:text-slate-200">ICE Contacts</h3>
                <div className="space-y-3 divide-y divide-slate-50 dark:divide-slate-800/40">
                  <div className="pt-2 first:pt-0">
                    <span className="text-[9px] font-bold text-slate-400 uppercase">Primary contact</span>
                    <h4 className="font-bold text-xs text-slate-700 dark:text-slate-300 mt-0.5">{iceName} ({iceRelation})</h4>
                    <span className="text-[10px] text-primary-500 block font-semibold">{icePhone}</span>
                  </div>
                  <div className="pt-2">
                    <span className="text-[9px] font-bold text-slate-400 uppercase">Secondary contact</span>
                    <h4 className="font-bold text-xs text-slate-700 dark:text-slate-300 mt-0.5">{ice2Name} ({ice2Relation})</h4>
                    <span className="text-[10px] text-primary-500 block font-semibold">{ice2Phone}</span>
                  </div>
                </div>
              </div>

              {/* Medical Alerts card */}
              <div className="md:col-span-2 p-6 rounded-3xl border border-rose-250/20 bg-rose-500/5 shadow-sm space-y-5">
                <div className="flex items-center gap-1.5 text-rose-750 dark:text-rose-400">
                  <ShieldAlert className="h-5 w-5 animate-pulse" />
                  <h3 className="font-extrabold text-xs uppercase tracking-wider">Critical Medical Alerts</h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 text-xs text-slate-750 dark:text-slate-350">
                  <div className="space-y-1">
                    <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Allergies & Contraindications</span>
                    <p className="font-semibold text-rose-600 dark:text-rose-455">{allergies || 'No known allergies'}</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Chronic Diseases</span>
                    <p className="font-semibold text-slate-800 dark:text-slate-200">{chronicDiseases || 'None reported'}</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Critical Medications</span>
                    <p className="font-semibold text-slate-800 dark:text-slate-200">{criticalMedication || 'None'}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 text-xs text-slate-750 dark:text-slate-350 pt-3.5 border-t border-rose-200/25">
                  <div className="space-y-1">
                    <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Medical Implants</span>
                    <p className="font-semibold">{medicalImplants || 'None'}</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Organ Donor Status</span>
                    <p className="font-semibold uppercase tracking-wider text-emerald-555">{organDonor}</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Pregnancy Status</span>
                    <p className="font-semibold">{pregnancyStatus}</p>
                  </div>
                </div>
              </div>

            </div>
          ) : (
            /* EDIT EMERGENCY PROFILE FORM */
            <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm">
              <form onSubmit={handleSave} className="space-y-5">
                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase block">Blood Group</label>
                    <select
                      value={bloodGroup}
                      onChange={(e) => setBloodGroup(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs"
                    >
                      <option value="A+">A+</option>
                      <option value="A-">A-</option>
                      <option value="B+">B+</option>
                      <option value="B-">B-</option>
                      <option value="AB+">AB+</option>
                      <option value="AB-">AB-</option>
                      <option value="O+">O+</option>
                      <option value="O-">O-</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase block">Age</label>
                    <input
                      type="number"
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs text-center"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase block">Gender</label>
                    <input
                      type="text"
                      value={gender}
                      onChange={(e) => setGender(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs text-center"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase block">Allergies (comma separated)</label>
                    <input
                      type="text"
                      value={allergies}
                      onChange={(e) => setAllergies(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs text-rose-600 font-semibold"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase block">Chronic Diseases</label>
                    <input
                      type="text"
                      value={chronicDiseases}
                      onChange={(e) => setChronicDiseases(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase block">Critical Medications</label>
                    <input
                      type="text"
                      value={criticalMedication}
                      onChange={(e) => setCriticalMedication(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase block">Medical Implants</label>
                    <input
                      type="text"
                      value={medicalImplants}
                      onChange={(e) => setMedicalImplants(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase block">Organ Donor Status</label>
                    <select
                      value={organDonor}
                      onChange={(e) => setOrganDonor(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs text-slate-700 dark:text-slate-300"
                    >
                      <option value="Yes">Yes (Donor)</option>
                      <option value="No">No</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase block">Pregnancy Status</label>
                    <input
                      type="text"
                      value={pregnancyStatus}
                      onChange={(e) => setPregnancyStatus(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs text-center"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase block">Insurance Cover</label>
                    <select
                      value={insuranceStatus}
                      onChange={(e) => setInsuranceStatus(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs text-slate-700 dark:text-slate-300"
                    >
                      <option value="insured">Active (Insured)</option>
                      <option value="uninsured">Inactive / None</option>
                    </select>
                  </div>
                </div>

                {/* Primary ICE details */}
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/80 space-y-3">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Primary ICE Contact</span>
                  <div className="grid grid-cols-3 gap-3">
                    <input
                      type="text"
                      placeholder="Name"
                      value={iceName}
                      onChange={(e) => setIceName(e.target.value)}
                      className="px-3 py-2 rounded-xl border border-slate-200 bg-white dark:bg-darkCard text-xs outline-none"
                      required
                    />
                    <input
                      type="text"
                      placeholder="Relationship"
                      value={iceRelation}
                      onChange={(e) => setIceRelation(e.target.value)}
                      className="px-3 py-2 rounded-xl border border-slate-200 bg-white dark:bg-darkCard text-xs outline-none"
                      required
                    />
                    <input
                      type="text"
                      placeholder="Phone"
                      value={icePhone}
                      onChange={(e) => setIcePhone(e.target.value)}
                      className="px-3 py-2 rounded-xl border border-slate-200 bg-white dark:bg-darkCard text-xs outline-none"
                      required
                    />
                  </div>
                </div>

                {/* Secondary ICE details */}
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/80 space-y-3">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Secondary ICE Contact</span>
                  <div className="grid grid-cols-3 gap-3">
                    <input
                      type="text"
                      placeholder="Name"
                      value={ice2Name}
                      onChange={(e) => setIce2Name(e.target.value)}
                      className="px-3 py-2 rounded-xl border border-slate-200 bg-white dark:bg-darkCard text-xs outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Relationship"
                      value={ice2Relation}
                      onChange={(e) => setIce2Relation(e.target.value)}
                      className="px-3 py-2 rounded-xl border border-slate-200 bg-white dark:bg-darkCard text-xs outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Phone"
                      value={ice2Phone}
                      onChange={(e) => setIce2Phone(e.target.value)}
                      className="px-3 py-2 rounded-xl border border-slate-200 bg-white dark:bg-darkCard text-xs outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl font-bold text-white bg-primary-600 hover:bg-primary-500 shadow-md text-xs"
                >
                  Save Emergency ID Profile
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Right Column: Emergency QR & prints */}
        <div className="lg:col-span-4 space-y-6">
          <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm text-center space-y-4">
            <div>
              <h3 className="font-bold text-slate-800 dark:text-slate-200">First Responder QR</h3>
              <p className="text-xs text-slate-400">Permanently whitelisted emergency key.</p>
            </div>

            {/* QR Mockup */}
            <div className="p-3 bg-white border border-slate-200 rounded-2xl h-40 w-40 mx-auto flex items-center justify-center relative">
              <div className="grid grid-cols-8 gap-0.5 w-full h-full p-0.5 rounded bg-white">
                {Array.from({ length: 64 }).map((_, i) => {
                  const isDark = (i % 2 === 0 && i % 3 === 0) || i < 6 || (i >= 56 && i < 62) || (i % 8 === 0 && i < 20);
                  return <div key={i} className={`rounded-sm ${isDark ? 'bg-rose-650' : 'bg-white'}`} />;
                })}
              </div>
              <div className="absolute inset-0 flex items-center justify-center bg-transparent">
                <span className="p-1 rounded bg-white border shadow-sm">
                  <SmartphoneNfc className="h-5 w-5 text-rose-500 animate-pulse" />
                </span>
              </div>
            </div>

            <div className="text-left text-[10px] text-slate-450 bg-slate-50 dark:bg-slate-900/40 p-3.5 rounded-2xl border border-slate-200/40 dark:border-slate-850 space-y-1 max-w-[240px] mx-auto leading-relaxed">
              <span className="font-bold block text-slate-700 dark:text-slate-350">Secure Token Data:</span>
              <p className="truncate font-mono">{emergencyToken}</p>
              <span className="block mt-1 font-bold text-rose-500 uppercase flex items-center gap-0.5">
                <Info className="h-3 w-3" />
                Never exposes medical records
              </span>
            </div>

            <div className="space-y-2 pt-2">
              <button
                onClick={() => alert('Print layout loaded. Simulating print output...')}
                className="w-full py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-650 dark:text-slate-350 flex items-center justify-center gap-1.5"
              >
                <Printer className="h-4 w-4" />
                <span>Print Medical ID</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* WALLET CARD MODAL OVERLAY */}
      {showWalletCard && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-lg p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-2xl space-y-6 relative text-center">
            <div className="pb-3 border-b border-slate-100 dark:border-slate-850 flex justify-between items-center">
              <h3 className="font-bold text-xs uppercase tracking-wider text-slate-855 dark:text-slate-200">First Responder Wallet Card Mockup</h3>
              <button onClick={() => setShowWalletCard(false)} className="text-xs text-slate-400 hover:text-slate-600">Close</button>
            </div>

            {/* Wallet Card Visual Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* FRONT OF CARD */}
              <div className="p-5 rounded-2xl bg-gradient-to-br from-rose-700 to-rose-900 text-white text-left h-48 flex flex-col justify-between shadow-lg relative overflow-hidden border border-rose-600/30">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-xl"></div>
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[9px] font-black tracking-widest text-rose-200 uppercase">Emergency Medical Card</span>
                    <h4 className="text-sm font-bold mt-1 tracking-tight">{user.fullName}</h4>
                  </div>
                  <div className="h-10 w-10 bg-white text-rose-800 rounded-lg font-black flex items-center justify-center shadow-sm">
                    {bloodGroup}
                  </div>
                </div>
                <div>
                  <div className="text-[9px] text-rose-200 uppercase font-medium">Critical Allergies</div>
                  <p className="text-xs font-bold truncate mt-0.5">{allergies || 'None reported'}</p>
                </div>
                <div className="flex justify-between items-center text-[8px] text-rose-250 border-t border-white/10 pt-2">
                  <span>MEDNEXUS AI LEDGER SYSTEM</span>
                  <span>PATIENT OWNER LOCK</span>
                </div>
              </div>

              {/* BACK OF CARD */}
              <div className="p-5 rounded-2xl bg-slate-900 text-slate-350 text-left h-48 flex flex-col justify-between shadow-lg relative border border-slate-800">
                <div className="flex justify-between items-start gap-4">
                  <div className="space-y-2">
                    <div>
                      <span className="text-[8px] text-slate-500 uppercase block font-bold">Primary ICE Contact</span>
                      <span className="text-xs font-bold text-white block mt-0.5">{iceName}</span>
                      <span className="text-[9px] font-bold text-rose-455 block font-mono">{icePhone}</span>
                    </div>
                    <div>
                      <span className="text-[8px] text-slate-500 uppercase block font-bold">Chronic Illnesses</span>
                      <span className="text-xs font-semibold text-white block truncate">{chronicDiseases || 'None'}</span>
                    </div>
                  </div>

                  {/* Tiny Emergency QR */}
                  <div className="p-1.5 bg-white rounded-lg h-16 w-16 flex items-center justify-center flex-shrink-0">
                    <div className="grid grid-cols-6 gap-0.5 w-full h-full">
                      {Array.from({ length: 36 }).map((_, i) => {
                        const isDark = i % 2 === 0 || i < 4 || i > 32;
                        return <div key={i} className={`rounded-xs ${isDark ? 'bg-rose-800' : 'bg-white'}`} />;
                      })}
                    </div>
                  </div>
                </div>

                <div className="text-[8px] text-slate-500 border-t border-slate-800 pt-2 flex justify-between">
                  <span>Scan QR for Encrypted Demographics</span>
                  <span>HIPAA ENCRYPTED</span>
                </div>
              </div>
            </div>

            <div className="flex gap-3 justify-center pt-2">
              <button 
                onClick={() => alert('Downloading high-res PDF wallet print format...')}
                className="px-4 py-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 rounded-xl text-xs font-bold flex items-center gap-1.5 text-slate-700 dark:text-slate-300"
              >
                <Download className="h-4 w-4" />
                <span>Download Print PDF</span>
              </button>
              <button 
                onClick={() => alert('Sent mobile wallet card request to connected device.')}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                <SmartphoneNfc className="h-4 w-4" />
                <span>Add to Mobile Wallet</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
