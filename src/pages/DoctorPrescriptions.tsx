import React, { useState, useEffect } from 'react';
import { useMedicalRecords } from '../context/MedicalRecordContext';
import { useAuth } from '../context/AuthContext';
import { addAuditLog } from '../services/db';
import { 
  FileText, 
  Plus, 
  Trash2, 
  Printer, 
  Download, 
  UserCheck, 
  Clock, 
  ShieldCheck,
  CheckCircle,
  FileBadge
} from 'lucide-react';

interface PrescriptionItem {
  name: string;
  dosage: string;
  morning: boolean;
  afternoon: boolean;
  night: boolean;
  duration: string;
  instructions: string;
}

export const DoctorPrescriptions: React.FC = () => {
  const { user } = useAuth();
  const { connections } = useMedicalRecords();

  // Form states
  const [selectedPatId, setSelectedPatId] = useState('');
  const [medName, setMedName] = useState('');
  const [dosage, setDosage] = useState('1 Tablet');
  const [morning, setMorning] = useState(true);
  const [afternoon, setAfternoon] = useState(false);
  const [night, setNight] = useState(true);
  const [duration, setDuration] = useState('7 days');
  const [instructions, setInstructions] = useState('Take after meals with warm water.');

  // Current Prescription items list
  const [medsList, setMedsList] = useState<PrescriptionItem[]>([
    { name: 'Metformin 500mg', dosage: '1 Tablet', morning: true, afternoon: false, night: true, duration: '30 days', instructions: 'Take with food.' }
  ]);

  const [refillSuccess, setRefillSuccess] = useState(false);

  useEffect(() => {
    if (connections.length > 0) {
      setSelectedPatId(connections[0].doctorId);
    }
  }, [connections]);

  if (!user || user.role !== 'doctor') return null;

  const handleAddMed = (e: React.FormEvent) => {
    e.preventDefault();
    if (!medName) return;

    const newItem: PrescriptionItem = {
      name: medName,
      dosage,
      morning,
      afternoon,
      night,
      duration,
      instructions
    };

    setMedsList(prev => [...prev, newItem]);
    setMedName('');
    setInstructions('Take after meals.');
  };

  const handleRemoveMed = (idx: number) => {
    setMedsList(prev => prev.filter((_, i) => i !== idx));
  };

  const handleFinalizePrescription = () => {
    if (!selectedPatId || medsList.length === 0) return;

    const matchConn = connections.find(c => c.doctorId === selectedPatId) || { doctorName: 'Rohit Jenkins' };
    const pName = matchConn.doctorName === user.fullName ? 'Rohit Jenkins' : matchConn.doctorName;

    setRefillSuccess(true);
    setTimeout(() => {
      setRefillSuccess(false);
      setMedsList([]);
    }, 3000);

    addAuditLog(
      'Issue Electronic Prescription',
      'medical_record',
      user.fullName,
      'doctor',
      `Signed and generated electronic prescription refill token for patient ${pName} containing ${medsList.length} items.`
    );
  };

  return (
    <div className="space-y-8 font-sans">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
          <FileBadge className="h-7 w-7 text-primary-500" />
          Electronic Prescription Refills
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Issue cryptographically signed electronic prescriptions compatible with whitelisted regional pharmacy networks.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Prescription Form (Left Column) */}
        <div className="lg:col-span-7 p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm space-y-5">
          <div>
            <h3 className="font-bold text-slate-805 dark:text-slate-205 text-xs uppercase tracking-wider">Prescription Writer</h3>
            <p className="text-[10px] text-slate-400 mt-0.5">Select a whitelisted patient and configure dosages.</p>
          </div>

          {/* Patient select */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-450 uppercase block">Attending Patient</label>
            <select
              value={selectedPatId}
              onChange={(e) => setSelectedPatId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs text-slate-700 dark:text-slate-350"
              required
            >
              {connections.length === 0 ? (
                <option value="">No patients linked.</option>
              ) : (
                connections.map(c => {
                  const name = c.doctorName === user.fullName ? 'Rohit Jenkins' : c.doctorName;
                  return (
                    <option key={c.doctorId} value={c.doctorId}>{name}</option>
                  );
                })
              )}
            </select>
          </div>

          {/* Add Medicine form */}
          <form onSubmit={handleAddMed} className="space-y-4 pt-3 border-t border-slate-100 dark:border-slate-800/80">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Add Medicine Row</span>
            
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-400 uppercase block">Medicine Name</label>
                <input
                  type="text"
                  placeholder="e.g. Budesonide Inhaler"
                  value={medName}
                  onChange={(e) => setMedName(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard text-xs outline-none focus:border-primary-500"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-400 uppercase block">Dosage</label>
                <input
                  type="text"
                  placeholder="e.g. 1 puff, 500mg"
                  value={dosage}
                  onChange={(e) => setDosage(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard text-xs outline-none"
                  required
                />
              </div>
            </div>

            {/* Schedule & Duration */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-400 uppercase block">Refill Schedule</label>
                <div className="flex gap-4 pt-2 text-xs">
                  <label className="flex items-center gap-1 cursor-pointer">
                    <input type="checkbox" checked={morning} onChange={(e) => setMorning(e.target.checked)} className="rounded text-primary-500" />
                    <span>Morning</span>
                  </label>
                  <label className="flex items-center gap-1 cursor-pointer">
                    <input type="checkbox" checked={afternoon} onChange={(e) => setAfternoon(e.target.checked)} className="rounded text-primary-500" />
                    <span>Noon</span>
                  </label>
                  <label className="flex items-center gap-1 cursor-pointer">
                    <input type="checkbox" checked={night} onChange={(e) => setNight(e.target.checked)} className="rounded text-primary-500" />
                    <span>Night</span>
                  </label>
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-400 uppercase block">Duration</label>
                <input
                  type="text"
                  placeholder="e.g. 14 days"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard text-xs outline-none"
                  required
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[9px] font-bold text-slate-400 uppercase block">Patient Intake Instructions</label>
              <input
                type="text"
                placeholder="Take before meal, rinse mouth..."
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard text-xs outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={!medName}
              className="px-4 py-2 border border-primary-500 text-primary-600 dark:text-cyan-400 rounded-xl text-xs font-bold hover:bg-primary-50 dark:hover:bg-primary-950/20 transition-all flex items-center gap-1 disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              <span>Add Medicine Row</span>
            </button>
          </form>
        </div>

        {/* Recipe Output Mockup (Right Column) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm space-y-5">
            <h3 className="font-bold text-xs uppercase tracking-wider text-slate-800 dark:text-slate-200 pb-3 border-b border-slate-100 dark:border-slate-850">
              Active Prescription Summary
            </h3>

            {medsList.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">Add medicines to preview recipe card.</p>
            ) : (
              <div className="space-y-4">
                {/* Visual prescription list */}
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-150 dark:border-slate-850 space-y-3">
                  <div className="border-b border-dashed border-slate-200 dark:border-slate-800 pb-2 text-[10px] text-slate-400 flex justify-between">
                    <span>Rx ID: rx_token_{Date.now().toString().slice(-4)}</span>
                    <span>Date: {new Date().toLocaleDateString()}</span>
                  </div>

                  <div className="space-y-3.5 divide-y divide-slate-100 dark:divide-slate-800/40">
                    {medsList.map((m, idx) => (
                      <div key={idx} className="pt-3 first:pt-0 text-xs space-y-1.5 flex justify-between items-start">
                        <div className="space-y-1">
                          <h4 className="font-bold text-slate-800 dark:text-white leading-tight">{m.name}</h4>
                          <span className="text-[10px] text-slate-400 block">
                            Refills: {m.dosage} &bull; Schedule:{' '}
                            {[m.morning && 'Morning', m.afternoon && 'Noon', m.night && 'Night']
                              .filter(Boolean)
                              .join('-')}
                          </span>
                          <span className="text-[10px] text-slate-500 block leading-snug font-sans">Instructions: {m.instructions}</span>
                        </div>
                        <button
                          onClick={() => handleRemoveMed(idx)}
                          className="p-1 text-slate-400 hover:text-rose-500"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Clinician digital signature */}
                  <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-between items-end">
                    <div className="text-[9px] text-slate-400">
                      <span>Refill Duration:</span>
                      <strong className="block text-slate-700 dark:text-slate-350">{medsList[0]?.duration || '7 days'}</strong>
                    </div>
                    <div className="text-right">
                      <span className="text-[8px] text-slate-400 block uppercase">Clinician Signature</span>
                      <span className="font-signature font-bold text-xs text-primary-500 italic block border-b border-primary-500/35 pb-0.5">
                        {user.fullName}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Finalize buttons */}
                <div className="flex gap-2">
                  <button
                    onClick={handleFinalizePrescription}
                    className="flex-1 py-3 rounded-xl bg-primary-650 hover:bg-primary-555 text-white font-bold text-xs shadow-md flex items-center justify-center gap-1.5 transition-all"
                  >
                    <ShieldCheck className="h-4.5 w-4.5" />
                    <span>Sign & Generate Rx</span>
                  </button>
                  <button
                    onClick={() => alert('Exporting PDF formatting...')}
                    className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-500 flex items-center justify-center"
                    title="Print PDF copy"
                  >
                    <Printer className="h-4.5 w-4.5" />
                  </button>
                </div>
              </div>
            )}

            {refillSuccess && (
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-450 text-[10px] font-bold text-center">
                ✓ Electronic prescription successfully issued. Refill token registered on patient ledger.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
