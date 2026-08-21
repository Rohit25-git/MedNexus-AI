import React, { useState, useEffect } from 'react';
import { useMedicalRecords } from '../context/MedicalRecordContext';
import { useAuth } from '../context/AuthContext';
import { addAuditLog, getConnections } from '../services/db';
import { DoctorConnection } from '../types';
import { 
  FileText, 
  Plus, 
  Check, 
  Clock, 
  Database,
  UserCheck,
  Building,
  Save,
  PenTool
} from 'lucide-react';

interface Note {
  id: string;
  patientId: string;
  patientName: string;
  date: string;
  diagnosis: string;
  observations: string;
  meds: string;
  tests: string;
  lifestyle: string;
  status: 'Draft' | 'Finalized';
}

export const DoctorNotes: React.FC = () => {
  const { user } = useAuth();
  const { connections } = useMedicalRecords();
  
  // States
  const [selectedPatId, setSelectedPatId] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [observations, setObservations] = useState('');
  const [meds, setMeds] = useState('');
  const [tests, setTests] = useState('');
  const [lifestyle, setLifestyle] = useState('');
  const [notesList, setNotesList] = useState<Note[]>([]);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    // Seed default connections on load
    if (connections.length > 0) {
      setSelectedPatId(connections[0].doctorId); // doctorId is used as patientId mapping fallback in connections seeds
    }

    // Seed notes
    setNotesList([
      {
        id: 'n-1',
        patientId: 'pat-001',
        patientName: 'Rohit Jenkins',
        date: '2026-07-05',
        diagnosis: 'Acute Bronchial Wheezing',
        observations: 'Rales present on upper pulmonary lobe. Shortness of breath during exertion.',
        meds: 'Albuterol Inhaler 90mcg (PRN)',
        tests: 'Cardio Stress Test',
        lifestyle: 'Limit exposure to cold air during exercise.',
        status: 'Finalized'
      }
    ]);
  }, [connections]);

  if (!user || user.role !== 'doctor') return null;

  const handleSaveNote = (e: React.FormEvent, isFinal: boolean) => {
    e.preventDefault();
    if (!selectedPatId) return;

    // Find patient name
    const matchConn = connections.find(c => c.doctorId === selectedPatId) || { doctorName: 'Rohit Jenkins' };
    const pName = matchConn.doctorName === user.fullName ? 'Rohit Jenkins' : matchConn.doctorName;

    const newNote: Note = {
      id: `note-${Date.now()}`,
      patientId: selectedPatId,
      patientName: pName,
      date: new Date().toISOString().split('T')[0],
      diagnosis,
      observations,
      meds,
      tests,
      lifestyle,
      status: isFinal ? 'Finalized' : 'Draft'
    };

    setNotesList(prev => [newNote, ...prev]);
    setDiagnosis('');
    setObservations('');
    setMeds('');
    setTests('');
    setLifestyle('');
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);

    addAuditLog(
      isFinal ? 'Finalize Clinical Note' : 'Draft Note Created',
      'medical_record',
      user.fullName,
      'doctor',
      `${isFinal ? 'Finalized' : 'Saved draft'} clinical consultation note for ${pName}.`
    );
  };

  return (
    <div className="space-y-8 font-sans">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
          <FileText className="h-7 w-7 text-primary-500" />
          Clinical Consultation Notes
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Draft and sign consultation assessments. Finalized notes are appended to the patient's secure healthcare ledger.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Editor Form (Left Column) */}
        <div className="lg:col-span-7 p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm space-y-4">
          <div>
            <h3 className="font-bold text-slate-800 dark:text-slate-200 text-xs uppercase tracking-wider">Note Editor</h3>
            <p className="text-[10px] text-slate-450 mt-0.5">Authorise scopes and write clinical observations.</p>
          </div>

          <form onSubmit={(e) => handleSaveNote(e, false)} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[9px] font-bold text-slate-400 uppercase block">Attending Patient</label>
              <select
                value={selectedPatId}
                onChange={(e) => setSelectedPatId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs text-slate-750 dark:text-slate-350"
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

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-400 uppercase block">Diagnosis / Code</label>
                <input
                  type="text"
                  placeholder="e.g. Asthma Flare J45"
                  value={diagnosis}
                  onChange={(e) => setDiagnosis(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard text-xs outline-none focus:border-primary-500"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-400 uppercase block">Clinical tests Recommended</label>
                <input
                  type="text"
                  placeholder="e.g. ECG, blood sugar panel"
                  value={tests}
                  onChange={(e) => setTests(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard text-xs outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[9px] font-bold text-slate-400 uppercase block">Clinical Observations & Findings</label>
              <textarea
                placeholder="Auscultation details, cough frequency, blood pressure anomalies..."
                value={observations}
                onChange={(e) => setObservations(e.target.value)}
                rows={3}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard text-xs outline-none resize-none focus:border-primary-500"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-[9px] font-bold text-slate-400 uppercase block">Prescribed Medicines & dosages</label>
              <input
                type="text"
                placeholder="e.g. Metformin 500mg (1 daily)"
                value={meds}
                onChange={(e) => setMeds(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard text-xs outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[9px] font-bold text-slate-400 uppercase block">Lifestyle advice & Restrictions</label>
              <input
                type="text"
                placeholder="e.g. Avoid sodium-heavy diets"
                value={lifestyle}
                onChange={(e) => setLifestyle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard text-xs outline-none"
              />
            </div>

            <div className="flex gap-2 justify-end pt-2">
              <button
                type="submit"
                className="px-4 py-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 rounded-xl text-xs font-semibold text-slate-750 dark:text-slate-350 transition-all flex items-center gap-1"
              >
                <Save className="h-4 w-4" />
                <span>Save Draft</span>
              </button>
              <button
                type="button"
                onClick={(e) => handleSaveNote(e, true)}
                className="px-4 py-2 bg-primary-650 hover:bg-primary-555 text-white font-bold rounded-xl text-xs shadow-md flex items-center gap-1"
              >
                <PenTool className="h-4 w-4" />
                <span>Sign & Finalize</span>
              </button>
            </div>

            {saveSuccess && (
              <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-450 text-[10px] text-center font-bold">
                ✓ consultation note log processed.
              </div>
            )}
          </form>
        </div>

        {/* History / Drafts List (Right Column) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm space-y-4">
            <h3 className="font-bold text-xs uppercase tracking-wider text-slate-800 dark:text-slate-200 pb-3 border-b border-slate-100 dark:border-slate-850">
              Note History
            </h3>

            <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
              {notesList.map((note) => {
                const isDraft = note.status === 'Draft';
                return (
                  <div key={note.id} className="p-3.5 rounded-2xl bg-slate-50/50 dark:bg-slate-900/30 border border-slate-200/40 dark:border-slate-850 text-xs space-y-2">
                    <div className="flex justify-between items-center text-[10px] text-slate-400">
                      <span>{note.date}</span>
                      <span className={`px-2 py-0.5 rounded font-bold uppercase text-[8px] ${
                        isDraft ? 'bg-amber-50 text-amber-550' : 'bg-emerald-50 text-emerald-500'
                      }`}>{note.status}</span>
                    </div>
                    <div>
                      <span className="font-bold block text-slate-850 dark:text-white">Patient: {note.patientName}</span>
                      <span className="block mt-0.5 text-slate-655 dark:text-slate-350">Diagnosis: {note.diagnosis}</span>
                    </div>
                    <p className="text-slate-500 dark:text-slate-400 font-sans leading-relaxed line-clamp-2">{note.observations}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
